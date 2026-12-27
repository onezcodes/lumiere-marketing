import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';
import DemoPage from './DemoPage';
import DeskApp from './DeskApp';
import { LANGUAGES } from './i18n';

export { LANGUAGES };

const PAGES = { 'tarot-desk/': DeskApp, 'demo/': DemoPage };

/** The page's HTML in one language, for scripts/prerender.mjs. */
export function render(lang, page) {
    const Page = PAGES[page] ?? App;
    return renderToString(
        <StrictMode>
            <Page initialLang={lang} />
        </StrictMode>,
    );
}
