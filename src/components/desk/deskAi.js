import { site } from '../../content/site';

/**
 * The AI's reading of the drawn cards, from this site's Worker (src/tarot-worker.js). Off until
 * `site.turnstileSiteKey` is set. Whatever goes wrong, the desk has its prepared reading.
 */
export const HAS_AI = Boolean(site.turnstileSiteKey);

const SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=lumiereBotCheckReady';
/** The bot check, which may ask for a tap, and then the reading itself (up to 40 seconds). */
const GIVES_UP_AFTER = 90_000;
let script = null;

/** Loads Cloudflare's bot check. Called once someone draws, so a page only looked at never does. */
export function prepareAi() {
    if (!HAS_AI) return Promise.reject(new Error('off'));
    script ??= new Promise((resolve, reject) => {
        window.lumiereBotCheckReady = () => resolve(window.turnstile);
        const tag = document.createElement('script');
        tag.src = SCRIPT;
        tag.async = true;
        tag.onerror = () => {
            script = null;
            tag.remove();
            reject(new Error('blocked'));
        };
        document.head.appendChild(tag);
    });
    return script;
}

/** Runs the check inside `box`; it shows something there only when it needs a tap. */
async function proveHuman(box, lang, signal) {
    const turnstile = await prepareAi();
    signal.throwIfAborted();
    let widget;
    try {
        return await new Promise((resolve, reject) => {
            signal.addEventListener('abort', () => reject(signal.reason), { once: true });
            widget = turnstile.render(box, {
                sitekey: site.turnstileSiteKey,
                action: 'tarot-reading',
                appearance: 'interaction-only',
                theme: 'dark',
                language: lang === 'en' ? 'en' : 'auto',
                callback: resolve,
                'error-callback': (code) => {
                    reject(new Error(`check ${code}`));
                    return true;
                },
                'unsupported-callback': () => reject(new Error('unsupported')),
            });
        });
    } finally {
        if (widget) turnstile.remove(widget);
    }
}

/**
 * @returns {Promise<{state: 'done', reading: object} | {state: 'used' | 'failed'}>} `used`: the
 *   day's AI readings for this connection are gone. Never rejects.
 */
export async function askAi({ topic, lang, question, drawn, places, box, signal }) {
    const stop = AbortSignal.any ? AbortSignal.any([signal, AbortSignal.timeout(GIVES_UP_AFTER)]) : signal;
    try {
        const token = await proveHuman(box, lang, stop);
        const response = await fetch('/api/tarot/reading', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ token, topic, lang, question: question.trim(), cards: drawn.map(({ card, reversed }) => ({ id: card.id, reversed })) }),
            signal: stop,
        });
        if (response.status === 429) return { state: 'used' };
        if (!response.ok) return { state: 'failed' };
        const { data } = await response.json();
        const cards = places.map((place) => data.cards.find((card) => card.place === place)?.body);
        if (!data.headline || cards.some((body) => !body)) return { state: 'failed' };
        return { state: 'done', reading: { lang, headline: data.headline, cards, overall: data.overall, advice: data.advice } };
    } catch {
        return { state: 'failed' };
    }
}
