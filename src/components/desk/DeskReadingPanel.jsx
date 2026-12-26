import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Phrase from '../Phrase';
import { play } from './deskSound';
import { numeral } from './deskStyle';

// By turns, whatever the cards are: Lumi never seems to call one good or bad.
const POSES = ['calm', 'holding'];
const STARS = Array.from({ length: 16 }, (_, index) => ({ fill: ['#ffd45e', '#9ee493', '#ff9470', '#b9acf5'][index % 4], angle: (Math.PI * index) / 8, far: 1 + (index % 3) * 0.15 }));
const SWIPE = 40; // px

/** Where a card stands: in a row with the one being told in front, or gathered in a fan (`at` is null). */
function cardStyle(slot, count, at) {
    const side = count > 1 ? (2 * slot) / (count - 1) - 1 : 0; // -1 … 1
    if (at === null) {
        return { zIndex: slot + 1, transform: `translate(calc(${side} * var(--fan)), calc(-50% + ${(side * side * 14).toFixed(1)}px)) rotate(${(side * (count > 3 ? 18 : 12)).toFixed(1)}deg)` };
    }
    const isTold = slot === at;
    return {
        zIndex: count - Math.abs(slot - at),
        transform: `translate(calc(${side} * var(--row)), -50%) rotate(${isTold ? 0 : (side * 5).toFixed(1)}deg) scale(${isTold ? 1.14 : 0.76})`,
    };
}

const LONG_QUESTION = 60; // letters; longer ones are set smaller
const BURMESE = /[\u1000-\u109f]/;

/**
 * The reading, told by Lumi: one card at a time, then the answer they give together. While the AI writes (`isWriting`)
 * the cards lie in their fan and `onSkip` shows the prepared reading instead. `children` come under the answer.
 */
export default function DeskReadingPanel({ nodeRef, turned, reading, written, state, question, text, places, artUrl, lang, disclaimer, onSkip, children }) {
    const count = turned.length;
    const [at, setAt] = useState(0); // the card being told; `count` is the answer
    const stage = useRef(null);
    const bubble = useRef(null);
    const swipe = useRef(null); // where a press began, then whether it was a swipe
    const isWriting = state === 'writing';
    const isAnswer = !isWriting && at === count;
    const item = turned[at];

    const go = (next) => {
        if (isWriting || next < 0 || next > count || next === at) {
            return;
        }
        play(next === count ? 'chime' : 'slide');
        setAt(next);
    };

    // The words come in one after another, as if she is saying them. A long AI text comes in faster.
    useLayoutEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return undefined;
        }
        const words = [...bubble.current.querySelectorAll('.desk-tells .phrase')];
        const each = Math.min(70, 1800 / words.length);
        const running = words.map((word, index) => word.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, delay: 160 + index * each, fill: 'backwards' }));

        return () => running.forEach((animation) => animation.cancel());
    }, [at, isWriting, written]);

    useEffect(() => {
        if (!isAnswer || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return;
        }
        const reach = stage.current.offsetHeight / 2;
        stage.current.querySelectorAll('.desk-star').forEach((star, index) => {
            const { angle, far } = STARS[index];
            const end = `translate(${Math.cos(angle) * reach * far}px, ${Math.sin(angle) * reach}px) scale(1.3) rotate(160deg)`;
            star.animate(
                [
                    { opacity: 0, transform: 'scale(0.2)' },
                    { opacity: 1, offset: 0.25 },
                    { opacity: 0, transform: end },
                ],
                {
                    duration: 1200 + (index % 4) * 120,
                    delay: 250,
                    easing: 'cubic-bezier(0.15, 0.7, 0.4, 1)',
                },
            );
        });
    }, [isAnswer]);

    // A swipe over the cards. A press on one is a click, which it handles itself; the click after a swipe is dropped.
    const onPointerDown = (event) => {
        swipe.current = event.clientX;
    };
    const onPointerUp = (event) => {
        const moved = typeof swipe.current === 'number' ? event.clientX - swipe.current : 0;
        swipe.current = Math.abs(moved) > SWIPE ? 'swiped' : null;
        if (Math.abs(moved) > SWIPE) {
            go(at + (moved < 0 ? 1 : -1));
        }
    };

    const next = (
        <button type="button" className="btn btn-spring" onClick={() => go(at + 1)}>
            {at + 1 === count ? text.seeAnswer : text.nextCard}
        </button>
    );

    return (
        <div ref={nodeRef} tabIndex={-1} className={`desk-reading ${isAnswer ? 'is-answer' : ''}`}>
            {count > 1 && (
                <ol className={`desk-steps ${count > 3 ? 'is-long' : ''}`}>
                    {[...places, text.yourAnswer].map((name, step) => {
                        const isNow = !isWriting && step === at;
                        const short = step === count ? '✦' : numeral(step + 1, lang);
                        return (
                            <li key={name}>
                                <button
                                    type="button"
                                    className={!isWriting && step < at ? 'is-told' : undefined}
                                    aria-current={isNow ? 'step' : undefined}
                                    aria-label={name}
                                    disabled={isWriting}
                                    onClick={() => go(step)}
                                >
                                    {count > 3 && !isNow ? short : name}
                                </button>
                            </li>
                        );
                    })}
                </ol>
            )}
            <div className="desk-telling">
                <div ref={stage} className="desk-told-cards" onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => (swipe.current = null)}>
                    <div className="desk-told-glow" />
                    <div className="desk-told-rays" />
                    {turned.map(({ card, reversed }, slot) => {
                        const isTold = !isWriting && slot === at;
                        const mood = isTold ? 'is-now' : isWriting || isAnswer ? '' : 'is-quiet';
                        return (
                            <button
                                key={card.id}
                                type="button"
                                className={`desk-told-card ${mood}`}
                                style={cardStyle(slot, count, isWriting || isAnswer ? null : at)}
                                aria-label={count > 1 ? `${places[slot]}: ${card.name}` : card.name}
                                disabled={isWriting}
                                onClick={() => swipe.current !== 'swiped' && go(slot)}
                            >
                                <img className={reversed ? 'is-reversed' : undefined} src={artUrl(card)} alt="" width="280" height="480" draggable="false" />
                            </button>
                        );
                    })}
                    {STARS.map(({ fill }, index) => (
                        <svg key={index} className="desk-star" viewBox="-11 -11 22 22" aria-hidden="true">
                            <path d="M0-10c.9 6 4 9.1 10 10c-6 .9-9.1 4-10 10c-.9-6-4-9.1-10-10c6-.9 9.1-4 10-10Z" fill={fill} stroke="#42273b" strokeWidth="1.2" />
                        </svg>
                    ))}
                </div>
                <div className={`desk-teller ${question ? 'is-asked' : ''}`}>
                    {/* The visitor's side of the talk; Lumi answers right under it. */}
                    {question && (
                        <div className="desk-asked">
                            <p className={question.length > LONG_QUESTION ? 'is-long' : undefined} lang={BURMESE.test(question) ? 'my' : undefined}>
                                <small lang={lang}>{text.youAsked}</small>
                                <Phrase text={question} />
                            </p>
                        </div>
                    )}
                    <div className="desk-answering">
                        <img
                            key={isWriting ? 'writing' : at}
                            className="desk-teller-lumi"
                            src={`/lumi/${isAnswer ? 'wave' : isWriting ? 'calm' : POSES[at % 2]}.webp`}
                            alt=""
                            width="320"
                            height="320"
                        />
                        <div ref={bubble} className="desk-bubble" key={isWriting ? 'writing' : 'reading'}>
                            {/* Always here, so a screen reader hears it change. */}
                            <div role="status">
                                {isWriting && (
                                    <p className="desk-writing">
                                        <Phrase text={text.aiWriting} />
                                    </p>
                                )}
                                {state === 'failed' && at === 0 && (
                                    <p className="desk-note">
                                        <Phrase text={text.aiFailed} />
                                    </p>
                                )}
                                {written && (at === 0 || isAnswer) && (
                                    <p className="desk-note">
                                        <Phrase text={text.aiBy} />
                                    </p>
                                )}
                            </div>
                            {isWriting ? (
                                <div className="desk-go">
                                    <button type="button" className="desk-plain" onClick={onSkip}>
                                        {text.aiSkip}
                                    </button>
                                </div>
                            ) : isAnswer ? (
                                <div key="answer" className="desk-tells" aria-live="polite">
                                    <span className="desk-place">{text.yourAnswer}</span>
                                    <h3 className="desk-headline" lang={reading.lang}>
                                        <Phrase text={reading.headline} />
                                    </h3>
                                    {reading.patterns.length > 0 && (
                                        <ul className="desk-words">
                                            {reading.patterns.map(({ key, chip }) => (
                                                <li key={key} lang="my">
                                                    {chip}
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                    {reading.patterns.map(({ key, line }) => (
                                        <p key={key} className="desk-line" lang="my">
                                            <Phrase text={line} />
                                        </p>
                                    ))}
                                    {written &&
                                        ['overall', 'advice'].map(
                                            (part) =>
                                                reading[part] && (
                                                    <div key={part}>
                                                        <h4 className="desk-each">
                                                            <Phrase text={text[part]} />
                                                        </h4>
                                                        <p className="desk-line" lang={reading.lang}>
                                                            <Phrase text={reading[part]} />
                                                        </p>
                                                    </div>
                                                ),
                                        )}
                                    <div className="desk-go">
                                        <button type="button" className="desk-plain" onClick={() => go(0)}>
                                            {count > 1 ? text.cardsAgain : text.cardAgain}
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div key={at} className="desk-tells" aria-live="polite">
                                    {count > 1 && <span className="desk-place">{places[at]}</span>}
                                    <h3 className="desk-headline">
                                        {item.card.name}
                                        {item.reversed && (
                                            <>
                                                {' '}
                                                <span className="desk-turned">{text.reversed}</span>
                                            </>
                                        )}
                                    </h3>
                                    {lang === 'en' && (
                                        <ul className="desk-words">
                                            {item.card.keywords.map((word) => (
                                                <li key={word}>{word}</li>
                                            ))}
                                        </ul>
                                    )}
                                    <p className="desk-line" lang={reading.lang}>
                                        <Phrase text={reading.cards[at]} />
                                    </p>
                                    <div className="desk-go">
                                        {next}
                                        {at + 1 < count && (
                                            <button type="button" className="desk-plain" onClick={() => go(count)}>
                                                {text.skipToAnswer}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
            {isAnswer && children}
            {!isWriting && (
                <p className="desk-fine">
                    <Phrase text={disclaimer} />
                </p>
            )}
        </div>
    );
}
