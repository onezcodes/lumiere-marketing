import { useLanguage } from '../i18n';
import Phrase from './Phrase';
import Mascot from './Mascot';
import Reveal from './Reveal';
import Sticker from './Sticker';

const ACCENTS = ['#9ee493', '#8e9be8', '#ec7d5b', '#57a7d2', '#c49a3a'];

// Who sits on each group's line.
const CAST = [['virgo'], ['sagittarius'], ['leo', 'gemini'], ['taurus']];

export default function Features() {
    const { features } = useLanguage().copy;

    return (
        <section id="features" className="section section-tint" aria-labelledby="features-title">
            <div className="container">
                <div className="section-head">
                    <span className="eyebrow">
                        <Phrase text={features.eyebrow} />
                    </span>
                    <h2 id="features-title" className="h2">
                        <Phrase text={features.title} />
                    </h2>
                    <Mascot name="holding" spot="at-features-title" />
                </div>
                <div className="feature-groups">
                    {features.groups.map((group, groupIndex) => (
                        <div key={group.title} className="feature-group">
                            <h3 className="feature-group-title">
                                <span>
                                    <Phrase text={group.title} />
                                </span>
                                {CAST[groupIndex]?.map((name, place) => (
                                    <Mascot key={name} name={name} spot={place ? 'at-line-second' : 'at-line-end'} />
                                ))}
                            </h3>
                            <div className="feature-grid">
                                {group.items.map((item, index) => (
                                    <Reveal key={item.title} className="feature-card" delay={(index % 4) * 60} style={{ '--accent': ACCENTS[index % ACCENTS.length] }}>
                                        <Sticker name={item.sticker} />
                                        <h4 className="feature-title">
                                            <Phrase text={item.title} />
                                        </h4>
                                        <p className="feature-body">
                                            <Phrase text={item.body} />
                                        </p>
                                    </Reveal>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
