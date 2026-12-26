import { site } from '../content/site';
import { useLanguage } from '../i18n';

/** Android from APKPure. Not there until `site.apkPureUrl` is set. */
export default function ApkPureButton() {
    const { copy } = useLanguage();

    return site.apkPureUrl ? (
        <a className="btn btn-spring" href={site.apkPureUrl} target="_blank" rel="noreferrer">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 4v11M7 10.5l5 5 5-5M5 20h14" />
            </svg>
            {copy.cta.apkPure}
        </a>
    ) : null;
}
