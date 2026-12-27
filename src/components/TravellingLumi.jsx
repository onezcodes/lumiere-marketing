import { useEffect, useRef } from 'react';
import { asset } from '../version';

const POSES = ['wave', 'calm', 'holding', 'gasp', 'asleep'];
const STARS = ['#ffd45e', '#9ee493', '#b9acf5', '#ff9470'];
const STAR = 'M0-10c.9 6 4 9.1 10 10c-6 .9-9.1 4-10 10c-.9-6-4-9.1-10-10c6-.9 9.1-4 10-10Z';
const RUSH = 3200; // px a second: she looks surprised
const TOO_FAST = 5200; // px a second: she doesn't stop at the spots going by
const CONTENT = 1116; // the container's inside width
const SIDE = 'side';

const clamp = (value, limit) => Math.max(-limit, Math.min(limit, value));
const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

/**
 * Moves the one Lumi, outside React because she moves every frame. The sections still have their own Lumis: hidden
 * (`.lumi-travels` in mascots.css), they mark where she can land, how big she is there and her pose.
 */
function travel(layer) {
    const root = document.documentElement;
    const lumi = layer.querySelector('.travelling-lumi');
    const poses = Object.fromEntries([...lumi.children].map((image) => [image.dataset.pose, image]));

    let frame = 0;
    let last = performance.now();
    let spots = [];
    let looked = -Infinity;
    let spot = null; // The spot's <img>, or SIDE.
    let side = 1;
    let place = null;
    let flight = null;
    let landed = -Infinity;
    let scroll = window.scrollY;
    let rush = 0;
    let lean = 0;
    let trail = 0;
    let pose = 'wave';

    /** Where the spots are on the screen now. */
    const look = (now) => {
        if (now - looked > 700) {
            looked = now;
            spots = [...document.querySelectorAll("main img[src^='/lumi/']")];
        }
        return spots
            .filter((image) => image.isConnected && image.offsetWidth > 0)
            .map((image) => {
                const { left, top, width, height } = image.getBoundingClientRect();
                return { spot: image, x: left + width / 2, y: top + height / 2, size: width, tilt: 0, pose: image.getAttribute('src').match(/(\w+)\.webp/)[1] };
            });
    };

    /** Between spots: in the page's margin, or only peeking in where there isn't one. */
    const aside = (now) => {
        const { clientWidth, clientHeight } = root;
        const sway = Math.sin(now / 900) * 7;
        const mood = scroll < 40 ? 'wave' : rush > RUSH ? 'gasp' : 'calm';
        if ((clientWidth - CONTENT) / 2 < 130) {
            return { spot: SIDE, x: clientWidth - 5, y: clientHeight * 0.42 + sway, size: clientWidth < 600 ? 60 : 76, tilt: -20, pose: mood };
        }
        return { spot: SIDE, x: side > 0 ? clientWidth - 74 : 74, y: clientHeight * 0.44 + sway * 1.6, size: 112, tilt: 0, pose: mood };
    };

    const choose = (now, speed) => {
        const height = root.clientHeight;
        const all = look(now);
        // The spot she is on keeps her a little longer, so she doesn't go back and forth between two.
        const distance = (item) => Math.abs(item.y - height * 0.5) - (item.spot === spot ? height * 0.12 : 0);
        const [best] = all
            .filter((item) => (item.spot === spot ? item.y > height * 0.07 && item.y < height * 0.94 : item.y > height * 0.16 && item.y < height * 0.84))
            .sort((a, b) => distance(a) - distance(b));
        if (best && (rush <= TOO_FAST || best.spot === spot)) {
            return best;
        }
        if (spot !== SIDE) {
            // Wait on the side where her next spot is.
            const [next] = all.filter((item) => (speed >= 0 ? item.y > height / 2 : item.y < height / 2)).sort((a, b) => Math.abs(a.y) - Math.abs(b.y));
            side = !next || next.x > root.clientWidth * 0.4 ? 1 : -1;
        }
        return aside(now);
    };

    const sparkle = ({ x, y }) => {
        const star = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        star.setAttribute('viewBox', '-11 -11 22 22');
        star.setAttribute('class', 'lumi-star');
        star.innerHTML = `<path d="${STAR}" fill="${STARS[Math.floor(Math.random() * STARS.length)]}" stroke="#42273b" stroke-width="1.4"/>`;
        star.style.left = `${x + (Math.random() - 0.5) * 26}px`;
        star.style.top = `${y + (Math.random() - 0.5) * 26}px`;
        layer.append(star);
        star.animate(
            [
                { opacity: 1, transform: 'scale(0.3)' },
                { opacity: 1, transform: 'rotate(50deg)', offset: 0.3 },
                { opacity: 0, transform: 'translateY(34px) scale(0.4) rotate(140deg)' },
            ],
            { duration: 900, easing: 'ease-out' },
        ).onfinish = () => star.remove();
    };

    const step = (now) => {
        frame = requestAnimationFrame(step);
        const seconds = Math.min(0.05, (now - last) / 1000);
        last = now;
        if (seconds <= 0) {
            return;
        }
        const speed = (window.scrollY - scroll) / seconds;
        scroll = window.scrollY;
        rush = Math.max(Math.abs(speed), rush * (1 - 3 * seconds));

        const goal = choose(now, speed);
        const from = place ?? goal;
        if (goal.spot !== spot) {
            if (place) {
                const distance = Math.hypot(goal.x - from.x, goal.y - from.y);
                flight = { ...from, start: now, time: Math.max(520, Math.min(1150, 380 + distance * 0.8)), arc: Math.min(110, distance * 0.2) };
            }
            spot = goal.spot;
        }

        let { tilt, pose: next } = goal;
        let [wide, tall, lift] = [1, 1, 0];
        if (flight) {
            const t = Math.min(1, (now - flight.start) / flight.time);
            const e = ease(t);
            place = {
                x: flight.x + (goal.x - flight.x) * e,
                y: flight.y + (goal.y - flight.y) * e - Math.sin(Math.PI * t) * flight.arc,
                size: flight.size + (goal.size - flight.size) * e,
            };
            tilt = clamp(((place.x - from.x) / seconds) * 0.028, 26) + tilt * t;
            wide = 1 + Math.sin(now / 38) * 0.05;
            tall = 2 - wide;
            if (t < 0.82) {
                next = rush > RUSH ? 'gasp' : 'calm';
            }
            if (now - trail > 55 && t < 0.9) {
                trail = now;
                sparkle(from);
            }
            if (t === 1) {
                flight = null;
                landed = now;
            }
        } else {
            place = { x: goal.x, y: goal.y, size: goal.size };
            const since = (now - landed) / 620;
            if (goal.spot === SIDE) {
                tilt += Math.sin(now / 700) * 4 + clamp(speed * 0.004, 14);
            } else if (since < 1) {
                wide = 1 + Math.sin(since * Math.PI * 3) * (1 - since) * 0.13;
                tall = 2 - wide;
            } else if (next === 'asleep') {
                tall = 1 + Math.sin(now / 760) * 0.018;
            } else {
                lift = Math.max(0, Math.sin(now / 520)) * goal.size * 0.03;
            }
        }
        lean += (tilt - lean) * Math.min(1, seconds * 12);

        // Standing on a spot she belongs to the page, so the browser scrolls her with it and she doesn't shake.
        const onPage = !flight && goal.spot !== SIDE;
        const x = place.x - place.size / 2 + (onPage ? window.scrollX : 0);
        const y = place.y - place.size / 2 - lift + (onPage ? scroll : 0);
        lumi.style.position = onPage ? 'absolute' : 'fixed';
        lumi.style.width = `${place.size.toFixed(1)}px`;
        lumi.style.height = lumi.style.width;
        lumi.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${lean.toFixed(1)}deg) scale(${wide.toFixed(3)}, ${tall.toFixed(3)})`;
        if (next !== pose) {
            poses[pose].style.opacity = 0;
            poses[next].style.opacity = 1;
            pose = next;
        }
    };

    root.classList.add('lumi-travels');
    frame = requestAnimationFrame(step);

    return () => {
        cancelAnimationFrame(frame);
        root.classList.remove('lumi-travels');
        layer.querySelectorAll('.lumi-star').forEach((star) => star.remove());
    };
}

/**
 * One Lumi for the whole home page: she flies from section to section as the visitor scrolls. Without this (before
 * the script runs, or with `prefers-reduced-motion`) each section shows its own Lumi, standing still.
 */
export default function TravellingLumi() {
    const layer = useRef(null);

    useEffect(() => {
        const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
        let stop = null;
        const start = () => {
            stop?.();
            stop = calm.matches ? null : travel(layer.current);
        };
        start();
        calm.addEventListener('change', start);
        return () => {
            calm.removeEventListener('change', start);
            stop?.();
        };
    }, []);

    return (
        <div className="lumi-layer" ref={layer} aria-hidden="true">
            <div className="travelling-lumi">
                {POSES.map((name) => (
                    <img
                        key={name}
                        data-pose={name}
                        src={asset(`/lumi/${name}.webp`)}
                        alt=""
                        width="320"
                        height="320"
                        loading="lazy"
                        decoding="async"
                        draggable="false"
                        style={{ opacity: name === 'wave' ? 1 : 0 }}
                    />
                ))}
            </div>
        </div>
    );
}
