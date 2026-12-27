import { createContext, useContext, useEffect, useState } from 'react';
import en from './content/en';
import my from './content/my';
import { applyDocumentSeo } from './seo';
import { reportVisit } from './visits';

export const LANGUAGES = { en, my };
const STORAGE_KEY = 'lumiere-landing-lang';
/** The name each page is counted under. The server knows no name for the demo yet, so it counts as another page (README, Visits). */
const VISIT_NAMES = { '': 'home', 'tarot-desk/': 'tarot_desk', 'demo/': 'other' };
const LanguageContext = createContext(null);

/** The language a URL is for: `/my/` is Burmese, everything else English. */
export function languageForPath(pathname) {
    return /^\/my(\/|$)/.test(pathname) ? 'my' : 'en';
}

function storedLanguage() {
    try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        return LANGUAGES[saved] ? saved : null;
    } catch {
        // Storage can be blocked (private mode).
        return null;
    }
}

/**
 * Each language has its own prerendered URL (`/` and `/my/`), so search engines index both.
 * The page starts in its URL's language; the toggle switches in place and updates the URL.
 * `page` is a page under both: 'tarot-desk/' for /tarot-desk/ and /my/tarot-desk/, 'demo/' for /demo/ and /my/demo/.
 */
export function LanguageProvider({ initialLang, page = '', children }) {
    const [lang, setLang] = useState(() => initialLang ?? languageForPath(window.location.pathname));

    // Someone who chose Burmese before (or whose phone is set to it) and lands on the English
    // address moves to Burmese. A link straight to /my/ is always respected.
    useEffect(() => {
        const saved = storedLanguage();
        const prefersBurmese = saved === 'my' || (!saved && navigator.language?.toLowerCase().startsWith('my'));
        if (lang === 'en' && prefersBurmese) {
            setLang('my');
        }
        // Only on arrival.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        const { meta } = LANGUAGES[lang];
        applyDocumentSeo(LANGUAGES[lang], page);
        if (window.location.pathname !== meta.path + page) {
            window.history.replaceState(null, '', meta.path + page + window.location.search + window.location.hash);
        }
        try {
            window.localStorage.setItem(STORAGE_KEY, lang);
        } catch {
            // Not remembering the choice is fine.
        }
    }, [lang, page]);

    // Leaving the language before it settles cancels it, so an arrival moved to Burmese counts once.
    useEffect(() => reportVisit(VISIT_NAMES[page], lang), [lang, page]);

    return <LanguageContext.Provider value={{ lang, setLang, page, copy: LANGUAGES[lang] }}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
    return useContext(LanguageContext);
}
