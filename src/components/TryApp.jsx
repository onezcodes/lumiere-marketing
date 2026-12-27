import { useLanguage } from '../i18n';
import Phrase from './Phrase';

/** The way into the app demo from the hero, under the free tarot and quieter than it. */
export default function TryApp() {
    const { copy } = useLanguage();

    return (
        <a className="try-app" href={`${copy.meta.path}demo/`}>
            <svg className="try-app-art" viewBox="0 0 84 72" fill="none" aria-hidden="true">
                <g transform="rotate(-9 42 36)">
                    <rect x="25" y="3" width="36" height="66" rx="8" fill="#150d13" stroke="#daf7dc" strokeWidth="1.5" />
                    <rect x="29" y="8" width="28" height="56" rx="4.5" fill="#fff" />
                    <rect x="33" y="13" width="13" height="3" rx="1.5" fill="#42273b" />
                    <circle cx="52" cy="14.5" r="2" fill="#9ee493" />
                    <rect x="33" y="21" width="6" height="11" rx="1.5" fill="#42273b" />
                    <rect x="40" y="20" width="6" height="11" rx="1.5" fill="#42273b" />
                    <rect x="47" y="21" width="6" height="11" rx="1.5" fill="#42273b" />
                    <rect x="33" y="37" width="20" height="9" rx="3" fill="#daf7dc" />
                    <rect x="33" y="50" width="20" height="8" rx="4" fill="#eadfe8" />
                </g>
                {/* A finger's tap. */}
                <circle cx="59" cy="43" r="11" fill="#f5d547" fillOpacity=".28" />
                <circle cx="59" cy="43" r="5" fill="#f5d547" stroke="#42273b" strokeWidth="1.5" />
            </svg>
            <span className="try-app-text">
                <span className="try-app-title">
                    <Phrase text={copy.demo.try} />
                </span>
                <span className="try-app-note">
                    <Phrase text={copy.demo.tryNote} />
                </span>
            </span>
            <span className="try-app-go" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
            </span>
        </a>
    );
}
