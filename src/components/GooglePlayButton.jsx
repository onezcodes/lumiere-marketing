import { site } from '../content/site';
import { useLanguage } from '../i18n';
import GooglePlayLogo from './GooglePlayLogo';

/** The Android call to action. Says "Coming soon" until `site.playStoreUrl` is set. */
export default function GooglePlayButton({ variant = 'ghost' }) {
    const { copy } = useLanguage();
    const live = Boolean(site.playStoreUrl);
    const className = `btn btn-${variant}`;

    return live ? (
        <a className={className} href={site.playStoreUrl} target="_blank" rel="noreferrer">
            <GooglePlayLogo />
            {copy.cta.playStore}
        </a>
    ) : (
        <a className={className} href="#get-app">
            <GooglePlayLogo />
            {copy.cta.playSoon}
        </a>
    );
}
