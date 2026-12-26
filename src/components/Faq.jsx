import { useLanguage } from '../i18n';
import Phrase from './Phrase';
import Icon from './Icon';
import Mascot from './Mascot';

/** Lumi asks and Aquarius answers, each beside their own bubble. */
function FaqChat({ lines }) {
    return (
        <div className="faq-chat">
            {lines.map((line) => {
                const answers = line.who === 'aquarius';
                return (
                    <div key={line.text} className={`faq-chat-line ${answers ? 'is-answer' : ''}`}>
                        <Mascot name={line.who} />
                        <p className="faq-bubble">
                            <span className="visually-hidden">{answers ? 'Aquarius' : 'Lumi'}: </span>
                            <span className={line.short ? 'faq-bubble-long' : undefined}>
                                <Phrase text={line.text} />
                            </span>
                            {line.short && (
                                <span className="faq-bubble-short">
                                    <Phrase text={line.short} />
                                </span>
                            )}
                        </p>
                    </div>
                );
            })}
        </div>
    );
}

export default function Faq() {
    const { faq } = useLanguage().copy;

    return (
        <section id="faq" className="section section-tint" aria-labelledby="faq-title">
            <div className="container faq-layout">
                <div>
                    <div className="section-head">
                        <span className="eyebrow">
                            <Phrase text={faq.eyebrow} />
                        </span>
                        <h2 id="faq-title" className="h2">
                            <Phrase text={faq.title} />
                        </h2>
                    </div>
                    <FaqChat lines={faq.chat} />
                </div>
                <div className="faq">
                    {faq.items.map((item) => (
                        <details key={item.q} className="faq-item">
                            <summary>
                                <span>
                                    <Phrase text={item.q} />
                                </span>
                                <Icon name="plus" className="faq-icon" />
                            </summary>
                            <p>
                                <Phrase text={item.a} />
                            </p>
                        </details>
                    ))}
                </div>
            </div>
        </section>
    );
}
