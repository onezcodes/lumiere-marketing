import { site } from '../content/site';
import { useLanguage } from '../i18n';
import AppleLogo from './AppleLogo';
import GooglePlayLogo from './GooglePlayLogo';

/** The stores Lumière isn't in yet, as plain text so they don't look tappable. Each leaves once its link is in site.js. */
export default function ComingSoonStores() {
    const { copy } = useLanguage();

    if (site.appStoreUrl && site.playStoreUrl) return null;

    return (
        <div className="launch-soon">
            <p className="launch-soon-label">{copy.launch.soonOn}</p>
            <ul className="launch-soon-stores">
                {!site.appStoreUrl && (
                    <li>
                        <AppleLogo size={22} />
                        App Store
                    </li>
                )}
                {!site.playStoreUrl && (
                    <li>
                        <GooglePlayLogo size={22} />
                        Google Play
                    </li>
                )}
            </ul>
        </div>
    );
}
