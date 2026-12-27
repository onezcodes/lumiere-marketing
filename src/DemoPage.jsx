import DemoApp from './components/demo/DemoApp';
import en from './content/demo/en';
import my from './content/demo/my';
import { LANGUAGES, LanguageProvider, useLanguage } from './i18n';

const TEXT = { en, my };

function Demo() {
    const { copy, lang, setLang } = useLanguage();

    return <DemoApp t={TEXT[lang]} lang={lang} home={copy.meta.path} languages={LANGUAGES} switchLang={() => setLang(lang === 'my' ? 'en' : 'my')} />;
}

/** The app demo, /demo/ and /my/demo/. Always dark, so it needs no theme. */
export default function DemoPage({ initialLang }) {
    return (
        <LanguageProvider initialLang={initialLang} page="demo/">
            <Demo />
        </LanguageProvider>
    );
}
