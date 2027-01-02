import { useEffect, useRef, useState } from 'react';
import { site } from '../content/site';
import { useLanguage } from '../i18n';
import { asset } from '../version';
import Icon from './Icon';
import Mascot from './Mascot';
import Phrase from './Phrase';
import TelegramLogo from './TelegramLogo';

const CHOOSE = 0;
const PAY = 1;
const CHECKING = 2;
const ADDED = 3;

/**
 * Buying credits or Plus from the Telegram bot, with an example chat to tap through. Nothing is sent or paid here,
 * and the chat's words are ours, not the bot's own. Plus has no price in it, as the site doesn't state one.
 */
export default function TelegramBot() {
    const { telegram } = useLanguage().copy;
    const { chat } = telegram;
    const [stage, setStage] = useState(CHOOSE);
    const [picked, setPicked] = useState(0);
    const action = useRef(null);
    const firstOption = useRef(null);
    const item = chat.options[picked];
    const handle = `@${site.telegramBotUrl.split('/').pop()}`;

    useEffect(() => {
        if (stage !== CHECKING) return undefined;
        const timer = setTimeout(() => setStage(ADDED), 1600);
        return () => clearTimeout(timer);
    }, [stage]);

    // The button just pressed goes away, so the keyboard moves on to the next one.
    const go = (next) => {
        setStage(next);
        requestAnimationFrame(() => (next === CHOOSE ? firstOption : action).current?.focus({ preventScroll: true }));
    };

    return (
        <section id="telegram" className="section telegram-section" aria-labelledby="telegram-title">
            <div className="container telegram-layout">
                <div className="telegram-copy">
                    <h2 id="telegram-title" className="h2">
                        <Phrase text={telegram.title} />
                    </h2>
                    <p className="lead">
                        <Phrase text={telegram.body} />
                    </p>
                    <ol className="telegram-steps">
                        {telegram.steps.map((step, index) => (
                            <li key={step} className={index === Math.min(stage, CHECKING) ? 'is-now' : ''}>
                                <span className="telegram-step-number" aria-hidden="true">
                                    {telegram.numbers[index]}
                                </span>
                                <span>
                                    <Phrase text={step} />
                                </span>
                            </li>
                        ))}
                    </ol>
                    <div className="telegram-cta">
                        <a className="btn btn-primary" href={site.telegramBotUrl} target="_blank" rel="noopener noreferrer">
                            <TelegramLogo />
                            {telegram.open}
                        </a>
                        <span className="telegram-handle">{handle}</span>
                    </div>
                </div>

                <div className="telegram-demo">
                    <div className="telegram-chat on-plum" role="group" aria-label={chat.label}>
                        <div className="telegram-chat-head">
                            <img src={asset('/brand/lumiere-mark.svg')} alt="" width="40" height="40" />
                            <span className="telegram-chat-name">
                                <b>Lumiere</b>
                                <span>{handle}</span>
                            </span>
                            <span className="telegram-chat-tag">{chat.example}</span>
                        </div>

                        <div className="telegram-chat-body" aria-live="polite">
                            <p className="telegram-bubble">
                                <Phrase text={chat.ask} />
                            </p>
                            <div className="telegram-options">
                                {chat.options.map((option, index) => (
                                    <button
                                        key={option.name}
                                        ref={index === 0 ? firstOption : undefined}
                                        type="button"
                                        className={stage !== CHOOSE && index === picked ? 'is-picked' : ''}
                                        disabled={stage !== CHOOSE}
                                        onClick={() => {
                                            setPicked(index);
                                            go(PAY);
                                        }}
                                    >
                                        <b>{option.name}</b>
                                        {option.price && <span>{option.price}</span>}
                                    </button>
                                ))}
                            </div>
                            {stage >= PAY && (
                                <p className="telegram-bubble">
                                    <Phrase text={item.pay} />
                                </p>
                            )}
                            {stage >= CHECKING && (
                                <div className="telegram-bubble telegram-slip">
                                    <svg width="30" height="38" viewBox="0 0 30 38" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                        <path d="M2 2h26v33l-4.3-3-4.4 3-4.3-3-4.3 3-4.4-3L2 35Z" fill="#daf7dc" />
                                        <path d="m9.5 16 4 4 7-8" />
                                    </svg>
                                    <span>
                                        {chat.slip}
                                        <b>{item.price ?? item.name}</b>
                                    </span>
                                </div>
                            )}
                            {stage === CHECKING && (
                                <p className="telegram-bubble telegram-checking">
                                    <Phrase text={chat.checking} />
                                </p>
                            )}
                            {stage === ADDED && (
                                <p className="telegram-bubble telegram-added">
                                    <b>
                                        <Phrase text={item.added} />
                                    </b>
                                    <Phrase text={chat.enjoy} />
                                </p>
                            )}
                        </div>

                        <div className="telegram-chat-foot">
                            {stage === CHOOSE && <span>{chat.start}</span>}
                            {stage === PAY && (
                                <button ref={action} type="button" className="btn btn-spring" onClick={() => go(CHECKING)}>
                                    {chat.send}
                                </button>
                            )}
                            {stage >= CHECKING && (
                                <button ref={action} type="button" className="btn btn-ghost" onClick={() => go(CHOOSE)}>
                                    <Icon name="repeat" size={18} />
                                    {chat.again}
                                </button>
                            )}
                        </div>
                    </div>
                    <Mascot name={stage === ADDED ? 'wave' : 'holding'} spot="at-telegram-chat" />
                    <p className="telegram-note">
                        <Phrase text={chat.note} />
                    </p>
                </div>
            </div>
        </section>
    );
}
