import TarotDesk from './components/TarotDesk';
import { LanguageProvider } from './i18n';

/** The Tarot Desk page, /tarot-desk/ and /my/tarot-desk/. Always dark, so it needs no theme. */
export default function DeskApp({ initialLang }) {
    return (
        <LanguageProvider initialLang={initialLang} page="tarot-desk/">
            <TarotDesk />
        </LanguageProvider>
    );
}
