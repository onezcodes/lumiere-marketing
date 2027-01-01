import { site } from './content/site.js';

/**
 * A phone number or email, or null. Phone numbers keep a leading + and need 8–15 digits,
 * which covers Myanmar mobiles (09…, +959…).
 */
export function parseContact(raw) {
    const value = String(raw ?? '').trim();
    if (!value || value.length > 120) return null;
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return { kind: 'email', value: value.toLowerCase() };

    const digits = value.replace(/\D/g, '');
    if (digits.length < 8 || digits.length > 15) return null;
    if (!/^[+()\d][\d\s().+-]*$/.test(value)) return null;
    return { kind: 'phone', value: value.replace(/\s+/g, ' ') };
}

/** POST /api/notify. `save` persists one new entry. A filled honeypot (`company`) is ignored. */
export async function acceptNotify(payload, save) {
    if (payload && String(payload.company || '').trim()) return { status: 200, body: { ok: true } };

    const contact = parseContact(payload?.contact);
    if (!contact) return { status: 400, body: { error: 'invalid' } };

    await save({
        ...contact,
        lang: payload?.lang === 'my' ? 'my' : 'en',
        at: new Date().toISOString(),
    });
    return { status: 200, body: { ok: true } };
}

export function launchPageUrl(lang) {
    return site.siteUrl.replace(/\/$/, '') + (lang === 'my' ? '/my/' : '/');
}
