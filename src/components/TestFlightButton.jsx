import { site } from '../content/site';
import { useLanguage } from '../i18n';
import AppleLogo from './AppleLogo';

/**
 * The iPhone app through TestFlight, until `site.appStoreUrl` is set. Goes to /beta/, which has people install
 * Apple's TestFlight app first. Not there without `site.testFlightUrl`.
 */
export default function TestFlightButton() {
    const { copy } = useLanguage();

    return site.testFlightUrl && !site.appStoreUrl ? (
        <a className="btn btn-soft" href="/beta/">
            <AppleLogo />
            <span>
                {copy.cta.testFlight}
                <span className="btn-details">{copy.cta.testFlightDetails}</span>
            </span>
            <svg className="btn-end" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
        </a>
    ) : null;
}
