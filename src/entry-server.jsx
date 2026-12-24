import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';
import DeskApp from './DeskApp';
import { LANGUAGES } from './i18n';

export { LANGUAGES };

/** The page's HTML in one language, for scripts/prerender.mjs. */
export function render(lang, page) {
    const Page = page === 'tarot-desk/' ? DeskApp : App;
    return renderToString(
        <StrictMode>
            <Page initialLang={lang} />
        </StrictMode>,
    );
}
