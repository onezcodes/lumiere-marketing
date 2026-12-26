import { SPREADS } from './deskLayout';

// The desk's looks, ported from the app's TableTheme and RoomLight (iOS). Only what is free in the app: its
// Plus shapes, tables and card backs are left out.
export const SHAPES = [
    { id: 'oval', title: 'Oval' },
    { id: 'square', title: 'Square' },
];

export const LOOKS = [
    {
        id: 'velvet',
        title: 'Night velvet',
        night: '#150d13',
        clothLight: '#6a3d5e',
        cloth: '#3a2034',
        clothDeep: '#221220',
        rim: '#e5b81e',
        rimLight: '#f5d547',
        backLight: '#5a3350',
        backDeep: '#2d1729',
    },
    {
        id: 'felt',
        title: 'Green felt',
        night: '#0b1410',
        clothLight: '#2f7d52',
        cloth: '#1d5a39',
        clothDeep: '#0f3322',
        rim: '#c9a15a',
        rimLight: '#e8c887',
        backLight: '#7a1f2b',
        backDeep: '#4a1019',
    },
];

export const ROOMS = [
    { id: 'auto', title: 'Auto' },
    { id: 'day', title: 'Day' },
    { id: 'night', title: 'Night' },
];

export const COUNTS = Object.keys(SPREADS).map(Number);

/** One digit, in Burmese numerals on the Burmese page. */
export const numeral = (digit, lang) => (lang === 'my' ? String.fromCharCode(0x1040 + digit) : String(digit));

export const DEFAULT_STYLE = { cards: 3, shape: 'square', look: 'velvet', room: 'night' };
const CHOICES = { cards: COUNTS, shape: SHAPES, look: LOOKS, room: ROOMS };
const STORAGE_KEY = 'lumiere-tarot-style';

export const lookOf = (id) => LOOKS.find((look) => look.id === id);

/** What this browser saved, with the default in place of anything missing or unknown. */
export function savedStyle() {
    let saved = {};
    try {
        saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY)) ?? {};
    } catch {
        // Blocked storage or a broken value: the default desk.
    }
    return Object.fromEntries(Object.entries(DEFAULT_STYLE).map(([key, fallback]) => [key, CHOICES[key].some((choice) => (choice.id ?? choice) === saved[key]) ? saved[key] : fallback]));
}

export function saveStyle(style) {
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(style));
    } catch {
        // The desk keeps the look until the page closes.
    }
}

// The Lumiere mark, from public/brand/lumiere-mark.svg.
const MARK =
    '<g transform="translate(1.85 28.35) scale(.3515)"><path d="M62.13 148V54H72.1V138.85H120.47V148Z" fill="#fff"/><path d="M60.4 122.8 139.6 77.2" stroke="#9ee493" stroke-width="1.6"/><path d="M52 119.7Q53.1 126.6 60 127.7Q53.1 128.8 52 135.7Q50.9 128.8 44 127.7Q50.9 126.6 52 119.7ZM159.8 43.5Q162.9 62.4 181.8 65.5Q162.9 68.6 159.8 87.5Q156.7 68.6 137.8 65.5Q156.7 62.4 159.8 43.5Z" fill="#f5d547"/></g>';

/** A card's back as a CSS image: the look's two tones and rim, with the Lumiere mark. */
function cardBack(look) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 74 127"><defs><radialGradient id="b" gradientUnits="userSpaceOnUse" cx="37" cy="63.5" r="74"><stop stop-color="${look.backLight}"/><stop offset="1" stop-color="${look.backDeep}"/></radialGradient></defs><rect width="74" height="127" rx="6" fill="url(#b)"/><rect x=".5" y=".5" width="73" height="126" rx="5.5" fill="none" stroke="${look.rim}"/><rect x="5.9" y="5.9" width="62.2" height="115.2" rx="5.9" fill="none" stroke="${look.rim}" stroke-opacity=".4" stroke-width=".6"/>${MARK}</svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/** The look as CSS variables, for desk.css. */
export const styleVars = (look) => ({
    '--night': look.night,
    '--cloth': look.cloth,
    '--cloth-light': look.clothLight,
    '--cloth-deep': look.clothDeep,
    '--gold': look.rim,
    '--gold-bright': look.rimLight,
    '--card-back': cardBack(look),
});

const clamp = (x) => Math.min(Math.max(x, 0), 1);
const smooth = (t) => t * t * (3 - 2 * t);
const ease = (x, start, end) => smooth(clamp((x - start) / (end - start)));
const peak = (x, center, width) => smooth(clamp(1 - Math.abs(x - center) / width));

/** `day` is 0 at night and 1 in full daylight; `golden` is the warm wash of dawn and dusk. */
export function roomLight(room, now) {
    const hour = room === 'day' ? 12 : room === 'night' ? 23 : now.getHours() + now.getMinutes() / 60;
    return { day: Math.min(ease(hour, 5, 7.5), 1 - ease(hour, 17, 19.5)), golden: Math.max(peak(hour, 6.25, 1.4), peak(hour, 18.25, 1.4)) };
}
