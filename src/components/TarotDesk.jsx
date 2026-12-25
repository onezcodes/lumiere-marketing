import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from '../i18n';
import LanguageToggle from './LanguageToggle';
import Phrase from './Phrase';
import DeskCloseUp from './desk/DeskCloseUp';
import DeskCloth from './desk/DeskCloth';
import DeskDownload from './desk/DeskDownload';
import DeskLamp from './desk/DeskLamp';
import DeskLumi from './desk/DeskLumi';
import DeskRoom from './desk/DeskRoom';
import DeskSettings from './desk/DeskSettings';
import { askAi, HAS_AI, prepareAi } from './desk/deskAi';
import { hasReadToday, markReadToday } from './desk/deskDaily';
import { CARD, DECK_COUNT, LAYOUTS, SPREADS, STAGE_WIDTH } from './desk/deskLayout';
import { dealDeck, pickRandom, readDesk, shuffled } from './desk/deskReading';
import { fadeOut, listenForTaps, play, savedSound, setSound, stopAll } from './desk/deskSound';
import { DEFAULT_STYLE, lookOf, numeral, roomLight, saveStyle, savedStyle, styleVars } from './desk/deskStyle';
import '../styles/desk.css';

// `/tarot/*` is cached for a week: raise this after a new export of desk.json.
const DESK_TEXTS_VERSION = 1;
const INDEXES = Array.from({ length: DECK_COUNT }, (_, index) => index);
const EMPTY = []; // no places until the draw starts
const SIDES = ['left', 'right'];

// Milliseconds. `open` is 700 a card, each 6 after the last (desk.css has the same numbers).
const TIMES = { open: 1170, gather: 650, riffle: 240, turn: 200, turned: (count) => count * 160 + 550, speak: [1500, 1500, 600] };
const REDUCED_TIMES = { open: 200, gather: 200, riffle: 0, turn: 0, turned: () => 200, speak: [400, 400, 400] };
const DOZES_AFTER = 9000;
// Seconds into the speaking: the gold line is drawn, then the cards take this long to reach their ring.
const LINK = 1.6;
const TO_RING = 0.8;

// `--u` is one design point: a 360th of the stage's width (desk.css).
const px = (points) => `calc(var(--u) * ${points.toFixed(3)})`;
const artUrl = (card) => `/tarot/${card.image}.webp`;
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));
const getJson = (url) => fetch(url).then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))));

/** Every card is drawn at full size and hung from the middle of its top edge. */
function place(x, y, degrees, scale) {
    return `translate(${px(x - CARD.width / 2)}, ${px(y)}) rotate(${degrees.toFixed(3)}deg) scale(${scale.toFixed(4)})`;
}

const boxStyle = ({ x, y, width, height }) => ({ left: px(x), top: px(y), width: px(width), height: px(height) });

/** Where everything goes on each desk with each number of cards, as CSS. */
function cssPlaces(layout) {
    return {
        fan: INDEXES.map((index) => {
            const { x, y } = layout.fanTop(index);
            return place(x, y, -layout.fanAngle(index), layout.fanScale);
        }),
        slots: layout.slots.map(({ x, y }) => place(x, y - layout.slot.height / 2, 0, layout.slotScale)),
        marks: layout.slots.map(({ x, y }) => boxStyle({ ...layout.slot, x: x - layout.slot.width / 2, y: y - layout.slot.height / 2 })),
        fanBox: boxStyle(layout.fanBox),
        slotBoxes: layout.slotBoxes.map(boxStyle),
        table: { top: px(layout.top), width: px(STAGE_WIDTH), height: px(layout.height), '--zoom': layout.zoom, '--eye': layout.eye.toFixed(3), '--lift': (16 / layout.fanScale).toFixed(3) },
    };
}
const PLACES = Object.fromEntries(Object.entries(LAYOUTS).map(([shape, spreads]) => [shape, Object.fromEntries(Object.entries(spreads).map(([count, layout]) => [count, cssPlaces(layout)]))]));

/** The squared deck, drawn as three layers of cards. It rests at full size and riffles at the fan's. */
function deckPlace({ deck, fanCard, fanScale }, index, motion) {
    if (motion === 'deck') {
        const under = 2 * (2 - Math.floor((index * 3) / DECK_COUNT));
        return place(deck.x + under, deck.y - CARD.height / 2 + under, 0, 1);
    }
    const side = motion === 'split' ? (index % 2 ? 1 : -1) : 0;
    return place(deck.x + side * 26, deck.y - fanCard.height / 2, side * 8, fanScale);
}

// Gold specks rising in the lamp light, placed as the app's `TableDust` does.
const DUST = Array.from({ length: 14 }, (_, index) => {
    const size = 2 + (index % 3) * 1.2;
    return {
        left: `${10 + ((index * 53) % 300) / 3.6}%`,
        top: `${92 - (index % 5) * 6}%`,
        width: size,
        height: size,
        animationDuration: `${4 + (index % 4)}s`,
        animationDelay: `${(index * -0.37).toFixed(2)}s`,
    };
});

/**
 * The Tarot Desk page (/tarot-desk/): the app's reading room in the browser. A 78-card fan on the
 * table, one to seven cards (Desk settings) drawn, turned and read. The reading is the AI's
 * (`deskAi`) when it is on and answers, else the app's prepared one (`readDesk`). `deskDaily` can limit each visitor to one a day; it is off for now.
 */
export default function TarotDesk() {
    const { copy, lang } = useLanguage();
    const [data, setData] = useState(null);
    const [failed, setFailed] = useState(false);
    const [stage, setStage] = useState('choose'); // choose → drawing → turning → speaking → reading
    const [motion, setMotion] = useState('deck'); // deck, open, fan, gather, split, join
    const [topic, setTopic] = useState('general');
    const [question, setQuestion] = useState('');
    const [drawn, setDrawn] = useState(EMPTY); // the fan index lying in each place
    const [returning, setReturning] = useState(null);
    const [turned, setTurned] = useState(null); // the drawn cards, only once they are turned
    const [waiting, setWaiting] = useState(false);
    const [canRead, setCanRead] = useState(false);
    const [ai, setAi] = useState(null); // null: not asked; else { state: writing | done | used | failed, reading }
    const [readToday, setReadToday] = useState(false); // the prerendered page can't know
    const [status, setStatus] = useState(0);
    const [dozing, setDozing] = useState(false);
    const [style, setStyle] = useState(DEFAULT_STYLE); // Desk settings
    const count = style.cards;
    const text = count === 1 ? { ...copy.tarot, ...copy.tarot.one } : copy.tarot;
    const placeNames = SPREADS[count].map((key) => copy.tarot.places[key]);
    const [soundOn, setSoundOn] = useState(true);
    const [closeUp, setCloseUp] = useState(null); // the turned card held up to look at
    const [showsSettings, setShowsSettings] = useState(false);
    const [now, setNow] = useState(() => new Date(0)); // only Auto room light reads it
    const [switched, setSwitched] = useState({}); // each lamp's last tap: { on, night }

    const drawnRef = useRef(EMPTY);
    const orderRef = useRef([]); // what each fan index is. Never rendered before the turn.
    const cardRefs = useRef([]);
    const liftedRef = useRef(null);
    const pressedRef = useRef(false);
    const runRef = useRef(0);
    const stageRef = useRef(null);
    const lumiRef = useRef(null);
    const dozeRef = useRef(0);
    const formRef = useRef(null);
    const fanRef = useRef(null);
    const barRef = useRef(null);
    const readingRef = useRef(null);
    const focusNext = useRef(false);
    const botCheckRef = useRef(null);
    const askingRef = useRef(null); // ends the AI's reading being waited for

    const load = useCallback(() => {
        setFailed(false);
        Promise.all([getJson('/tarot/deck.json'), getJson(`/tarot/desk.json?v=${DESK_TEXTS_VERSION}`)])
            .then(([deck, texts]) => setData({ deck, texts }))
            .catch(() => setFailed(true));
    }, []);

    useEffect(load, [load]);

    // A page left open overnight, or a reading in another tab: check again on return.
    useEffect(() => {
        const check = () => setReadToday(hasReadToday());
        check();
        document.addEventListener('visibilitychange', check);

        return () => document.removeEventListener('visibilitychange', check);
    }, []);

    useEffect(() => setStyle(savedStyle()), []);

    useEffect(() => {
        setSoundOn(savedSound());
        const stopListening = listenForTaps();

        return () => {
            stopListening();
            stopAll();
        };
    }, []);

    // Auto room light follows the clock while the desk is open.
    useEffect(() => {
        if (style.room !== 'auto') {
            return undefined;
        }
        setNow(new Date());
        const timer = window.setInterval(() => setNow(new Date()), 60000);

        return () => window.clearInterval(timer);
    }, [style.room]);

    // Leaving the page ends any sequence still waiting on a timer.
    useEffect(
        () => () => {
            runRef.current += 1;
            askingRef.current?.abort();
        },
        [],
    );

    // The control just pressed is gone in the next stage, so hand focus on to what replaced it.
    useEffect(() => {
        if (!focusNext.current) {
            return;
        }
        focusNext.current = false;
        const target = { choose: formRef, drawing: fanRef, turning: barRef, speaking: barRef, reading: readingRef }[stage].current;
        target?.focus({ preventScroll: true });
        window.scrollTo({ top: 0, behavior: reducedMotion() ? 'instant' : 'smooth' });
    }, [stage]);

    /** Lumi nods off when nobody has touched the table for a while. */
    const stir = useCallback(() => {
        window.clearTimeout(dozeRef.current);
        setDozing(false);
        dozeRef.current = window.setTimeout(() => setDozing(true), DOZES_AFTER);
    }, []);

    useEffect(() => {
        if (stage === 'drawing') {
            stir();
        }
        return () => window.clearTimeout(dozeRef.current);
    }, [stage, stir]);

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
            play('tick');
            cardRefs.current[index].dataset.lifted = '';
        }
        liftedRef.current = index;
        // Lumi leans toward the card under the pointer.
        lumiRef.current?.style.setProperty('--lean', index === null ? 0 : ((index / (DECK_COUNT - 1)) * 2 - 1).toFixed(2));
        stir();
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

    const openFan = () => {
        play('swish');
        setMotion('open');
    };

    const start = () => {
        if (hasReadToday()) {
            setReadToday(true);
            return;
        }
        orderRef.current = dealDeck(data.deck);
        updateDrawn(Array(count).fill(null));
        goTo('drawing');
        const times = reducedMotion() ? REDUCED_TIMES : TIMES;
        sequence([
            [() => {}, reducedMotion() ? 0 : 450],
            [openFan, times.open],
            [() => setMotion('fan'), 0],
        ]);
    };

    const layout = LAYOUTS[style.shape][count];
    const places = PLACES[style.shape][count];
    const look = lookOf(style.look);
    const vars = useMemo(() => styleVars(lookOf(style.look)), [style.look]);
    const light = roomLight(style.room, now);
    // Lamps are on at night and off by day until tapped; a tap holds until night turns to day or back.
    const isNight = light.day < 0.5;
    const lamps = Object.fromEntries(SIDES.map((side) => [side, switched[side]?.night === isNight ? switched[side].on : isNight]));
    const glow = Object.fromEntries(SIDES.map((side) => [side, lamps[side] ? 0.55 + 0.45 * (1 - light.day) : 0]));

    // While the cards speak they leave their places and circle the light. Written straight to the cards, frame by frame.
    useEffect(() => {
        if (stage !== 'speaking' || reducedMotion()) {
            return undefined;
        }
        const cards = drawnRef.current.map((index) => cardRefs.current[index]);
        const began = performance.now();
        let frame = 0;
        const step = (now) => {
            frame = requestAnimationFrame(step);
            const time = (now - began) / 1000;
            if (time < LINK) {
                return;
            }
            const orbit = 1 - (1 - Math.min((time - LINK) / TO_RING, 1)) ** 3;
            const turnedBy = Math.max(0, time - LINK - 0.7) * 40;
            const scale = layout.slotScale * (1 - 0.26 * orbit);
            cards.forEach((card, slot) => {
                const angle = ((-90 + (slot * 360) / cards.length + turnedBy) * Math.PI) / 180;
                const from = layout.slots[slot];
                const x = from.x + (layout.center.x + layout.ring * Math.cos(angle) - from.x) * orbit;
                const y = from.y + (layout.center.y + layout.ring * Math.sin(angle) - from.y) * orbit;
                card.style.transform = place(x, y - (CARD.height * scale) / 2, 0, scale);
            });
        };
        frame = requestAnimationFrame(step);

        return () => cancelAnimationFrame(frame);
    }, [stage, layout]);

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
        play('slide');
        // Set down as the flight ends, unless it was put straight back.
        window.setTimeout(() => drawnRef.current[slot] === index && play('tap'), reducedMotion() ? 180 : 360);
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
        stir();
        play('slide', 0.55);
        setReturning(drawnRef.current[slot]);
        updateDrawn(drawnRef.current.map((item, at) => (at === slot ? null : item)));
        fanRef.current?.focus({ preventScroll: true });
    };

    const shuffle = () => {
        lift(null);
        stir();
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
        sequence([[() => setMotion('gather'), times.gather], ...(times.riffle ? [[() => play('riffle'), 0], ...riffle, ...riffle] : []), [openFan, times.open], [() => setMotion('fan'), 0]]);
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
            [
                () => {
                    // The day's reading is used once the cards show, not before.
                    setTurned(cards);
                    markReadToday();
                    setReadToday(hasReadToday());
                    // Each card snaps down past the middle of its turn.
                    const run = runRef.current;
                    cards.forEach((_, slot) => window.setTimeout(() => run === runRef.current && play('flip'), reducedMotion() ? slot * 60 : 330 + slot * 160));
                },
                times.turned(cards.length),
            ],
            [() => setCanRead(true), 0],
        ]);
    };

    const openReading = () => {
        fadeOut('shimmer');
        play('chime');
        goTo('reading');
    };

    /** Lifts the turned card in `slot` up to look at, or lays it back (null). */
    const lookCloser = (slot) => {
        play('slide', 0.45);
        setCloseUp(slot);
    };

    /** Asks once a reading; when the day's are used it isn't asked again until the page reloads. */
    const askForAi = () => {
        if (!HAS_AI || ai?.state === 'used') {
            return;
        }
        const asking = new AbortController();
        askingRef.current = asking;
        setAi({ state: 'writing' });
        askAi({ topic, lang, question, drawn: turned, places: SPREADS[count], box: botCheckRef.current, signal: asking.signal }).then((answer) => {
            if (askingRef.current === asking) {
                askingRef.current = null;
                setAi(answer);
            }
        });
    };

    const stopWaiting = () => {
        askingRef.current?.abort();
        askingRef.current = null;
        setAi(null);
        readingRef.current?.focus({ preventScroll: true });
    };

    const read = () => {
        askForAi();
        play('shimmer');
        goTo('speaking');
        const { speak } = reducedMotion() ? REDUCED_TIMES : TIMES;
        sequence([...speak.map((ms, index) => [() => setStatus(index), ms]), [openReading, 0]]);
    };

    const again = () => {
        setCloseUp(null);
        runRef.current += 1;
        askingRef.current?.abort();
        askingRef.current = null;
        setAi((last) => (last?.state === 'used' ? last : null));
        setTurned(null);
        setCanRead(false);
        setReturning(null);
        updateDrawn(EMPTY);
        setMotion('deck');
        goTo('choose');
    };

    const indexAt = (event) => {
        const box = stageRef.current.getBoundingClientRect();
        const scale = box.width / STAGE_WIDTH;
        const point = layout.unleaned({ x: (event.clientX - box.left) / scale, y: (event.clientY - box.top) / scale - layout.top });
        return { onFan: layout.isOnFan(point), index: layout.fanIndexAt(point, new Set(drawnRef.current)) };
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

    const prepared = useMemo(() => (turned && data ? readDesk(topic, turned, data.texts) : null), [turned, topic, data]);
    const written = ai?.state === 'done' ? ai.reading : null;
    // The prepared reading is in Burmese only; the AI's is in the language it was asked in.
    const reading = written ? { ...written, patterns: [] } : prepared && { ...prepared, lang: 'my' };
    const isWriting = ai?.state === 'writing';
    const more = HAS_AI ? text.moreWithAi : text.more;
    const nameOf = ({ card, reversed }) => (reversed ? `${card.name} · ${text.reversed}` : card.name);
    const left = drawn.filter((index) => index === null).length;
    const gathered = !['open', 'fan'].includes(motion);
    const disclaimer = copy.trust.items.find(({ icon }) => icon === 'info')?.body;

    const cardStyle = (index) => {
        const slot = drawn.indexOf(index);
        const transform = slot !== -1 ? places.slots[slot] : gathered ? deckPlace(layout, index, motion) : places.fan[index];
        // The resting deck's three layers: the top two riffle apart as it lands.
        return { transform, '--delay': `${index * 6}ms`, '--side': [0, -1, 1][Math.floor((index * 3) / DECK_COUNT)] };
    };

    const download = (
        <div className="desk-download">
            <p className="desk-download-title">
                <Phrase text={text.usedTitle} />
            </p>
            <p>
                <Phrase text={text.usedBody} />
            </p>
            <DeskDownload />
            <p className="desk-note">
                <Phrase text={more} />
            </p>
        </div>
    );

    const pose = ['gather', 'split', 'join'].includes(motion) || stage === 'speaking' ? 'calm' : { choose: 'wave', turning: 'gasp', drawing: dozing ? 'asleep' : 'holding' }[stage];
    const topicName = data?.texts.topics.find(({ key }) => key === topic)?.[lang];

    let hint = '';
    if (stage === 'drawing') {
        hint = left > 0 ? text.hint.replace('{n}', numeral(left, lang)) : text.putBackHint;
    } else if (stage === 'turning' && turned) {
        hint = turned.map((item, slot) => `${placeNames[slot]}: ${nameOf(item)}`).join(', ');
    } else if (stage === 'speaking') {
        hint = text.status[status];
    }

    return (
        <div className="desk on-plum" data-stage={stage} style={vars}>
            <DeskRoom look={look} light={light} lamps={(glow.left + glow.right) / 2} />
            <header className="desk-header">
                <a className="desk-home" href={copy.meta.path} aria-label={text.home}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="m15 5-7 7 7 7" />
                    </svg>
                </a>
                <div className="desk-heading">
                    <span className="desk-brand">LUMIERE · TAROT</span>
                    <span className="desk-subtitle">{[...(count > 3 ? [text.cardCount.replace('{n}', numeral(count, lang))] : placeNames), topicName].filter(Boolean).join(' · ')}</span>
                </div>
                <LanguageToggle />
                <button
                    type="button"
                    className="desk-home desk-sound"
                    aria-label={text.sound}
                    aria-pressed={soundOn}
                    onClick={() => {
                        setSound(!soundOn);
                        setSoundOn(!soundOn);
                    }}
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5Z" />
                        <path d={soundOn ? 'M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11' : 'm16 9.5 5 5M21 9.5l-5 5'} />
                    </svg>
                </button>
                {stage === 'choose' && (
                    <button type="button" className="desk-home desk-settings-button" aria-label={text.settings.title} aria-haspopup="dialog" onClick={() => setShowsSettings(true)}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                            <path d="M3 6h9M18 6h3M3 12h2M11 12h10M3 18h11M20 18h1" />
                            <circle cx="15" cy="6" r="2.4" />
                            <circle cx="8" cy="12" r="2.4" />
                            <circle cx="17" cy="18" r="2.4" />
                        </svg>
                    </button>
                )}
            </header>

            <main className="desk-main">
                <h1 className="visually-hidden">{text.title}</h1>
                <p className="visually-hidden">{text.intro}</p>

                {stage !== 'reading' && (
                    <div className="desk-stage" style={{ '--shape': (STAGE_WIDTH / layout.stageHeight).toFixed(4) }}>
                        <div className="desk-scene" ref={stageRef}>
                            <div className="desk-logo" aria-hidden="true" />
                            {SIDES.map((side) => (
                                <DeskLamp
                                    key={side}
                                    side={side}
                                    on={lamps[side]}
                                    glow={glow[side]}
                                    look={look}
                                    label={text.lamps[side]}
                                    onToggle={() => {
                                        play('switch');
                                        setSwitched({ ...switched, [side]: { on: !lamps[side], night: isNight } });
                                    }}
                                />
                            ))}
                            <DeskLumi pose={pose} shuffling={['gather', 'split', 'join'].includes(motion)} nodeRef={lumiRef} />
                            <div className="desk-table" style={places.table} data-motion={motion} aria-hidden="true">
                                <DeskCloth shape={style.shape} look={look} height={layout.height} glow={glow} day={light.day} />
                                {stage === 'drawing' &&
                                    places.marks.map((mark, slot) => (
                                        <div key={slot} className="desk-slot" style={mark}>
                                            <span className="desk-slot-name">{placeNames[slot]}</span>
                                        </div>
                                    ))}
                                {stage === 'speaking' && (
                                    <>
                                        <svg className="desk-link" viewBox={`0 0 ${STAGE_WIDTH} ${layout.height}`}>
                                            <path pathLength="1" d={`M${layout.slots.map(({ x, y }) => `${x} ${y}`).join('L')}`} />
                                        </svg>
                                        <span className="desk-light" style={{ left: px(layout.center.x - 48), top: px(layout.center.y - 48) }} />
                                    </>
                                )}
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
                                                <div className="desk-card-inner" style={{ '--turn-delay': `${slot * 160}ms`, '--glow-delay': `${slot * 200}ms` }}>
                                                    <div className="desk-back" />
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
                            {stage === 'choose' && (
                                <div className="desk-dust" aria-hidden="true">
                                    {DUST.map((style, index) => (
                                        <span key={index} style={style} />
                                    ))}
                                </div>
                            )}

                            {stage === 'turning' &&
                                canRead &&
                                turned?.map((item, slot) => (
                                    <button
                                        key={slot}
                                        type="button"
                                        className="desk-card-button"
                                        style={places.slotBoxes[slot]}
                                        aria-label={`${text.lookCloser}: ${placeNames[slot]}, ${nameOf(item)}`}
                                        onClick={() => lookCloser(slot)}
                                    />
                                ))}

                            {stage === 'drawing' && (
                                <>
                                    <button
                                        ref={fanRef}
                                        type="button"
                                        className="desk-fan-layer"
                                        style={places.fanBox}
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
                                                    style={places.slotBoxes[slot]}
                                                    aria-label={`${text.putBack}: ${placeNames[slot]}`}
                                                    onClick={() => putBack(slot)}
                                                />
                                            ),
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                )}

                {['drawing', 'turning', 'speaking'].includes(stage) && (
                    <div className="desk-bar" ref={barRef} tabIndex={-1}>
                        {/* Five or seven names are too long to show; the close-up and the reading name each card. */}
                        <p className={stage === 'turning' && count > 3 ? 'visually-hidden' : 'desk-hint'} aria-live="polite">
                            <Phrase text={hint} />
                        </p>
                        {stage === 'drawing' && (
                            <div className="desk-actions">
                                <button type="button" className="btn btn-ghost" onClick={shuffle} disabled={!canDraw}>
                                    {text.shuffle}
                                </button>
                                {isFull && (
                                    <button type="button" className="btn btn-spring" onClick={turn} disabled={!canDraw}>
                                        {text.turn}
                                    </button>
                                )}
                            </div>
                        )}
                        {stage === 'turning' && canRead && (
                            <p className="desk-note">
                                <Phrase text={text.closerHint} />
                            </p>
                        )}
                        {stage === 'turning' && canRead && (
                            <div className="desk-actions">
                                <button type="button" className="btn btn-spring" onClick={read}>
                                    {text.read}
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {/* Cloudflare's bot check; empty unless it needs a tap. */}
                {HAS_AI && <div ref={botCheckRef} className="desk-check" />}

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
                    ) : stage === 'choose' && readToday ? (
                        <div ref={formRef} tabIndex={-1}>
                            {download}
                        </div>
                    ) : stage === 'choose' ? (
                        <form
                            ref={formRef}
                            tabIndex={-1}
                            className="desk-form"
                            onSubmit={(event) => {
                                event.preventDefault();
                                if (HAS_AI) {
                                    prepareAi().catch(() => {}); // asked again, and answered for, by askAi
                                }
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
                            {HAS_AI && ai?.state !== 'used' && (
                                <p className="desk-daily">
                                    <Phrase text={text.aiNotice} />
                                </p>
                            )}
                            <p className="desk-daily">
                                <Phrase text={text.daily} />
                            </p>
                            <button type="submit" className="btn btn-spring">
                                {text.draw.replace('{n}', numeral(count, lang))}
                            </button>
                        </form>
                    ) : stage === 'reading' && reading ? (
                        <div ref={readingRef} tabIndex={-1} className="desk-reading">
                            <div className="desk-row" aria-hidden="true">
                                {turned.map((item, slot) => (
                                    <img
                                        key={item.card.id}
                                        className={item.reversed ? 'is-reversed' : undefined}
                                        src={artUrl(item.card)}
                                        alt=""
                                        width="280"
                                        height="480"
                                        style={{ animationDelay: `${250 + slot * 70}ms` }}
                                    />
                                ))}
                            </div>
                            {question.trim() && (
                                <p className="desk-asked">
                                    {text.youAsked}: “{question.trim()}”
                                </p>
                            )}
                            {/* Always here, so a screen reader hears it change. */}
                            <div role="status">
                                {isWriting && (
                                    <p className="desk-writing">
                                        <Phrase text={text.aiWriting} />
                                    </p>
                                )}
                                {['used', 'failed'].includes(ai?.state) && (
                                    <p className="desk-note">
                                        <Phrase text={ai.state === 'used' ? text.aiUsed : text.aiFailed} />
                                    </p>
                                )}
                                {written && (
                                    <p className="desk-note">
                                        <Phrase text={text.aiBy} />
                                    </p>
                                )}
                            </div>
                            {isWriting && (
                                <div className="desk-actions">
                                    <button type="button" className="btn btn-ghost" onClick={stopWaiting}>
                                        {text.aiSkip}
                                    </button>
                                </div>
                            )}
                            {!isWriting && (
                                <>
                                    {!written && text.answerNote && (
                                        <p className="desk-note">
                                            <Phrase text={text.answerNote} />
                                        </p>
                                    )}
                                    <h3 className="desk-headline" lang={reading.lang} aria-live="polite">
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
                                                    <span className="desk-place">{placeNames[slot]}</span>
                                                    <strong>{nameOf(item)}</strong>
                                                    {lang === 'en' && <span className="desk-keywords">{item.card.keywords.join(' · ')}</span>}
                                                    <p className="desk-line" lang={reading.lang}>
                                                        <Phrase text={reading.cards[slot]} />
                                                    </p>
                                                </div>
                                            </li>
                                        ))}
                                    </ol>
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
                                    <p className="desk-note">
                                        <Phrase text={disclaimer} />
                                    </p>
                                    {readToday ? (
                                        download
                                    ) : (
                                        <>
                                            <div className="desk-actions">
                                                <button type="button" className="btn btn-spring" onClick={again}>
                                                    {text.again}
                                                </button>
                                            </div>
                                            <div className="desk-download">
                                                <p className="desk-note">
                                                    <Phrase text={more} />
                                                </p>
                                                <DeskDownload />
                                            </div>
                                        </>
                                    )}
                                </>
                            )}
                        </div>
                    ) : null}
                </div>
            </main>

            {stage === 'reading' && <div className="desk-flash" aria-hidden="true" />}

            {closeUp !== null && turned && (
                <DeskCloseUp
                    place={placeNames[closeUp]}
                    name={nameOf(turned[closeUp])}
                    image={artUrl(turned[closeUp].card)}
                    reversed={turned[closeUp].reversed}
                    hint={text.closeUpHint}
                    onClose={() => lookCloser(null)}
                />
            )}

            {showsSettings && (
                <DeskSettings
                    style={style}
                    onSave={(next) => {
                        setStyle(next);
                        saveStyle(next);
                    }}
                    onClose={() => setShowsSettings(false)}
                />
            )}
        </div>
    );
}
