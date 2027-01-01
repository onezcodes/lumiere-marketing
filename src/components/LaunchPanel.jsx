import { site } from '../content/site';
import { useLanguage } from '../i18n';
import AndroidApkButton from './AndroidApkButton';
import ApkPureButton from './ApkPureButton';
import AppStoreButton from './AppStoreButton';
import ComingSoonStores from './ComingSoonStores';
import GooglePlayButton from './GooglePlayButton';
import { NewYearBursts, NewYearDigits, useNewYear } from './NewYearFireworks';
import Phrase from './Phrase';
import ShareButton from './ShareButton';
import TestFlightButton from './TestFlightButton';

/** Takes the countdown's place in the hero once Lumière has opened. "Open now" waits for a store link in site.js. */
export default function LaunchPanel() {
    const { countdown, launch } = useLanguage().copy;
    const newYear = useNewYear();
    const hasStore = Boolean(site.appStoreUrl || site.androidApkUrl || site.apkPureUrl || site.playStoreUrl || site.testFlightUrl);

    return (
        <div className="launch-panel">
            {newYear && <NewYearBursts />}
            <img src="/apple-touch-icon.png" alt="" width="140" height="140" className="launch-panel-icon" />
            <div className="launch-panel-text">
                {newYear && <NewYearDigits />}
                {hasStore && <p className="launch-panel-now">{launch.now}</p>}
                <p className="launch-panel-title">{countdown.live}</p>
                <p className="launch-panel-note">
                    <Phrase text={launch.liveNote} />
                </p>
            </div>
            <div className="launch-panel-actions">
                <AndroidApkButton />
                <ApkPureButton />
                <TestFlightButton />
                {site.appStoreUrl && <AppStoreButton variant="spring" />}
                {site.playStoreUrl && <GooglePlayButton variant="spring" />}
                <ComingSoonStores />
                <ShareButton text={launch.shareLive} label={launch.shareFriends} />
            </div>
        </div>
    );
}
