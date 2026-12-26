import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from '../i18n';
import LanguageToggle from './LanguageToggle';
import Phrase from './Phrase';
import Sticker from './Sticker';
import DeskCloseUp from './desk/DeskCloseUp';
import DeskDownload from './desk/DeskDownload';
import DeskLamp from './desk/DeskLamp';
import DeskLumi from './desk/DeskLumi';
import DeskReadingPanel from './desk/DeskReadingPanel';
import DeskRoom from './desk/DeskRoom';
import DeskSettings from './desk/DeskSettings';
import DeskTable from './desk/DeskTable';
import { askAi, HAS_AI, prepareAi } from './desk/deskAi';
import { hasReadToday, markReadToday } from './desk/deskDaily';
import { DECK_COUNT, LAYOUTS, seatsOf, SPREADS } from './desk/deskLayout';
import { dealDeck, pickRandom, readDesk, shuffled } from './desk/deskReading';
import { fadeOut, listenForTaps, play, savedSound, setSound, stopAll } from './desk/deskSound';
import { DEFAULT_STYLE, lookOf, numeral, roomLight, saveStyle, savedStyle, styleVars } from './desk/deskStyle';
import '../styles/desk.css';

// `/tarot/*` is cached for a week: raise this after a new export of desk.json.
const DESK_TEXTS_VERSION = 1;
const INDEXES = Array.from({ length: DECK_COUNT }, (_, index) => index);
const EMPTY = []; // no places until the draw starts
const SIDES = ['left', 'right'];

const TOPIC_STICKERS = { general: 'crystal-ball', love: 'hearts', career: 'briefcase', money: 'coins' };
const LAPTOP = '(min-width: 900px)'; // desk.css changes there too

// Milliseconds. Each move takes its CSS time (desk.css) plus the last card's delay (`delayOf`).
const TIMES = { open: 1180, gather: 600, split: 300, weave: 740, cut: 280, join: 290, fly: 700, home: 950, turn: 200, turned: (count) => count * 160 + 550, speak: [1500, 1500, 600] };
const REDUCED_TIMES = { open: 200, turn: 0, turned: () => 200, speak: [400, 400, 400] };
const DOZES_AFTER = 9000;
// Seconds into the speaking: the gold line is drawn, then the cards take this long to reach their ring.
const LINK = 1.6;
const TO_RING = 0.8;

// `--u` is one design point (desk.css, deskLayout.js).
const px = (points) => `calc(var(--u) * ${points.toFixed(2)})`;
const artUrl = (card) => `/tarot/${card.image}.webp`;
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));
const getJson = (url) => fetch(url).then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))));

const MIXING = ['gather', 'split', 'weave', 'cut', 'join'];
const HALF = DECK_COUNT / 2;

const pose = ({ x, y, degrees = 0, scale }) => `translate(${px(x)}, ${px(y)}) rotate(${degrees.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
const boxStyle = ({ x, y, width, height }) => ({ left: px(x), top: px(y), width: px(width), height: px(height) });
const slotBox = ({ x, y, width, height }) => boxStyle({ x: x - width / 2, y: y - height / 2, width, height });

/** Where a card of the squared deck is as it is shuffled: parted in two, or with its top half cut. */
function deckPose(layout, index, motion) {
    const side = index < HALF ? -1 : 1;
    if (motion === 'split') {
        return layout.inDeck(index, { x: side * layout.split, degrees: side * 9 });
    }
    if (motion === 'cut' && side === 1) {
        return layout.inDeck(index, { x: layout.split, y: layout.split * -0.2, degrees: 7 });
    }
    return layout.inDeck(index);
}

/** Milliseconds a card waits: the fan opens from the left, and the halves riffle in one card from each at a time. */
function delayOf(index, motion) {
    return { open: index * 7, gather: Math.abs(index - HALF) * 3, weave: (index % HALF) * 13 + (index < HALF ? 0 : 6) }[motion] ?? 0;
}

const soft = (t) => t * t * (3 - 2 * t);
const mix = (from, to, t) => ({
    x: from.x + (to.x - from.x) * t,
    y: from.y + (to.y - from.y) * t,
    degrees: (from.degrees ?? 0) + ((to.degrees ?? 0) - (from.degrees ?? 0)) * t,
    scale: from.scale + (to.scale - from.scale) * t,
});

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

// The stars thrown out as a card lands.
const SPARKS = Array.from({ length: 9 }, (_, index) => ({ '--turn': `${index * 40}deg`, '--spark': ['#ffd45e', '#9ee493', '#b9acf5', '#ff9470'][index % 4] }));

/**
 * The Tarot Desk page (/tarot-desk/): the app's reading room in the browser. A 78-card fan on the
 * table, one to seven cards (Desk settings) drawn, turned and read. The reading is the AI's
 * (`deskAi`) when it is on and answers, else the app's prepared one (`readDesk`). `deskDaily` gives each visitor one a day.
 */
export default function TarotDesk() {
    const { copy, lang } = useLanguage();
    const [data, setData] = useState(null);
    const [failed, setFailed] = useState(false);
    const [stage, setStage] = useState('choose'); // choose → drawing → turning → speaking → reading
    const [motion, setMotion] = useState('deck'); // deck, open, fan, then a shuffle's gather, split, weave, cut, join
    const [isLaptop, setIsLaptop] = useState(false); // the prerendered page can't know
    const [landing, setLanding] = useState(null); // the place a card is flying to: { slot, id }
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
        const wide = window.matchMedia(LAPTOP);
        const check = () => setIsLaptop(wide.matches);
        check();
        wide.addEventListener('change', check);

        return () => wide.removeEventListener('change', check);
    }, []);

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
        setLanding(null);
        updateDrawn(Array(count).fill(null));
        goTo('drawing');
        const times = reducedMotion() ? REDUCED_TIMES : TIMES;
        sequence([
            [() => {}, reducedMotion() ? 0 : 450],
            [openFan, times.open],
            [() => setMotion('fan'), 0],
        ]);
    };

    const layout = LAYOUTS[isLaptop ? 'laptop' : 'phone'][style.shape][count];
    const slots = turned ? layout.shown : layout.draw;
    const seats = useMemo(() => seatsOf(new Set(drawn.filter((index) => index !== null))), [drawn]);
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
            cards.forEach((card, slot) => {
                const angle = ((-90 + (slot * 360) / cards.length + turnedBy) * Math.PI) / 180;
                const { y, radius, scale } = layout.ring;
                card.style.transform = pose(mix(layout.shown[slot], { x: radius * Math.cos(angle), y: y + radius * Math.sin(angle), scale }, orbit));
            });
        };
        frame = requestAnimationFrame(step);

        return () => cancelAnimationFrame(frame);
    }, [stage, layout]);

    const canDraw = stage === 'drawing' && motion === 'fan' && !waiting && returning === null;

    const hop = () =>
        lumiRef.current
            ?.querySelector('img')
            .animate([{ transform: 'none' }, { transform: 'scale(1.1, 0.88)' }, { transform: 'translateY(-8%)' }, { transform: 'none' }], { duration: 520, easing: 'ease-out' });

    /** The card rises from the fan, grows toward the visitor and lands in its place. */
    const flyTo = (index, slot) => {
        if (reducedMotion()) {
            return;
        }
        const from = layout.fanned(seats[index], { lifted: liftedRef.current === index ? layout.lift : 0 });
        const to = layout.draw[slot];
        const near = mix(from, to, 0.72);
        cardRefs.current[index].animate([{ transform: pose(from) }, { transform: pose({ ...near, y: near.y - to.height * 0.16, scale: to.scale * 1.18 }), offset: 0.6 }, { transform: pose(to) }], {
            duration: TIMES.fly,
            easing: 'cubic-bezier(0.3, 0.8, 0.4, 1)',
        });
        setLanding({ slot, id: index });
        hop();
    };

    /** The card flies up under its own place in the fan, the others lean away, and it slides in. */
    const flyHome = (index, slot) => {
        const from = layout.draw[slot];
        const seat = seatsOf(new Set(drawnRef.current.filter((item) => item !== null)))[index];
        const end = layout.fanned(seat);
        const under = layout.fanned(seat, { lifted: layout.home });
        const steps = Array.from({ length: 21 }, (_, step) => {
            const t = soft(step / 20);
            const at = mix(from, under, t);
            return { offset: (0.6 * step) / 20, zIndex: 3, transform: pose({ ...at, y: at.y - Math.sin(Math.PI * t) * from.height * 0.12 }) };
        });
        cardRefs.current[index].animate([...steps, { offset: 0.61, zIndex: 0, transform: pose(under) }, { offset: 1, zIndex: 0, transform: pose(end) }], { duration: TIMES.home });
        hop();
    };

    const draw = (index) => {
        const slot = drawnRef.current.indexOf(null);
        if (!canDraw || slot === -1 || index === null) {
            return;
        }
        flyTo(index, slot);
        lift(null);
        setReturning(null);
        const next = drawnRef.current.map((item, at) => (at === slot ? index : item));
        updateDrawn(next);
        play('slide');
        // Set down as the flight ends, unless it was put straight back.
        window.setTimeout(() => drawnRef.current[slot] === index && play('tap'), reducedMotion() ? 180 : 560);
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
        const index = drawnRef.current[slot];
        updateDrawn(drawnRef.current.map((item, at) => (at === slot ? null : item)));
        setLanding(null);
        if (!reducedMotion()) {
            flyHome(index, slot);
            sequence([
                [() => setReturning(index), TIMES.home],
                [() => setReturning(null), 0],
            ]);
        }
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
        setLanding(null);
        if (reducedMotion()) {
            sequence([
                [openFan, REDUCED_TIMES.open],
                [() => setMotion('fan'), 0],
            ]);
            return;
        }
        // Two riffles and a cut, then the fan opens again.
        const riffle = [
            [
                () => {
                    play('riffle');
                    setMotion('split');
                },
                TIMES.split,
            ],
            [() => setMotion('weave'), TIMES.weave],
        ];
        hop();
        sequence([
            [() => setMotion('gather'), TIMES.gather],
            ...riffle,
            ...riffle,
            [() => setMotion('cut'), TIMES.cut],
            [() => setMotion('join'), TIMES.join],
            [openFan, TIMES.open],
            [() => setMotion('fan'), 0],
        ]);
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
        const box = fanRef.current.getBoundingClientRect();
        const { fanBox } = layout;
        const unit = box.width / fanBox.width;
        const point = { x: (event.clientX - box.left) / unit + fanBox.x, y: (event.clientY - box.top) / unit + fanBox.y };
        return { onFan: layout.isOnFan(point), index: layout.fanIndexAt(point, new Set(drawnRef.current), seats) };
    };
    const isFull = stage !== 'choose' && !drawn.includes(null);
    const isChoosing = stage === 'choose' && Boolean(data) && !readToday;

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
    const nameOf = ({ card, reversed }) => (reversed ? `${card.name} · ${text.reversed}` : card.name);
    const isMixing = MIXING.includes(motion);
    const disclaimer = copy.trust.items.find(({ sticker }) => sticker === 'crystal-ball')?.body;

    const cardStyle = (index) => {
        const slot = drawn.indexOf(index);
        const at = slot !== -1 ? slots[slot] : isMixing || motion === 'deck' ? deckPose(layout, index, motion) : layout.fanned(seats[index], { gap: returning === null ? null : seats[returning] });
        return { transform: pose(at), '--delay': `${delayOf(index, motion)}ms` };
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
        </div>
    );

    const topicName = data?.texts.topics.find(({ key }) => key === topic)?.[lang];
    const mood = isMixing || stage === 'speaking' ? 'calm' : stage === 'drawing' ? (isFull ? 'calm' : dozing ? 'asleep' : 'holding') : stage === 'turning' && !canRead ? 'gasp' : 'wave';
    const next = drawn.indexOf(null); // the place the next card goes to

    // What Lumi says: a line and a smaller one under it.
    const saying = () => {
        if (failed) {
            return [text.failed];
        }
        if (!data) {
            return [text.loading];
        }
        if (stage === 'choose') {
            return readToday ? [text.usedTitle] : [text.ask, text.askSub];
        }
        if (stage === 'drawing') {
            if (isMixing) {
                return [text.loading];
            }
            const key = SPREADS[count][next];
            return isFull ? [text.turnNow, text.putBackHint] : [text.pick.replace('{place}', text.pickFor?.[key] ?? text.places[key]), text.pickSub[isLaptop ? 'laptop' : 'phone']];
        }
        return stage === 'speaking' ? [text.status[status]] : canRead ? [text.ready, isLaptop ? `${text.readySub} ${text.closerHint}` : text.readySub] : [text.turnNow];
    };
    const [say, sayMore] = saying();
    // Five or seven places have no room for their names on a phone; Lumi says each one.
    const markOf = (slot) => (count > 3 && !isLaptop ? numeral(slot + 1, lang) : placeNames[slot]);

    return (
        <div
            className="desk on-plum"
            data-stage={stage}
            data-shape={style.shape}
            style={vars}
            // The fan takes focus for the next key press. Safari would ring it even for someone using a pointer.
            onPointerDownCapture={(event) => event.currentTarget.setAttribute('data-pointer', '')}
            onKeyDownCapture={(event) => event.currentTarget.removeAttribute('data-pointer')}
        >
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
                    <div className="desk-play">
                        <div className="desk-says" aria-live="polite">
                            <p>
                                <strong>
                                    <Phrase text={say} />
                                </strong>
                                {sayMore && (
                                    <span>
                                        <Phrase text={sayMore} />
                                    </span>
                                )}
                            </p>
                        </div>
                        <div className="desk-scene">
                            {SIDES.map((side) => (
                                <DeskLamp
                                    key={side}
                                    side={side}
                                    on={lamps[side]}
                                    glow={glow[side]}
                                    label={text.lamps[side]}
                                    onToggle={() => {
                                        play('switch');
                                        setSwitched({ ...switched, [side]: { on: !lamps[side], night: isNight } });
                                    }}
                                />
                            ))}
                            <DeskLumi pose={mood} shuffling={isMixing} nodeRef={lumiRef} />
                            <DeskTable glow={glow} day={light.day} />
                            {stage === 'choose' && (
                                <div className="desk-dust" aria-hidden="true">
                                    {DUST.map((style, index) => (
                                        <span key={index} style={style} />
                                    ))}
                                </div>
                            )}
                            {isChoosing && (
                                <fieldset className="desk-topics">
                                    <legend className="visually-hidden">{text.topic}</legend>
                                    {data.texts.topics.map((item) => (
                                        <label key={item.key} className="desk-topic">
                                            <input type="radio" form="desk-form" name="desk-topic" value={item.key} checked={topic === item.key} onChange={() => setTopic(item.key)} />
                                            <span>
                                                <Sticker name={TOPIC_STICKERS[item.key]} />
                                                {item[lang]}
                                            </span>
                                        </label>
                                    ))}
                                </fieldset>
                            )}

                            {stage !== 'choose' && (
                                <div
                                    className="desk-cards"
                                    data-motion={motion}
                                    data-keeps-fan={layout.keepsFan || undefined}
                                    style={{ '--card-w': px(layout.card.width), '--card-h': px(layout.card.height), '--lift': px(layout.lift / layout.fanned(0).scale) }}
                                >
                                    {stage === 'drawing' &&
                                        slots.map((slot, at) => (
                                            <div key={at} className={`desk-slot${count > 3 ? ' is-short' : ''}${at === next && !isMixing ? ' is-next' : ''}`} style={slotBox(slot)} aria-hidden="true">
                                                {markOf(at)}
                                            </div>
                                        ))}
                                    {stage === 'speaking' && (
                                        <>
                                            <svg className="desk-link" viewBox="0 0 100 100" style={{ width: px(100), height: px(100) }} aria-hidden="true">
                                                <path pathLength="1" d={`M${slots.map(({ x, y }) => `${x} ${y}`).join('L')}`} />
                                            </svg>
                                            <span className="desk-light" style={slotBox({ x: 0, y: layout.ring.y, width: layout.ring.width * 1.8, height: layout.ring.width * 1.8 })} />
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
                                                aria-hidden="true"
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
                                    {stage !== 'speaking' &&
                                        drawn.map(
                                            (index, at) =>
                                                index !== null && (
                                                    <p
                                                        key={`${at}-${index}`}
                                                        className={`desk-name${count > 3 ? ' is-short' : ''}`}
                                                        style={{
                                                            left: px(slots[at].x - slots[at].pitch / 2),
                                                            top: px(slots[at].y + slots[at].height / 2),
                                                            width: px(slots[at].pitch || slots[at].width * 2),
                                                        }}
                                                        aria-hidden="true"
                                                    >
                                                        <i>{markOf(at)}</i>
                                                        {/* Five or seven names are too long to show; the close-up and the reading name each card. */}
                                                        {canRead && count <= 3 && (
                                                            <>
                                                                <b>{turned[at].card.name}</b>
                                                                {turned[at].reversed && <small>{text.reversed}</small>}
                                                            </>
                                                        )}
                                                    </p>
                                                ),
                                        )}
                                    {landing && stage === 'drawing' && (
                                        <span key={landing.id} className="desk-sparks" style={{ left: px(slots[landing.slot].x), top: px(slots[landing.slot].y) }} aria-hidden="true">
                                            {SPARKS.map((style, index) => (
                                                <i key={index} style={style} />
                                            ))}
                                        </span>
                                    )}

                                    {stage === 'turning' &&
                                        canRead &&
                                        turned?.map((item, slot) => (
                                            <button
                                                key={slot}
                                                type="button"
                                                className="desk-card-button"
                                                style={slotBox(slots[slot])}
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
                                                style={boxStyle(layout.fanBox)}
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
                                                            style={slotBox(slots[slot])}
                                                            aria-label={`${text.putBack}: ${placeNames[slot]}`}
                                                            onClick={() => putBack(slot)}
                                                        />
                                                    ),
                                            )}
                                        </>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="desk-controls">
                            {failed ? (
                                <button type="button" className="btn btn-ghost" onClick={load}>
                                    {text.retry}
                                </button>
                            ) : stage === 'choose' && readToday ? (
                                <div ref={formRef} tabIndex={-1} className="desk-used">
                                    <p>
                                        <Phrase text={text.usedBody} />
                                    </p>
                                    <DeskDownload />
                                </div>
                            ) : isChoosing ? (
                                <form
                                    ref={formRef}
                                    id="desk-form"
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
                                    <label className="desk-question">
                                        <span className="visually-hidden">{text.placeholder}</span>
                                        <input type="text" maxLength={120} value={question} onChange={(event) => setQuestion(event.target.value)} placeholder={text.placeholder} autoComplete="off" />
                                    </label>
                                    <button type="submit" className="btn btn-spring">
                                        {text.draw.replace('{n}', numeral(count, lang))}
                                    </button>
                                    <p className="desk-daily">
                                        <Phrase text={text.daily} />
                                    </p>
                                </form>
                            ) : (
                                <div ref={barRef} tabIndex={-1} className="desk-bar">
                                    {stage === 'drawing' && (
                                        <div className="desk-actions">
                                            {isFull ? (
                                                <button type="button" className="btn btn-spring is-big" onClick={turn} disabled={!canDraw}>
                                                    {text.turn}
                                                </button>
                                            ) : (
                                                <>
                                                    <button type="button" className="btn desk-shuffle" onClick={shuffle} disabled={!canDraw}>
                                                        {text.shuffle}
                                                    </button>
                                                    <button type="button" className="btn btn-spring" onClick={drawAny} disabled={!canDraw}>
                                                        {text.pickForMe}
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    )}
                                    {stage === 'turning' && turned && (
                                        <p className="visually-hidden" aria-live="polite">
                                            {turned.map((item, slot) => `${placeNames[slot]}: ${nameOf(item)}`).join(', ')}
                                        </p>
                                    )}
                                    {stage === 'turning' && canRead && (
                                        <>
                                            <div className="desk-actions">
                                                <button type="button" className="btn btn-spring is-big" onClick={read}>
                                                    {text.read}
                                                </button>
                                            </div>
                                            <p className="desk-note">
                                                <Phrase text={text.closerHint} />
                                            </p>
                                        </>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Cloudflare's bot check; empty unless it needs a tap. */}
                {HAS_AI && <div ref={botCheckRef} className="desk-check" />}

                <div className="desk-panel">
                    {stage === 'reading' && reading ? (
                        <DeskReadingPanel
                            nodeRef={readingRef}
                            turned={turned}
                            reading={reading}
                            written={Boolean(written)}
                            state={ai?.state}
                            question={question.trim()}
                            text={text}
                            places={placeNames}
                            artUrl={artUrl}
                            lang={lang}
                            disclaimer={disclaimer}
                            onSkip={stopWaiting}
                        >
                            {readToday ? (
                                download
                            ) : (
                                <div className="desk-download">
                                    <button type="button" className="btn btn-spring" onClick={again}>
                                        {text.again}
                                    </button>
                                    <DeskDownload />
                                </div>
                            )}
                        </DeskReadingPanel>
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
