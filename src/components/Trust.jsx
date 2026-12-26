import { useLanguage } from '../i18n';
import Phrase from './Phrase';
import Mascot from './Mascot';
import Sticker from './Sticker';

const CAST = ['scorpio', 'cancer', 'calm'];

export default function Trust() {
    const { trust } = useLanguage().copy;

    return (
        <section className="section section-tight" aria-labelledby="trust-title">
            <div className="container">
                <div className="section-head center">
                    <span className="eyebrow">
                        <Phrase text={trust.eyebrow} />
                    </span>
                    <h2 id="trust-title" className="h2">
                        <Phrase text={trust.title} />
                    </h2>
                </div>
                <div className="trust">
                    {trust.items.map((item, index) => (
                        <div key={item.title} className="trust-item">
                            <Sticker name={item.sticker} />
                            {CAST[index] && <Mascot name={CAST[index]} spot="at-card-corner" />}
                            <h3 className="feature-title">
                                <Phrase text={item.title} />
                            </h3>
                            <p className="feature-body">
                                <Phrase text={item.body} />
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
