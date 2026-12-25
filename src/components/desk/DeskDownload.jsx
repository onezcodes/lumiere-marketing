import { site } from '../../content/site';
import { useLanguage } from '../../i18n';
import AppStoreButton from '../AppStoreButton';
import GooglePlayButton from '../GooglePlayButton';

/** iPhone and Android: the store once its link is set in site.js, the test version's page until then. */
export default function DeskDownload() {
    const text = useLanguage().copy.tarot;
    const iphoneBeta = !site.appStoreUrl && site.testFlightUrl;
    const androidBeta = !site.playStoreUrl && site.androidApkUrl;

    return (
        <div className="desk-actions">
            {iphoneBeta ? (
                <a className="btn btn-spring" href="/beta/">
                    {text.getIphone}
                </a>
            ) : (
                <AppStoreButton variant="spring" />
            )}
            {androidBeta ? (
                <a className="btn btn-spring" href="/android-beta/">
                    {text.getAndroid}
                </a>
            ) : (
                <GooglePlayButton variant="spring" />
            )}
        </div>
    );
}
