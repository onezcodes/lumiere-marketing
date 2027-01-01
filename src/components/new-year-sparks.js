/** Shapes for NewYearFireworks.jsx. Seeded, so the sparks are the same on every visit. */

function seeded(seed) {
    let state = seed * 7919;
    return (min, max) => {
        state = (state * 16807) % 2147483647;
        return min + (state / 2147483647) * (max - min);
    };
}

const round = (value) => Math.round(value * 10) / 10;

/** A burst `radius` px wide each way, round (0, 0): long rays with a spark at the tip, short ones between. */
export function burst(radius, rays, seed) {
    const random = seeded(seed);
    const ring = (count, reach, offset) =>
        Array.from({ length: count }, (_, i) => {
            const angle = (2 * Math.PI * (i + offset)) / count;
            const length = radius * reach * random(0.88, 1.06);
            const [x, y] = [Math.cos(angle) * length, Math.sin(angle) * length];
            // The tips hang a little, as falling sparks do.
            return { x: round(x), y: round(y + length * 0.13), d: `M${round(x * 0.3)} ${round(y * 0.3)}Q${round(x * 0.62)} ${round(y * 0.62)} ${round(x)} ${round(y + length * 0.13)}` };
        });
    return { radius, long: ring(rays, 1, 0), short: ring(rays - 4, 0.58, 0.5) };
}

const steps = (count, point) => Array.from({ length: count + 1 }, (_, i) => point(i / count));
const line = (x1, y1, x2, y2) => steps(50, (t) => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]);
const curve = (a, b, c, d) => steps(80, (t) => [0, 1].map((k) => (1 - t) ** 3 * a[k] + 3 * (1 - t) ** 2 * t * b[k] + 3 * (1 - t) * t * t * c[k] + t ** 3 * d[k]));

/** Each digit as one stroke, 56 × 90. */
const STROKES = {
    2: [...curve([4, 25], [2, -8], [54, -9], [53, 25]), ...curve([53, 25], [52, 46], [22, 64], [4, 90]), ...line(4, 90, 54, 90)],
    0: steps(180, (t) => [28 + 26 * Math.cos(t * 2 * Math.PI), 45 + 45 * Math.sin(t * 2 * Math.PI)]),
    7: [...line(3, 0, 53, 0), ...line(53, 0, 20, 90)],
};

/** Sparks along a digit's stroke, each with a trail flying out from the middle. */
export function digitSparks(digit, seed) {
    const random = seeded(seed);
    const points = STROKES[digit];
    const sparks = [];
    let travelled = 7.4;
    points.forEach(([x, y], i) => {
        if (i) travelled += Math.hypot(x - points[i - 1][0], y - points[i - 1][1]);
        if (travelled < 7.4) return;
        travelled -= 7.4;
        const away = Math.hypot(x - 28, y - 45) || 1;
        const trail = [4, 7, 10, 15][Math.floor(random(0, 4))] * random(0.8, 1.2);
        const bright = sparks.length % 2 === 1;
        sparks.push({
            x: round(x),
            y: round(y),
            r: round((bright ? 2.5 : 2) * random(0.75, 1.15)),
            bright,
            d: `M${round(x)} ${round(y)}l${round(((x - 28) / away) * trail)} ${round(((y - 45) / away) * trail + 2)}`,
            opacity: round(random(0.4, 0.9)),
        });
    });
    return sparks;
}
