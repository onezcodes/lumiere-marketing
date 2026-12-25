// One free reading a day for each browser, on the visitor's own clock. This site's own rule: it has
// nothing to do with the app's Tarot Desk sessions or credits.
// Off for now: visitors can draw as often as they like. Turn it on again together with the copy
// (`daily`, `usedTitle`, `usedBody` and the page description in en.js and my.js).
const HAS_DAILY_LIMIT = false;
const STORAGE_KEY = 'lumiere-desk-read-on';
let readOn = null; // stands in when storage is blocked (private mode)

function today() {
    const now = new Date();
    return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
}

export function hasReadToday() {
    if (!HAS_DAILY_LIMIT) {
        return false;
    }
    try {
        return (window.localStorage.getItem(STORAGE_KEY) ?? readOn) === today();
    } catch {
        return readOn === today();
    }
}

export function markReadToday() {
    if (!HAS_DAILY_LIMIT) {
        return;
    }
    readOn = today();
    try {
        window.localStorage.setItem(STORAGE_KEY, readOn);
    } catch {
        // Remembered until the page closes.
    }
}
