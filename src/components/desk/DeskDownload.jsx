import { site } from '../../content/site';
import { useLanguage } from '../../i18n';
import AppStoreButton from '../AppStoreButton';
import GooglePlayButton from '../GooglePlayButton';

/** iPhone and Android: the store once its link is set in site.js, this site's home page until then. */
export default function DeskDownload() {
    const { copy } = useLanguage();
    const home = (label) => (
        <a className="btn btn-spring" href={copy.meta.path}>
            {label}
        </a>
    );

    return (
        <div className="desk-actions">
            {site.appStoreUrl ? <AppStoreButton variant="spring" /> : home(copy.tarot.getIphone)}
            {site.playStoreUrl ? <GooglePlayButton variant="spring" /> : home(copy.tarot.getAndroid)}
        </div>
    );
}
