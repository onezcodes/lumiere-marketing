import { siteUrl } from './seo.js';

/**
 * `/api/visit`: passes a page visit on to the Lumiere server, which counts it (Admin › Insights ›
 * Website). What is counted and kept: docs/product/website-visits.md in the `lumiere` repo.
 *
 * This sends no address or browser type, only an id made from them, the day and VISITOR_KEY, which
 * changes every day. Needs the secrets LUMIERE_WEBSITE_SECRET (the same as
 * the server's) and VISITOR_KEY (only here); without them nothing is counted.
 */
const PAGES = ['home', 'tarot_desk', 'ios_beta', 'android_beta', 'other'];
const LANGS = ['en', 'my'];
/** Here, not in wrangler.toml: a [vars] entry there stops Cloudflare's preview builds. */
const LUMIERE_API = 'https://lumiere-desk.onezcodes.com/api/v1';
const HOST = new URL(siteUrl).hostname;
const MIN_SECRET = 32;
const MAX_BODY = 200;

/** Crawlers, link previews, monitors and scripts, by the name they give themselves. */
const BOTS = /bot|crawl|spider|slurp|preview|headless|lighthouse|pagespeed|facebookexternalhit|facebookcatalog|whatsapp|monitor|uptime|curl|wget|python|axios|node-fetch|okhttp|java\/|go-http/i;

/** An IPv6 device changes the last half of its address through the day; the first half stays. */
function network(address) {
    if (!address.includes(':')) return address;
    const [head, tail] = address.toLowerCase().split('::');
    const left = head ? head.split(':') : [];
    const right = tail ? tail.split(':') : [];
    const groups = tail === undefined ? left : [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill('0'), ...right];
    return groups.slice(0, 4).map((group) => group.replace(/^0+(?=.)/, '')).join(':');
}

async function hmac(secret, text) {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const bytes = new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(text)));
    return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/** Today in Myanmar, `YYYY-MM-DD` (UTC+6:30 all year): the day the server counts in. */
function myanmarDay(now) {
    return new Date(now + 390 * 60_000).toISOString().slice(0, 10);
}

/** Only this site's own pages: not another site, and not a preview deployment. */
function isOurPage(request) {
    try {
        return new URL(request.url).hostname === HOST && new URL(request.headers.get('origin')).hostname === HOST;
    } catch {
        return false;
    }
}

async function readVisit(request) {
    try {
        const text = await request.text();
        const { page, lang } = text.length <= MAX_BODY ? JSON.parse(text) : {};
        if (!PAGES.includes(page)) return null;
        return LANGS.includes(lang) && page !== 'other' ? { page, lang } : { page };
    } catch {
        return null;
    }
}

async function passOn(visit, address, browser, env) {
    try {
        const now = Date.now();
        const visitor = await hmac(env.VISITOR_KEY, `${myanmarDay(now)}|${network(address)}|${browser}`);
        const body = JSON.stringify(visit);
        const timestamp = String(Math.floor(now / 1000));
        const nonce = crypto.randomUUID();
        const response = await fetch(`${env.LUMIERE_API ?? LUMIERE_API}/web/visits`, {
            method: 'POST',
            headers: {
                'content-type': 'application/json',
                accept: 'application/json',
                'X-Lumiere-Timestamp': timestamp,
                'X-Lumiere-Nonce': nonce,
                'X-Lumiere-Visitor': visitor,
                'X-Lumiere-Signature': await hmac(env.LUMIERE_WEBSITE_SECRET, `${timestamp}.${nonce}.${visitor}.${body}`),
                // Cloudflare fills this in with the visitor's address unless it is set. This one is
                // reserved for documentation and belongs to nobody.
                'X-Real-IP': '192.0.2.1',
            },
            body,
            signal: AbortSignal.timeout(5000),
        });
        if (!response.ok) console.warn(`visit not counted: ${response.status}`);
    } catch (error) {
        console.warn(`visit not counted: ${error.name}`);
    }
}

/** Always the same empty answer, sent before the visit is passed on: the page never waits. */
export async function visit(request, env, ctx) {
    if (request.method !== 'POST') return new Response(null, { status: 405, headers: { allow: 'POST' } });

    const address = request.headers.get('cf-connecting-ip');
    const browser = request.headers.get('user-agent');
    const ready = env.LUMIERE_WEBSITE_SECRET?.length >= MIN_SECRET && env.VISITOR_KEY?.length >= MIN_SECRET;
    if (ready && address && browser && !BOTS.test(browser) && isOurPage(request)) {
        const seen = await readVisit(request);
        if (seen) ctx.waitUntil(passOn(seen, address, browser, env));
    }
    return new Response(null, { status: 204 });
}
