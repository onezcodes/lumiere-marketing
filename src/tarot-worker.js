import { HOST, hasSecrets, isOurPage, network, postSigned, visitorId } from './lumiere-api.js';

/**
 * `/api/tarot/reading`: the AI reading of the Tarot Desk's cards. Checks with Turnstile that a
 * person is asking, then asks the Lumiere server, which holds the limits and the AI's key
 * (docs/product/tarot-draw.md §8 in the `lumiere` repo). Nothing is kept or logged here but a
 * status. Anything but a 200 means the page shows its prepared reading.
 *
 * Needs the secrets TURNSTILE_SECRET, LUMIERE_WEBSITE_SECRET and VISITOR_KEY.
 */
const SITEVERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
/** The page asks for its token under this name (desk/deskAi.js). */
const ACTION = 'tarot-reading';
const TOPICS = ['general', 'love', 'career', 'money', 'self', 'family', 'future', 'decisions', 'fun'];
const LANGS = ['en', 'my'];
const COUNTS = [1, 3, 5, 7];
const DECK = 78;
const QUESTION = 120;
/** A Turnstile token is up to 2,048 characters; the rest is the cards and the question. */
const TOKEN = 2048;
const MAX_BODY = 5000;
/** The server gives the AI 30 seconds. */
const TIMEOUT = 40_000;

function answer(status, body) {
    return Response.json(body, { status, headers: { 'cache-control': 'no-store' } });
}

/** Only the fields the server takes, or null. */
async function readAsk(request) {
    try {
        const text = await request.text();
        if (text.length > MAX_BODY) return null;
        const { token, topic, lang, question, cards } = JSON.parse(text);
        const isCard = (card) => Number.isInteger(card?.id) && card.id >= 0 && card.id < DECK && typeof card.reversed === 'boolean';
        const isValid =
            typeof token === 'string' && token && token.length <= TOKEN &&
            TOPICS.includes(topic) && LANGS.includes(lang) &&
            typeof question === 'string' && question.length <= QUESTION &&
            Array.isArray(cards) && COUNTS.includes(cards.length) && cards.every(isCard) &&
            new Set(cards.map(({ id }) => id)).size === cards.length;
        if (!isValid) return null;
        return { token, ask: { topic, lang, question: question.trim() || null, cards: cards.map(({ id, reversed }) => ({ id, reversed })) } };
    } catch {
        return null;
    }
}

async function isPerson(token, address, env) {
    const response = await fetch(SITEVERIFY, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ secret: env.TURNSTILE_SECRET, response: token, remoteip: address }),
        signal: AbortSignal.timeout(8000),
    });
    const result = await response.json();
    if (!result.success) console.warn(`tarot bot check: ${(result['error-codes'] ?? []).join(' ')}`);
    return result.success === true && result.hostname === HOST && result.action === ACTION;
}

export async function tarotReading(request, env) {
    if (request.method !== 'POST') return new Response(null, { status: 405, headers: { allow: 'POST' } });

    const address = request.headers.get('cf-connecting-ip');
    if (!env.TURNSTILE_SECRET || !hasSecrets(env) || !address) return answer(503, { code: 'unavailable' });
    if (!isOurPage(request)) return answer(403, { code: 'forbidden' });

    const asked = await readAsk(request);
    if (!asked) return answer(422, { code: 'invalid' });

    try {
        if (!(await isPerson(asked.token, address, env))) return answer(403, { code: 'not_verified' });

        // By address alone, unlike a visit: another browser is not another free reading.
        const response = await postSigned(env, '/web/tarot/readings', asked.ask, await visitorId(env, `tarot|${network(address)}`), TIMEOUT);
        if (response.ok) return answer(200, { data: (await response.json()).data });
        if (response.status === 429 && (await response.json().catch(() => null))?.code === 'daily_limit') return answer(429, { code: 'daily_limit' });
        console.warn(`tarot reading refused: ${response.status}`);
    } catch (error) {
        console.warn(`tarot reading failed: ${error.name}`);
    }
    return answer(503, { code: 'unavailable' });
}
