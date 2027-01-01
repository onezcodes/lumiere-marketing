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
        <a className="btn btn-spring" href="/beta/">
            <AppleLogo />
            <span>
                {copy.cta.testFlight}
                <span className="btn-details">{copy.cta.testFlightDetails}</span>
            </span>
        </a>
    ) : null;
}
