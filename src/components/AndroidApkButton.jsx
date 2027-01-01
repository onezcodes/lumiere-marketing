import { site } from '../content/site';
import { useLanguage } from '../i18n';

/** The Android app straight from our server, the same file as /android-beta/. Not there until `site.androidApkUrl` is set. */
export default function AndroidApkButton() {
    const { androidBeta } = useLanguage().copy;
    const details = [site.androidApkVersion && androidBeta.version.replace('{version}', site.androidApkVersion), site.androidApkSize].filter(Boolean).join(' · ');

    return site.androidApkUrl ? (
        <a className="btn btn-spring" href={site.androidApkUrl} download>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path
                    fillRule="evenodd"
                    d="M7.2 4.3a.7.7 0 0 1 1.2-.7l1.4 2.3a9.6 9.6 0 0 1 4.4 0l1.4-2.3a.7.7 0 0 1 1.2.7l-1.3 2.2A9 9 0 0 1 21 14.5v2a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-2a9 9 0 0 1 5.5-8L7.2 4.3ZM8 11.6a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Zm8 0a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Z"
                />
            </svg>
            <span>
                {androidBeta.button}
                {details && <span className="btn-details">{details}</span>}
            </span>
            <span className="btn-end btn-end-disc">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 4v11M7 10.5l5 5 5-5M5 20h14" />
                </svg>
            </span>
        </a>
    ) : null;
}
