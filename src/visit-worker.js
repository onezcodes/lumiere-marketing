import { hasSecrets, isOurPage, network, postSigned, visitorId } from './lumiere-api.js';

/**
 * `/api/visit`: passes a page visit on to the Lumiere server, which counts it (Admin › Insights ›
 * Website). What is counted and kept: docs/product/website-visits.md in the `lumiere` repo.
 *
 * This sends no address or browser type, only an id made from them, the day and VISITOR_KEY, which
 * changes every day. Without the secrets LUMIERE_WEBSITE_SECRET and VISITOR_KEY nothing is counted.
 */
const PAGES = ['home', 'tarot_desk', 'ios_beta', 'android_beta', 'other'];
const LANGS = ['en', 'my'];
const MAX_BODY = 200;

/** Crawlers, link previews, monitors and scripts, by the name they give themselves. */
const BOTS = /bot|crawl|spider|slurp|preview|headless|lighthouse|pagespeed|facebookexternalhit|facebookcatalog|whatsapp|monitor|uptime|curl|wget|python|axios|node-fetch|okhttp|java\/|go-http/i;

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
        const response = await postSigned(env, '/web/visits', visit, await visitorId(env, `${network(address)}|${browser}`), 5000);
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
    if (hasSecrets(env) && address && browser && !BOTS.test(browser) && isOurPage(request)) {
        const seen = await readVisit(request);
        if (seen) ctx.waitUntil(passOn(seen, address, browser, env));
    }
    return new Response(null, { status: 204 });
}
