import { acceptNotify } from './launch.js';
import { tarotReading } from './tarot-worker.js';
import { visit } from './visit-worker.js';

function json(body, status) {
    return new Response(JSON.stringify(body), {
        status,
        headers: { 'content-type': 'application/json; charset=utf-8' },
    });
}

/** Saves a launch-list signup. Needs the NOTIFY KV binding in wrangler.toml; otherwise the page opens an email. */
async function notify(request, env) {
    if (request.method !== 'POST') return json({ error: 'method' }, 405);
    if (!env.NOTIFY) return json({ error: 'unconfigured' }, 503);

    let payload = {};
    try {
        payload = await request.json();
    } catch {
        payload = {};
    }

    const result = await acceptNotify(payload, async (entry) => {
        const key = `${entry.kind}:${entry.value.toLowerCase()}`;
        if (!(await env.NOTIFY.get(key))) await env.NOTIFY.put(key, JSON.stringify(entry));
    });
    return json(result.body, result.status);
}

export default {
    async fetch(request, env, ctx) {
        const { pathname } = new URL(request.url);
        if (pathname === '/api/notify') return notify(request, env);
        if (pathname === '/api/tarot/reading') return tarotReading(request, env);
        if (pathname === '/api/visit') return visit(request, env, ctx);
        return env.ASSETS.fetch(request);
    },
};
