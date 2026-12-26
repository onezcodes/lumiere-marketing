import { useLanguage } from '../i18n';
import Phrase from './Phrase';

/** The way into the Tarot Desk from the hero. The desk itself keeps to one reading a day (desk/deskDaily.js). */
export default function DailyTarot() {
    const { copy } = useLanguage();

    return (
        <a className="daily-tarot" href={`${copy.meta.path}tarot-desk/`}>
            <svg className="daily-tarot-art" viewBox="0 0 84 80" fill="none" aria-hidden="true">
                <g transform="rotate(-16 42 78)">
                    <rect x="22" y="12" width="38" height="58" rx="6" fill="#70566d" stroke="#daf7dc" strokeWidth="1.5" />
                </g>
                <g transform="rotate(14 42 78)">
                    <rect x="24" y="10" width="38" height="58" rx="6" fill="#42273b" stroke="#daf7dc" strokeWidth="1.5" />
                    <rect x="28" y="14" width="30" height="50" rx="3" stroke="#9ee493" strokeOpacity=".5" />
                    <path d="M43 25c.8 8.5 3.5 12.5 12 14-8.5 1.5-11.2 5.5-12 14-.8-8.5-3.5-12.5-12-14 8.5-1.5 11.2-5.5 12-14Z" fill="#f5d547" />
                </g>
            </svg>
            <span className="daily-tarot-text">
                <span className="daily-tarot-title">
                    <Phrase text={copy.tarot.freeTitle} />
                </span>
                <span className="daily-tarot-note">
                    <Phrase text={copy.tarot.freeNote} />
                </span>
            </span>
            <span className="daily-tarot-go" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
            </span>
        </a>
    );
}
