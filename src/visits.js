/**
 * Counting visits, in the browser. Each page tells the Worker (`/api/visit`, src/visit-worker.js)
 * which page it is and the language it is read in; nothing is stored on the visitor's device.
 */
const VISIT_PATH = '/api/visit';

/** Long enough for the move from the English address to Burmese (i18n.jsx) to settle. */
const SETTLE_MS = 800;

/** Tells the Worker. Never holds the page up, and a failure is nobody's problem but the count's. */
function send(page, lang) {
    fetch(VISIT_PATH, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ page, lang }),
        keepalive: true,
    }).catch(() => {});
}

const reported = new Set();

/**
 * Reports a page once per language read in this visit to it: switching language moves to the other
 * address, so it counts as opening that one. Returns the function that cancels it.
 */
export function reportVisit(page, lang) {
    // The dev server has no Worker.
    if (!import.meta.env.PROD || reported.has(lang)) return undefined;
    const timer = setTimeout(() => {
        reported.add(lang);
        send(page, lang);
    }, SETTLE_MS);
    return () => clearTimeout(timer);
}

/**
 * The same for the pages written as plain HTML (beta, privacy, terms), as an inline script.
 * `other` pages show both languages at once, so they send none. The beta pages' own script calls
 * `lumiereVisit()` when the language is switched.
 */
export function visitScript(page) {
    return `<script>
        (function () {
            var sent = {};
            window.lumiereVisit = function () {
                var lang = ${page === 'other' ? 'undefined' : 'document.documentElement.lang'};
                if (sent[lang] || !window.fetch) return;
                sent[lang] = true;
                fetch('${VISIT_PATH}', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ page: '${page}', lang: lang }), keepalive: true }).catch(function () {});
            };
            window.lumiereVisit();
        })();
    </script>`;
}
