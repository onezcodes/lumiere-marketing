import { readFileSync } from 'node:fs'
import { appendFile, mkdir, readFile } from 'node:fs/promises'
import { Buffer } from 'node:buffer'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import en from './src/content/en.js'
import my from './src/content/my.js'
import { site } from './src/content/site.js'
import { androidBetaPage, betaPage } from './src/beta-page.js'
import { acceptNotify } from './src/launch.js'
import { legalPage } from './src/legal-page.js'
import { ROBOTS, siteUrl } from './src/seo.js'
import { stamp } from './src/version.js'

/** The time of the build in UTC, so each deploy's is higher than the last: 2026.12.27.0247. */
const newVersion = () => new Date().toISOString().slice(0, 16).replace(/[-T]/g, '.').replace(':', '')

/** Writes the version to dist/version.json, for pages already open (stay-fresh.js) and the steps after this one, and puts it on the addresses in the CSS. */
function siteVersion(version) {
    return {
        name: 'site-version',
        apply: 'build',
        enforce: 'pre',
        transform: (code, id) => (id.endsWith('.css') ? { code: stamp(code, version), map: null } : null),
        generateBundle() {
            this.emitFile({ type: 'asset', fileName: 'version.json', source: `${JSON.stringify({ version })}\n` })
        },
    }
}

/** The Burmese addresses of the Tarot Desk and the app demo have no file until the build writes them: serve the English ones, which read their language from the URL. */
function subpagesDev() {
    return {
        name: 'subpages',
        configureServer(server) {
            server.middlewares.use((req, _res, next) => {
                req.url = req.url?.replace(/^\/(?:my\/)?(tarot-desk|demo)\/?(?=\?|$)/, '/$1/index.html')
                next()
            })
        },
    }
}

/** /beta/ and /android-beta/ have no file until the build writes them (prerender.mjs): make them on request. */
function betaPagesDev() {
    return {
        name: 'beta-pages',
        configureServer(server) {
            server.middlewares.use((req, res, next) => {
                const page = req.url?.split('?')[0].match(/^\/(beta|android-beta)\/?$/)?.[1]
                if (!page) {
                    next()
                    return
                }
                const shared = { en, my, email: site.supportEmail, siteUrl }
                res.statusCode = 200
                res.setHeader('content-type', 'text/html; charset=utf-8')
                res.end(
                    page === 'beta'
                        ? betaPage({ ...shared, testFlightUrl: site.testFlightUrl })
                        : androidBetaPage({ ...shared, apkUrl: site.androidApkUrl, apkVersion: site.androidApkVersion, apkSize: site.androidApkSize }),
                )
            })
        },
    }
}

/** Dev-only stand-in for the worker's /api/notify. Signups append to .data/launch-list.ndjson. */
function launchListDev() {
    const file = path.resolve('.data/launch-list.ndjson')
    return {
        name: 'launch-list',
        configureServer(server) {
            server.middlewares.use((req, res, next) => {
                const kind = req.url?.split('?')[0].match(/^\/(privacy|terms)\/?$/)?.[1]
                if (!kind) {
                    next()
                    return
                }
                res.statusCode = 200
                res.setHeader('content-type', 'text/html; charset=utf-8')
                res.end(legalPage({ en, my, email: site.supportEmail, robots: ROBOTS, siteUrl, kind }))
            })
            server.middlewares.use('/api/notify', (req, res) => {
                if (req.method !== 'POST') {
                    res.statusCode = 405
                    res.setHeader('content-type', 'application/json')
                    res.end(JSON.stringify({ error: 'method' }))
                    return
                }
                const chunks = []
                let size = 0
                req.on('data', (chunk) => {
                    size += chunk.length
                    if (size <= 4000) chunks.push(chunk)
                })
                req.on('end', async () => {
                    let payload = {}
                    try {
                        payload = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')
                    } catch {
                        payload = {}
                    }
                    const result = await acceptNotify(payload, async (entry) => {
                        await mkdir(path.dirname(file), { recursive: true })
                        const previous = await readFile(file, 'utf8').catch(() => '')
                        const known = previous.split('\n').some((line) => {
                            try {
                                return JSON.parse(line).value === entry.value
                            } catch {
                                return false
                            }
                        })
                        if (!known) await appendFile(file, `${JSON.stringify(entry)}\n`)
                    })
                    res.statusCode = result.status
                    res.setHeader('content-type', 'application/json')
                    res.end(JSON.stringify(result.body))
                })
            })
        },
    }
}

// https://vite.dev/config/
export default defineConfig(({ command, isSsrBuild }) => {
    // The server build comes second and must agree with the browser's, or the page wouldn't match its HTML.
    const version = command !== 'build' ? '' : isSsrBuild ? JSON.parse(readFileSync('dist/version.json', 'utf8')).version : newVersion()

    return {
        plugins: [react(), launchListDev(), subpagesDev(), betaPagesDev(), ...(isSsrBuild ? [] : [siteVersion(version)])],
        define: {
            // The footer starts with the year the page was built in (Footer.jsx).
            'import.meta.env.BUILD_YEAR': JSON.stringify(new Date().getFullYear()),
            __SITE_VERSION__: JSON.stringify(version),
        },
        // The server build (--ssr) names its own entry.
        build: isSsrBuild ? {} : { rollupOptions: { input: ['index.html', 'tarot-desk/index.html', 'demo/index.html'] } },
    }
})
