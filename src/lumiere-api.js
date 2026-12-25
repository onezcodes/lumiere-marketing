import { siteUrl } from './seo.js';

/**
 * What the Worker's routes share: asking the Lumiere server, signed. The server lets in only
 * requests signed with LUMIERE_WEBSITE_SECRET (`EnsureSignedByWebsite` in the `lumiere` repo).
 */

/** Here, not in wrangler.toml: a [vars] entry there stops Cloudflare's preview builds. */
const LUMIERE_API = 'https://lumiere-desk.onezcodes.com/api/v1';
export const HOST = new URL(siteUrl).hostname;
const MIN_SECRET = 32;

/** LUMIERE_WEBSITE_SECRET is the server's too; VISITOR_KEY is only here. */
export function hasSecrets(env) {
    return env.LUMIERE_WEBSITE_SECRET?.length >= MIN_SECRET && env.VISITOR_KEY?.length >= MIN_SECRET;
}

/** Only this site's own pages: not another site, and not a preview deployment. */
export function isOurPage(request) {
    try {
        return new URL(request.url).hostname === HOST && new URL(request.headers.get('origin')).hostname === HOST;
    } catch {
        return false;
    }
}

/** An IPv6 device changes the last half of its address through the day; the first half stays. */
export function network(address) {
    if (!address.includes(':')) return address;
    const [head, tail] = address.toLowerCase().split('::');
    const left = head ? head.split(':') : [];
    const right = tail ? tail.split(':') : [];
    const groups = tail === undefined ? left : [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill('0'), ...right];
    return groups.slice(0, 4).map((group) => group.replace(/^0+(?=.)/, '')).join(':');
}

/** Today in Myanmar, `YYYY-MM-DD` (UTC+6:30 all year): the day the server counts in. */
function myanmarDay(now) {
    return new Date(now + 390 * 60_000).toISOString().slice(0, 10);
}

async function hmac(secret, text) {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const bytes = new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(text)));
    return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/** An id for `who` that changes every day and can't be turned back. */
export function visitorId(env, who) {
    return hmac(env.VISITOR_KEY, `${myanmarDay(Date.now())}|${who}`);
}

/** Posts `payload` to the server, signed for one use within a minute. */
export async function postSigned(env, path, payload, visitor, timeout) {
    const body = JSON.stringify(payload);
    const timestamp = String(Math.floor(Date.now() / 1000));
    const nonce = crypto.randomUUID();
    return fetch(`${env.LUMIERE_API ?? LUMIERE_API}${path}`, {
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
        signal: AbortSignal.timeout(timeout),
    });
}
