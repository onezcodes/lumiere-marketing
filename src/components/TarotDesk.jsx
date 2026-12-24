import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from '../i18n';
import AppStoreButton from './AppStoreButton';
import Phrase from './Phrase';
import Starfield from './art/Starfield';
import { CARD, DECK, DECK_COUNT, FAN_CARD, SLOTS, STAGE, TABLE, fanAngle, fanIndexAt, fanTop, isOnFan, leanedBox, unleaned } from './desk/deskLayout';
import { dealDeck, pickRandom, readDesk, shuffled } from './desk/deskReading';
import '../styles/desk.css';

// `/tarot/*` is cached for a week: raise this after a new export of desk.json.
const DESK_TEXTS_VERSION = 1;
const INDEXES = Array.from({ length: DECK_COUNT }, (_, index) => index);
const EMPTY = SLOTS.map(() => null);
const FAN_SCALE = FAN_CARD.width / CARD.width;

// Milliseconds. `open` is 700 a card, each 6 after the last (desk.css has the same numbers).
const TIMES = { open: 1170, gather: 650, riffle: 240, turn: 200, turned: 3 * 160 + 550 };
const REDUCED_TIMES = { open: 200, gather: 200, riffle: 0, turn: 0, turned: 200 };

const px = (points) => `calc(var(--s) * ${points.toFixed(3)}px)`;
const artUrl = (card) => `/tarot/${card.image}.webp`;
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));
const getJson = (url) => fetch(url).then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))));

/** Every card is drawn at full size and hung from the middle of its top edge. */
function place(x, y, degrees, scale) {
    return `translate(${px(x - CARD.width / 2)}, ${px(y)}) rotate(${degrees.toFixed(3)}deg) scale(${scale.toFixed(4)})`;
}

const FAN_PLACES = INDEXES.map((index) => {
    const { x, y } = fanTop(index);
    return place(x, y, -fanAngle(index), FAN_SCALE);
});
const SLOT_PLACES = SLOTS.map(({ x, y }) => place(x, y - CARD.height / 2, 0, 1));

function deckPlace(index, split) {
    const side = split ? (index < DECK_COUNT / 2 ? -1 : 1) : 0;
    return place(DECK.x + side * 26, DECK.y - FAN_CARD.height / 2 - index * 0.04, side * 8, FAN_SCALE);
}

const boxStyle = ({ x, y, width, height }) => ({ left: px(x), top: px(y), width: px(width), height: px(height) });
const FAN_BOX = boxStyle(leanedBox({ left: 44, top: 0, right: 316, bottom: 149 }));
const SLOT_BOXES = SLOTS.map(({ x, y }) => boxStyle(leanedBox({ left: x - CARD.width / 2, right: x + CARD.width / 2, top: y - CARD.height / 2, bottom: y + CARD.height / 2 })));

/**
 * The app's Tarot Desk in the browser: a 78-card fan on a leaning table, three cards drawn, turned
 * and read. The reading is the app's prepared one (`readDesk`); nothing is sent anywhere.
 */
export default function TarotDesk() {
    const { copy, lang } = useLanguage();
    const text = copy.tarot;
    const [data, setData] = useState(null);
    const [failed, setFailed] = useState(false);
    const [stage, setStage] = useState('choose'); // choose → drawing → turning → reading
    const [motion, setMotion] = useState('deck'); // deck, open, fan, gather, split, join
    const [topic, setTopic] = useState('general');
    const [question, setQuestion] = useState('');
    const [drawn, setDrawn] = useState(EMPTY); // the fan index lying in each place
    const [returning, setReturning] = useState(null);
    const [turned, setTurned] = useState(null); // the three cards, only once they are turned
    const [waiting, setWaiting] = useState(false);
    const [canRead, setCanRead] = useState(false);

    const drawnRef = useRef(EMPTY);
    const orderRef = useRef([]); // what each fan index is. Never rendered before the turn.
    const cardRefs = useRef([]);
    const liftedRef = useRef(null);
    const pressedRef = useRef(false);
    const scaleRef = useRef(1);
    const runRef = useRef(0);
    const stageRef = useRef(null);
    const sideRef = useRef(null);
    const formRef = useRef(null);
    const fanRef = useRef(null);
    const barRef = useRef(null);
    const readingRef = useRef(null);
    const focusNext = useRef(false);

    const load = useCallback(() => {
        setFailed(false);
        Promise.all([getJson('/tarot/deck.json'), getJson(`/tarot/desk.json?v=${DESK_TEXTS_VERSION}`)])
            .then(([deck, texts]) => setData({ deck, texts }))
            .catch(() => setFailed(true));
    }, []);

    useEffect(load, [load]);

    // Leaving the page ends any sequence still waiting on a timer.
    useEffect(
        () => () => {
            runRef.current += 1;
        },
        [],
    );

    useLayoutEffect(() => {
        const node = stageRef.current;
        const measure = () => {
            scaleRef.current = node.clientWidth / STAGE.width;
            node.style.setProperty('--s', scaleRef.current);
        };
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(node);

        return () => observer.disconnect();
    }, []);

    // The control just pressed is gone in the next stage, so hand focus on to what replaced it.
    useEffect(() => {
        if (!focusNext.current) {
            return;
        }
        focusNext.current = false;
        const target = { choose: formRef, drawing: fanRef, turning: barRef, reading: readingRef }[stage].current;
        target?.focus({ preventScroll: true });
        const behavior = reducedMotion() ? 'instant' : 'smooth';
        if (!window.matchMedia('(max-width: 900px)').matches) {
            if (stage === 'drawing') {
                // Show the buttons under the table. scrollIntoView stops short on a sticky element.
                const { top, bottom } = sideRef.current.getBoundingClientRect();
                const below = Math.min(bottom + 12 - window.innerHeight, top - 88);
                if (below > 0) {
                    window.scrollBy({ top: below, behavior });
                }
            }
        } else if (stage !== 'turning') {
            const view = stage === 'reading' ? readingRef.current : stageRef.current;
            view.scrollIntoView({ behavior, block: 'start' });
        }
    }, [stage]);

    const goTo = (next) => {
        focusNext.current = true;
        setStage(next);
    };

    const updateDrawn = (next) => {
        drawnRef.current = next;
        setDrawn(next);
    };

    const lift = (index) => {
        if (liftedRef.current === index) {
            return;
        }
        if (liftedRef.current !== null) {
            delete cardRefs.current[liftedRef.current].dataset.lifted;
        }
        if (index !== null) {
            cardRefs.current[index].dataset.lifted = '';
        }
        liftedRef.current = index;
    };

    /** Runs timed steps, stopping quietly if the visitor has moved on. */
    const sequence = async (steps) => {
        runRef.current += 1;
        const run = runRef.current;
        for (const [step, ms] of steps) {
            step();
            await wait(ms);
            if (run !== runRef.current) {
                return;
            }
        }
    };

    const start = () => {
        orderRef.current = dealDeck(data.deck);
        goTo('drawing');
        const times = reducedMotion() ? REDUCED_TIMES : TIMES;
        sequence([
            [() => {}, reducedMotion() ? 0 : 450],
            [() => setMotion('open'), times.open],
            [() => setMotion('fan'), 0],
        ]);
    };

    const canDraw = stage === 'drawing' && motion === 'fan' && !waiting;

    const draw = (index) => {
        const slot = drawnRef.current.indexOf(null);
        if (!canDraw || slot === -1 || index === null) {
            return;
        }
        lift(null);
        setReturning(null);
        const next = drawnRef.current.map((item, at) => (at === slot ? index : item));
        updateDrawn(next);
        if (!next.includes(null)) {
            // Have the art ready for the turn. These images never join the page.
            next.forEach((item) => {
                new Image().src = artUrl(orderRef.current[item].card);
            });
        }
    };

    const drawAny = () => draw(pickRandom(INDEXES.filter((index) => !drawnRef.current.includes(index))));

    const putBack = (slot) => {
        if (!canDraw) {
            return;
        }
        setReturning(drawnRef.current[slot]);
        updateDrawn(drawnRef.current.map((item, at) => (at === slot ? null : item)));
        fanRef.current?.focus({ preventScroll: true });
    };

    const shuffle = () => {
        lift(null);
        setReturning(null);
        const rest = INDEXES.filter((index) => !drawnRef.current.includes(index));
        const cards = shuffled(rest.map((index) => orderRef.current[index]));
        rest.forEach((index, at) => {
            orderRef.current[index] = cards[at];
        });
        const times = reducedMotion() ? REDUCED_TIMES : TIMES;
        const riffle = [
            [() => setMotion('split'), times.riffle],
            [() => setMotion('join'), times.riffle],
        ];
        sequence([[() => setMotion('gather'), times.gather], ...(times.riffle ? [...riffle, ...riffle] : []), [() => setMotion('open'), times.open], [() => setMotion('fan'), 0]]);
    };

    const turn = async () => {
        lift(null);
        setWaiting(true);
        runRef.current += 1;
        const run = runRef.current;
        const cards = drawnRef.current.map((index) => orderRef.current[index]);
        const ready = cards.map(({ card }) => {
            const image = new Image();
            image.src = artUrl(card);
            return image.decode().catch(() => {});
        });
        await Promise.race([Promise.all(ready), wait(2000)]);
        if (run !== runRef.current) {
            return;
        }
        const times = reducedMotion() ? REDUCED_TIMES : TIMES;
        setWaiting(false);
        goTo('turning');
        sequence([
            [() => {}, times.turn],
            [() => setTurned(cards), times.turned],
            [() => setCanRead(true), 0],
        ]);
    };

    const again = () => {
        runRef.current += 1;
        setTurned(null);
        setCanRead(false);
        setReturning(null);
        updateDrawn(EMPTY);
        setMotion('gather');
        goTo('choose');
    };

    const indexAt = (event) => {
        const box = stageRef.current.getBoundingClientRect();
        const point = unleaned({ x: (event.clientX - box.left) / scaleRef.current, y: (event.clientY - box.top) / scaleRef.current - STAGE.top });
        return { onFan: isOnFan(point), index: fanIndexAt(point, new Set(drawnRef.current)) };
    };
    const isFull = !drawn.includes(null);

    const onPointerDown = (event) => {
        if (event.button !== 0) {
            return;
        }
        pressedRef.current = false;
        const { onFan, index } = indexAt(event);
        if (canDraw && !isFull && onFan) {
            pressedRef.current = true;
            event.currentTarget.setPointerCapture(event.pointerId);
            lift(index);
        }
    };
    const onPointerMove = (event) => {
        if (!canDraw || isFull || (!pressedRef.current && event.pointerType !== 'mouse')) {
            return;
        }
        const { onFan, index } = indexAt(event);
        lift(pressedRef.current || onFan ? index : null);
    };
    const onPointerUp = () => {
        if (pressedRef.current) {
            pressedRef.current = false;
            draw(liftedRef.current);
        }
    };
    const onPointerCancel = () => {
        pressedRef.current = false;
        lift(null);
    };
    const onPointerLeave = () => {
        if (!pressedRef.current) {
            lift(null);
        }
    };
    // A keyboard or screen reader press has no pointer position, so any card will do.
    const onFanClick = (event) => {
        if (event.detail === 0) {
            drawAny();
        }
    };

    const reading = useMemo(() => (turned && data ? readDesk(topic, turned, data.texts) : null), [turned, topic, data]);
    const nameOf = ({ card, reversed }) => (reversed ? `${card.name} · ${text.reversed}` : card.name);
    const left = drawn.filter((index) => index === null).length;
    const gathered = !['open', 'fan'].includes(motion);
    const disclaimer = copy.trust.items.find(({ icon }) => icon === 'info')?.body;

    const cardStyle = (index) => {
        const slot = drawn.indexOf(index);
        const transform = slot !== -1 ? SLOT_PLACES[slot] : gathered ? deckPlace(index, motion === 'split') : FAN_PLACES[index];
        return { transform, '--delay': `${index * 6}ms` };
    };

    let hint = '';
    if (stage === 'drawing') {
        hint = left > 0 ? text.hint.replace('{n}', left) : text.putBackHint;
    } else if (stage === 'turning' && turned) {
        hint = turned.map((item, slot) => `${text.places[slot]}: ${nameOf(item)}`).join(', ');
    }

    return (
        <section className="desk on-plum" aria-labelledby="desk-title">
            <Starfield density={0.00012} />
            <div className="container desk-inner">
                <div className="desk-head">
                    <span className="eyebrow">
                        <Phrase text={text.eyebrow} />
                    </span>
                    <h2 id="desk-title" className="h2">
                        <Phrase text={text.title} />
                    </h2>
                    <p className="lead">
                        <Phrase text={text.intro} />
                    </p>
                </div>

                <div className="desk-side" ref={sideRef}>
                    <div className="desk-stage" ref={stageRef}>
                        <div className="desk-table" style={{ top: px(STAGE.top), width: px(TABLE.width), height: px(TABLE.height) }} data-motion={motion} aria-hidden="true">
                            <div className="desk-cloth" />
                            {SLOTS.map(({ x, y }, slot) => (
                                <div key={slot} className="desk-slot" style={{ left: px(x - CARD.width / 2), top: px(y - CARD.height / 2), width: px(CARD.width), height: px(CARD.height) }}>
                                    <span className="desk-slot-name">{text.places[slot]}</span>
                                </div>
                            ))}
                            {INDEXES.map((index) => {
                                const slot = drawn.indexOf(index);
                                const face = slot === -1 ? null : turned?.[slot];
                                const className = ['desk-card', slot !== -1 && 'is-laid', returning === index && 'is-returning', face && 'is-turned'].filter(Boolean).join(' ');
                                return (
                                    <div
                                        key={index}
                                        ref={(node) => {
                                            cardRefs.current[index] = node;
                                        }}
                                        className={className}
                                        style={cardStyle(index)}
                                    >
                                        {slot === -1 ? (
                                            <div className="desk-back" />
                                        ) : (
                                            <div className="desk-card-inner" style={{ '--turn-delay': `${slot * 160}ms` }}>
                                                <div className="desk-back desk-back-full" />
                                                {face && (
                                                    <div className="desk-front">
                                                        <img className={face.reversed ? 'is-reversed' : undefined} src={artUrl(face.card)} alt="" width="280" height="480" />
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        {stage === 'drawing' && (
                            <>
                                <button
                                    ref={fanRef}
                                    type="button"
                                    className="desk-fan-layer"
                                    style={FAN_BOX}
                                    aria-label={text.drawOne}
                                    aria-disabled={!canDraw || isFull}
                                    onPointerDown={onPointerDown}
                                    onPointerMove={onPointerMove}
                                    onPointerUp={onPointerUp}
                                    onPointerCancel={onPointerCancel}
                                    onPointerLeave={onPointerLeave}
                                    onClick={onFanClick}
                                />
                                {drawn.map(
                                    (index, slot) =>
                                        index !== null && (
                                            <button
                                                key={slot}
                                                type="button"
                                                className="desk-card-button"
                                                style={SLOT_BOXES[slot]}
                                                aria-label={`${text.putBack}: ${text.places[slot]}`}
                                                onClick={() => putBack(slot)}
                                            />
                                        ),
                                )}
                            </>
                        )}
                    </div>

                    <div className="desk-bar" ref={barRef} tabIndex={-1}>
                        <p className="desk-hint" aria-live="polite">
                            <Phrase text={hint} />
                        </p>
                        {stage === 'drawing' && (
                            <div className="desk-actions">
                                <button type="button" className="btn btn-ghost" onClick={shuffle} disabled={!canDraw}>
                                    {text.shuffle}
                                </button>
                                {isFull && (
                                    <button type="button" className="btn btn-mint" onClick={turn} disabled={!canDraw}>
                                        {text.turn}
                                    </button>
                                )}
                            </div>
                        )}
                        {stage === 'turning' && canRead && (
                            <div className="desk-actions">
                                <button type="button" className="btn btn-mint" onClick={() => goTo('reading')}>
                                    {text.read}
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                <div className="desk-panel">
                    {failed ? (
                        <div role="alert">
                            <p>
                                <Phrase text={text.failed} />
                            </p>
                            <button type="button" className="btn btn-ghost" onClick={load}>
                                {text.retry}
                            </button>
                        </div>
                    ) : !data ? (
                        <p>
                            <Phrase text={text.loading} />
                        </p>
                    ) : stage === 'choose' ? (
                        <form
                            ref={formRef}
                            tabIndex={-1}
                            className="desk-form"
                            onSubmit={(event) => {
                                event.preventDefault();
                                start();
                            }}
                        >
                            <fieldset className="desk-topics">
                                <legend className="visually-hidden">{text.topic}</legend>
                                {data.texts.topics.map((item) => (
                                    <label key={item.key} className="desk-topic">
                                        <input type="radio" name="desk-topic" value={item.key} checked={topic === item.key} onChange={() => setTopic(item.key)} />
                                        <span>{item[lang]}</span>
                                    </label>
                                ))}
                            </fieldset>
                            <label className="desk-question">
                                <span className="visually-hidden">{text.placeholder}</span>
                                <input type="text" maxLength={120} value={question} onChange={(event) => setQuestion(event.target.value)} placeholder={text.placeholder} autoComplete="off" />
                            </label>
                            <button type="submit" className="btn btn-mint">
                                {text.draw}
                            </button>
                        </form>
                    ) : stage === 'reading' && reading ? (
                        <div ref={readingRef} tabIndex={-1} className="desk-reading">
                            {question.trim() && (
                                <p className="desk-asked">
                                    {text.youAsked}: “{question.trim()}”
                                </p>
                            )}
                            {text.answerNote && (
                                <p className="desk-note">
                                    <Phrase text={text.answerNote} />
                                </p>
                            )}
                            <h3 className="desk-headline" lang="my" aria-live="polite">
                                <Phrase text={reading.headline} />
                            </h3>
                            {reading.patterns.length > 0 && (
                                <>
                                    <ul className="desk-chips">
                                        {reading.patterns.map(({ key, chip }) => (
                                            <li key={key}>{chip}</li>
                                        ))}
                                    </ul>
                                    {reading.patterns.map(({ key, line }) => (
                                        <p key={key} className="desk-line" lang="my">
                                            <Phrase text={line} />
                                        </p>
                                    ))}
                                </>
                            )}
                            <h4 className="desk-each">
                                <Phrase text={text.eachCard} />
                            </h4>
                            <ol className="desk-cards">
                                {turned.map((item, slot) => (
                                    <li key={item.card.id}>
                                        <img className={item.reversed ? 'is-reversed' : undefined} src={artUrl(item.card)} alt="" width="280" height="480" />
                                        <div>
                                            <span className="desk-place">{text.places[slot]}</span>
                                            <strong>{nameOf(item)}</strong>
                                            {lang === 'en' && <span className="desk-keywords">{item.card.keywords.join(' · ')}</span>}
                                            <p className="desk-line" lang="my">
                                                <Phrase text={reading.cards[slot]} />
                                            </p>
                                        </div>
                                    </li>
                                ))}
                            </ol>
                            <p className="desk-note">
                                <Phrase text={disclaimer} />
                            </p>
                            <div className="desk-actions">
                                <button type="button" className="btn btn-mint" onClick={again}>
                                    {text.again}
                                </button>
                                <AppStoreButton variant="ghost" compact />
                            </div>
                            <p className="desk-note">
                                <Phrase text={text.more} />
                            </p>
                        </div>
                    ) : null}
                </div>
            </div>
        </section>
    );
}
