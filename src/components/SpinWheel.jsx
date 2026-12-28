import { useEffect, useRef, useState } from 'react';
import { ELEMENT_COLORS, SIGNS, glyph, signDates } from '../data/zodiac';
import { useLanguage } from '../i18n';
import Phrase from './Phrase';
import { asset } from '../version';

const SLICE = 30;
const LIBRA_ON_TOP = -195; // The same angle as --turn in sections.css, so the prerendered page doesn't jump.
const PALE = { fire: '#ffb59d', earth: '#f3d68a', air: '#c3cbfb', water: '#a9d8f2' };
const STARS = ['#ffd45e', '#9ee493', '#ff9470', '#b9acf5', '#ffd45e', '#7cc4ec', '#9ee493', '#ff9470', '#ffd45e', '#b9acf5'];
const STAR = 'M0-10c.9 6 4 9.1 10 10c-6 .9-9.1 4-10 10c-.9-6-4-9.1-10-10c6-.9 9.1-4 10-10Z';

const middle = (index) => index * SLICE + SLICE / 2;
const clamp = (value, limit) => Math.max(-limit, Math.min(limit, value));
/** A point on the 600 × 600 wheel, `degrees` clockwise from the top. */
const at = (radius, degrees) => {
    const angle = (degrees * Math.PI) / 180;
    return [(300 + radius * Math.sin(angle)).toFixed(1), (300 - radius * Math.cos(angle)).toFixed(1)];
};

const SLICES = SIGNS.map((sign, index) => {
    const [x, y] = at(236, middle(index));
    return {
        sign,
        path: `M300 300L${at(258, index * SLICE).join(' ')}A258 258 0 0 1 ${at(258, (index + 1) * SLICE).join(' ')}Z`,
        glyphAt: { x, y, transform: `rotate(${middle(index)} ${x} ${y})` },
        mascotAt: { left: `${(at(183, middle(index))[0] / 6).toFixed(2)}%`, top: `${(at(183, middle(index))[1] / 6).toFixed(2)}%` },
    };
});
const BULBS = Array.from({ length: 24 }, (_, index) => at(277, index * 15 + 7.5));

/**
 * Runs the wheel outside React: the angle changes every frame, so it goes straight to CSS variables.
 * `onSign(index)` fires as each slice passes the pointer, `onLand(index)` when a spin stops, and
 * `onFound()` when a `find` is over, whether it landed or somebody took hold of the wheel first.
 */
function startWheel(box, { onSign, onLand, onFound }) {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const signs = [...box.querySelectorAll('.spin-wheel-sign')];
    const pointer = box.querySelector('.spin-wheel-pointer');
    const lumi = box.querySelector('.spin-wheel-hub img');
    const stars = [...box.querySelectorAll('.spin-wheel-star')];

    let turn = LIBRA_ON_TOP;
    let lean = 0;
    let current = 6;
    let spin = null;
    let held = null;
    let finding = false;
    let resting = false; // A birthday is chosen, so the wheel stays where it is put.
    let restUntil = 0;
    let visible = false;
    let frame = 0;
    let last = 0;

    const draw = () => {
        box.style.setProperty('--turn', `${turn.toFixed(2)}deg`);
        box.style.setProperty('--lean', `${lean.toFixed(1)}deg`);
        const next = Math.floor((((-turn % 360) + 360) % 360) / SLICE);
        if (next !== current) {
            current = next;
            onSign(next);
            if (!calm.matches) {
                pointer.animate([{ rotate: '0deg' }, { rotate: '-15deg' }, { rotate: '0deg' }], { duration: 170, easing: 'ease-out' });
            }
        }
    };

    const found = () => {
        if (finding) {
            finding = false;
            onFound();
        }
    };

    const cheer = () => {
        stars.forEach((star, index) => {
            const angle = Math.PI * (1.05 + (0.9 * index) / (stars.length - 1));
            const reach = 90 + (index % 3) * 45;
            const end = `translate(${Math.cos(angle) * reach * 1.5}px, ${Math.sin(angle) * reach + 60}px) scale(1.2) rotate(160deg)`;
            star.animate(
                [
                    { opacity: 1, transform: 'scale(0.3)' },
                    { opacity: 1, offset: 0.6 },
                    { opacity: 0, transform: end },
                ],
                {
                    duration: 1100 + index * 40,
                    easing: 'cubic-bezier(0.15, 0.7, 0.4, 1)',
                },
            );
        });
        lumi.animate(
            [
                { transform: 'none' },
                { transform: 'scale(1.1, 0.88)' },
                { transform: 'translateY(-14%) scale(0.96, 1.08) rotate(-6deg)' },
                { transform: 'scale(1.05, 0.94) rotate(4deg)' },
                { transform: 'none' },
            ],
            { duration: 800, easing: 'ease-out' },
        );
    };

    const land = () => {
        turn = spin.to;
        lean = 0;
        spin = null;
        restUntil = performance.now() + 7000;
        draw();
        signs.forEach((sign, index) => sign.classList.toggle('is-on', index === current));
        box.classList.add('is-landed');
        onLand(current);
        found();
        if (!calm.matches && visible) {
            cheer();
        }
    };

    const spinTo = (to, time) => {
        box.classList.remove('is-landed');
        spin = { from: turn, to, start: performance.now(), time };
        // Nobody would see it move, so go straight to the answer.
        if (calm.matches || !visible) {
            land();
        }
    };

    const toSign = (index, rounds) => {
        const ahead = (((-middle(index) - turn) % 360) + 360) % 360;
        const shorter = rounds === 0 && ahead > 180 ? 360 : 0;
        spinTo(turn + ahead - shorter + 360 * rounds, 1200 + 900 * rounds);
    };

    const step = (now) => {
        const seconds = Math.min(0.05, (now - last) / 1000);
        const before = turn;
        last = now;
        frame = requestAnimationFrame(step);

        if (spin) {
            const done = clamp((now - spin.start) / spin.time, 1);
            turn = spin.from + (spin.to - spin.from) * (1 - (1 - Math.max(0, done)) ** 4);
            if (done === 1) {
                land();
                return;
            }
        } else if (!held && !resting && !calm.matches && now > restUntil) {
            box.classList.remove('is-landed');
            turn += 5 * seconds;
        }

        if (turn !== before || lean) {
            const speed = seconds ? (turn - before) / seconds : 0;
            lean = Math.abs(speed) < 6 ? lean * 0.8 : clamp(-speed * 0.05, 20);
            if (Math.abs(lean) < 0.2) {
                lean = 0;
            }
            draw();
        }
    };

    const angleOf = (event) => {
        const { left, top, width, height } = box.getBoundingClientRect();
        return (Math.atan2(event.clientY - top - height / 2, event.clientX - left - width / 2) * 180) / Math.PI;
    };

    const down = (event) => {
        if (!event.isPrimary || event.button !== 0 || event.target.closest('.spin-wheel-hub')) {
            return;
        }
        held = { id: event.pointerId, angle: angleOf(event), time: performance.now(), speed: 0, moved: 0, sign: event.target.closest('.spin-wheel-sign') };
        spin = null;
        found();
        box.classList.add('is-held');
    };

    const move = (event) => {
        if (held?.id !== event.pointerId) {
            return;
        }
        const angle = angleOf(event);
        const time = performance.now();
        const change = ((angle - held.angle + 540) % 360) - 180;
        held.speed = held.speed * 0.6 + (change / Math.max(8, time - held.time)) * 1000 * 0.4;
        held.angle = angle;
        held.time = time;
        held.moved += Math.abs(change);
        if (held.moved > 3) {
            box.classList.remove('is-landed');
            turn += change;
            draw();
        }
    };

    const up = (event) => {
        if (held?.id !== event.pointerId) {
            return;
        }
        const { moved, sign, speed, time } = held;
        held = null;
        box.classList.remove('is-held');
        // On a phone, `pointercancel` means the finger is scrolling the page: not a tap or a throw.
        const scrolling = event.type === 'pointercancel';
        if (moved <= 3 && sign && !scrolling) {
            toSign(signs.indexOf(sign), 0);
            return;
        }
        const throwBy = scrolling || performance.now() - time > 120 ? 0 : clamp(speed * 1.3, 1800);
        const to = Math.round((turn + throwBy - SLICE / 2) / SLICE) * SLICE + SLICE / 2;
        spinTo(to, 500 + Math.min(4000, Math.abs(to - turn) * 3));
    };

    const watcher = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        cancelAnimationFrame(frame);
        if (visible) {
            last = performance.now();
            frame = requestAnimationFrame(step);
        } else if (spin) {
            land();
        }
    });
    watcher.observe(box.querySelector('.spin-wheel-hub'));
    box.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);

    return {
        spin() {
            found();
            toSign(Math.floor(Math.random() * SIGNS.length), 4);
        },
        find(index) {
            finding = true;
            resting = true;
            toSign(index, 4);
        },
        stop() {
            cancelAnimationFrame(frame);
            watcher.disconnect();
            box.removeEventListener('pointerdown', down);
            window.removeEventListener('pointermove', move);
            window.removeEventListener('pointerup', up);
            window.removeEventListener('pointercancel', up);
        },
    };
}

/**
 * The zodiac as a prize wheel. Lumi in the middle spins it, a drag or a flick turns it, and a tap on a mascot
 * brings that sign to the pointer. `find` is `{ slug }`: each new object spins the wheel to that sign, then calls `onFound(find)`.
 */
export default function SpinWheel({ find, onFound }) {
    const { copy, lang } = useLanguage();
    const text = copy.finder;
    const box = useRef(null);
    const wheel = useRef(null);
    const done = useRef(null);
    const [current, setCurrent] = useState(6);
    const [landed, setLanded] = useState(null);
    const nameOf = (sign) => (lang === 'my' ? sign.my : sign.name);
    const sign = SIGNS[current];
    const element = text.elements[sign.element];

    useEffect(() => {
        wheel.current = startWheel(box.current, { onSign: setCurrent, onLand: setLanded, onFound: () => done.current?.() });
        return () => wheel.current.stop();
    }, []);

    useEffect(() => {
        if (find) {
            done.current = () => onFound(find);
            wheel.current.find(SIGNS.findIndex(({ slug }) => slug === find.slug));
        }
    }, [find, onFound]);

    return (
        <div className="finder-visual">
            <div className="spin-wheel" ref={box}>
                <svg className="spin-wheel-art" viewBox="0 0 600 600" aria-hidden="true">
                    <circle cx="300" cy="300" r="297" fill="#2d1b29" />
                    <circle cx="300" cy="300" r="292" fill="#42273b" />
                    <circle cx="300" cy="300" r="263" fill="#ffd45e" />
                    {BULBS.map(([cx, cy], index) => (
                        <circle key={index} cx={cx} cy={cy} r="5.5" fill={index % 2 ? '#ffd45e' : '#daf7dc'} />
                    ))}
                </svg>
                <div className="spin-wheel-disc">
                    <svg className="spin-wheel-art" viewBox="0 0 600 600" aria-hidden="true">
                        <circle cx="300" cy="300" r="260" fill="#fff7ea" />
                        {SLICES.map(({ sign: slice, path, glyphAt }) => (
                            <g key={slice.slug}>
                                <path d={path} fill={PALE[slice.element]} stroke="#fff7ea" strokeWidth="4" strokeLinejoin="round" />
                                <text {...glyphAt} textAnchor="middle" dominantBaseline="central" fontSize="26" fill="#42273b">
                                    {glyph(slice)}
                                </text>
                            </g>
                        ))}
                    </svg>
                    {SLICES.map(({ sign: slice, mascotAt }) => (
                        <div key={slice.slug} className="spin-wheel-sign" style={mascotAt}>
                            <img src={asset(`/zodiac/${slice.slug}.webp`)} alt="" width="320" height="320" loading="lazy" decoding="async" draggable="false" />
                        </div>
                    ))}
                </div>
                <svg className="spin-wheel-pointer" viewBox="0 0 60 76" aria-hidden="true">
                    <path d="M30 73C18 52 5 43 5 27a25 25 0 0 1 50 0c0 16-13 25-25 46Z" fill="#ffd45e" stroke="#42273b" strokeWidth="4" strokeLinejoin="round" />
                    <path d="M30 13c1.3 8 5.3 12 13 13-7.7 1.2-11.7 5.3-13 13-1.3-7.7-5.3-11.8-13-13 7.7-1 11.7-5 13-13Z" fill="#fff" stroke="#42273b" strokeWidth="2.6" strokeLinejoin="round" />
                </svg>
                <button type="button" className="spin-wheel-hub" onClick={() => wheel.current.spin()}>
                    <img src={asset('/lumi/wave.webp')} alt="" width="320" height="320" loading="lazy" decoding="async" draggable="false" />
                    <b>{text.wheel.spin}</b>
                </button>
                {STARS.map((color, index) => (
                    <svg key={index} className="spin-wheel-star" viewBox="-11 -11 22 22" aria-hidden="true">
                        <path d={STAR} fill={color} stroke="#42273b" strokeWidth="1.4" />
                    </svg>
                ))}
            </div>
            <div className="spin-wheel-now" style={{ '--element': ELEMENT_COLORS[sign.element] }}>
                <i aria-hidden="true">{glyph(sign)}</i>
                <div>
                    <strong>{nameOf(sign)}</strong>
                    <span>
                        {signDates(sign)} · {lang === 'my' ? `${text.element}: ${element}` : element}
                    </span>
                </div>
            </div>
            {text.wheel.hint && (
                <p className="spin-wheel-hint">
                    <Phrase text={text.wheel.hint} />
                </p>
            )}
            {/* The name above also changes while the wheel drifts, so only a finished spin is read out. */}
            <span className="visually-hidden" role="status">
                {landed !== null && nameOf(SIGNS[landed])}
            </span>
        </div>
    );
}
