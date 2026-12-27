import { VERSION } from './version';

const AWAY = 60_000; // a quick look at another app isn't worth a check
const TRIED = 'lumiere-reloaded-for';

/** Reloads, but only once for each new version: if the old page comes back, it stays. */
function reloadFor(version) {
    try {
        if (window.sessionStorage.getItem(TRIED) === version) return;
        window.sessionStorage.setItem(TRIED, version);
    } catch {
        return; // without a memory of it, it could go round and round
    }
    window.location.reload();
}

/** Someone in the middle of a reading or the app demo, or with something typed, keeps their page. */
function isBusy() {
    const stage = document.querySelector('.desk')?.dataset.stage;
    const isTyped = [...document.querySelectorAll('input, textarea')].some((field) => !['checkbox', 'radio', 'range'].includes(field.type) && field.value);

    return isTyped || document.querySelector('[data-busy="true"]') !== null || (stage !== undefined && stage !== 'choose');
}

/**
 * Moves pages that were already open to the newest deploy. Phones keep a tab for days without loading it again,
 * so when someone comes back to one it asks for /version.json, and reloads if the site has moved on.
 */
export function stayFresh() {
    if (!VERSION) return;

    let left = 0;
    const check = async () => {
        try {
            const response = await fetch('/version.json', { cache: 'no-store' });
            const { version } = await response.json();
            if (version && version !== VERSION && !document.hidden && !isBusy()) reloadFor(version);
        } catch {
            // Offline, or between deploys: next time.
        }
    };
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) left = Date.now();
        else if (left && Date.now() - left > AWAY) check();
    });
    // Back and forward can bring a whole page back from memory.
    window.addEventListener('pageshow', (event) => event.persisted && check());
    // A part of the page loaded on the way down is gone from the server after a deploy (App.jsx's lazy sections).
    window.addEventListener('vite:preloadError', () => reloadFor(`after ${VERSION}`));
}
