import { useLanguage } from '../i18n';
import Phrase from './Phrase';
import AppStoreButton from './AppStoreButton';
import GooglePlayButton from './GooglePlayButton';
import Mascot from './Mascot';
import Starfield from './art/Starfield';
import ZodiacWheel from './art/ZodiacWheel';
import { asset } from '../version';

// The whole cast above the footer, Lumi in the middle. Phones show five of them (mascots.css).
const CAST = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'wave', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'];

export default function GetApp() {
    const { copy } = useLanguage();

    return (
        <section id="get-app" className="get-app on-plum">
            <Starfield density={0.00014} />
            <ZodiacWheel className="get-app-wheel" />
            <div className="container get-app-inner">
                <img src={asset('/brand/lumiere-app-icon-email.png')} alt="" width="96" height="96" className="get-app-icon" loading="lazy" />
                <h2 className="h2">
                    <Phrase text={copy.hero.title} />
                </h2>
                <p className="lead">
                    <Phrase text={copy.cta.iphone} />
                </p>
                <p className="get-app-live">{copy.launch.live}</p>
                <div className="get-app-actions">
                    <AppStoreButton variant="spring" />
                    <GooglePlayButton />
                </div>
            </div>
            <div className="mascot-cast">
                {CAST.map((name) => (
                    <Mascot key={name} name={name} spot={`cast-${name}`} />
                ))}
            </div>
        </section>
    );
}
