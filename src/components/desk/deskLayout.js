// The Tarot Desk's geometry, ported from the app's TarotTableLayout and TableShape (iOS). Everything is
// in design points on a flat cloth 360 wide; multiply by `scale` to draw.
export const CARD = { width: 74, height: 127 };
export const DECK_COUNT = 78;
export const STAGE_WIDTH = 360;
// The lean: 25° away from the visitor about the table's near edge.
const TILT = 25;
const RAD = Math.PI / 180;
const SIN = Math.sin(TILT * RAD);
const COS = Math.cos(TILT * RAD);
// How many cards can be drawn, and each place's name (`tarot.places` in the copy) in draw order: the
// app's spreads (`TarotDraws::SPREADS`), without its second three-card one.
export const SPREADS = {
    1: ['answer'],
    3: ['past', 'present', 'future'],
    5: ['present', 'challenge', 'past', 'future', 'outcome'],
    7: ['past', 'present', 'near_future', 'you', 'others', 'obstacle', 'outcome'],
};
// Where the table's far edge shows on the stage. The logo, Lumi and the lamps hang from this line (desk.css).
const FAR_EDGE = 156.6;

/**
 * Each desk: its cloth's height, how much larger it is drawn once it leans, where the squared deck
 * rests, the fan's arc (its pivot lies beyond the far edge), and a fanned card's size. `spreads` has, for
 * each number of cards, their places in draw order as fractions of the cloth, their size against a full
 * card, and how far from the light they circle (the app's `TableShape.spread` and `ringRadius`).
 */
const SHAPES = {
    oval: {
        height: 500,
        center: 290,
        zoom: 1.16,
        deckY: 130,
        fan: { y: -56.5, radius: 160, spread: 35.5 },
        fanCard: { width: 30, height: 52 },
        foot: 6,
        spreads: {
            1: { at: [[0.5, 0.48]], scale: 1, ring: 0 },
            3: { at: [[0.25, 0.5], [0.5, 0.5], [0.75, 0.5]], scale: 1, ring: 100 },
            // As the five on a playing card, the present in the middle.
            5: { at: [[0.5, 0.578], [0.27, 0.714], [0.27, 0.442], [0.73, 0.442], [0.73, 0.714]], scale: 1, ring: 124 },
            // As the seven on a playing card, the outcome high in the middle.
            7: { at: [[0.3, 0.4004], [0.3, 0.6013], [0.3, 0.8022], [0.7, 0.4004], [0.7, 0.6013], [0.7, 0.8022], [0.5, 0.5009]], scale: 0.72, ring: 124 },
        },
    },
    square: {
        height: 360,
        center: 216,
        zoom: 1.03,
        deckY: 90,
        fan: { y: -348.12, radius: 410, spread: 20 },
        fanCard: { width: 30, height: 52 },
        foot: 10,
        spreads: {
            1: { at: [[0.5, 0.55]], scale: 1, ring: 0 },
            3: { at: [[0.25, 0.56], [0.5, 0.56], [0.75, 0.56]], scale: 1, ring: 86 },
            5: { at: [[0.5, 0.6435], [0.27, 0.8147], [0.27, 0.4723], [0.73, 0.4723], [0.73, 0.8147]], scale: 0.9, ring: 92 },
            // Four across the top, three under them.
            7: { at: [[0.185, 0.4723], [0.395, 0.4723], [0.605, 0.4723], [0.815, 0.4723], [0.29, 0.8147], [0.5, 0.8147], [0.71, 0.8147]], scale: 0.9, ring: 92 },
        },
    },
};

function build({ height, center, zoom, deckY, fan, fanCard, foot }, { at, scale: slotScale, ring }) {
    const middle = STAGE_WIDTH / 2;
    const eye = Math.max(STAGE_WIDTH, height) / 1.2; // the CSS perspective, in design points
    const slot = { width: CARD.width * slotScale, height: CARD.height * slotScale };
    const slots = at.map(([x, y]) => ({ x: x * STAGE_WIDTH, y: y * height }));

    /** Degrees from straight below the pivot: negative left, positive right. */
    const fanAngle = (index) => -fan.spread + (2 * fan.spread * index) / (DECK_COUNT - 1);

    /** The middle of a fanned card's top edge. Draw it with `transform-origin: 50% 0` and `rotate(-fanAngle)`. */
    function fanTop(index) {
        const angle = fanAngle(index) * RAD;
        const reach = fan.radius - fanCard.height / 2;
        return { x: middle + reach * Math.sin(angle), y: fan.y + reach * Math.cos(angle) };
    }

    /** Whether a point on the flat cloth is on the fan. */
    function isOnFan({ x, y }) {
        const distance = Math.hypot(x - middle, y - fan.y);
        const angle = Math.atan2(x - middle, y - fan.y) / RAD;
        return distance <= fan.radius + fanCard.height / 2 + 20 && Math.abs(angle) <= fan.spread + 6;
    }

    /** The nearest card still in the fan to a point on the flat cloth, or null. */
    function fanIndexAt({ x, y }, drawn) {
        const angle = Math.atan2(x - middle, Math.max(1, y - fan.y)) / RAD;
        const guess = Math.round(((angle + fan.spread) / (2 * fan.spread)) * (DECK_COUNT - 1));
        const start = Math.min(Math.max(guess, 0), DECK_COUNT - 1);
        for (let distance = 0; distance < DECK_COUNT; distance += 1) {
            for (const index of [start - distance, start + distance]) {
                if (index >= 0 && index < DECK_COUNT && !drawn.has(index)) {
                    return index;
                }
            }
        }
        return null;
    }

    /** Where a point on the flat cloth shows once the table leans. */
    function leaned({ x, y }) {
        const fromFoot = y - height;
        const k = (eye / (eye - fromFoot * SIN)) * zoom;
        return { x: middle + (x - middle) * k, y: height + fromFoot * COS * k };
    }

    /** `leaned` undone: from a pointer over the leaned table to the spot on the flat cloth. */
    function unleaned({ x, y }) {
        const ys = (y - height) / zoom;
        const flat = (ys * eye) / (eye * COS + ys * SIN);
        const k = (eye / (eye - flat * SIN)) * zoom;
        return { x: middle + (x - middle) / k, y: height + flat };
    }

    // The table's box starts `top` points down the stage.
    const top = FAR_EDGE - leaned({ x: middle, y: 0 }).y;

    /** The stage box around a flat rectangle on the cloth, once leaned. */
    function leanedBox({ left, right, top: far, bottom }) {
        const corners = [left, right].flatMap((x) => [far, bottom].map((y) => leaned({ x, y })));
        const xs = corners.map(({ x }) => x);
        const ys = corners.map(({ y }) => y + top);
        const x = Math.min(...xs);
        const y = Math.min(...ys);

        return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
    }

    // Everywhere `isOnFan` can be true, from just beyond the fan's far corners.
    const reach = fan.radius + fanCard.height / 2 + 20;
    const half = Math.min(middle, reach * Math.sin((fan.spread + 6) * RAD));
    const farCorner = fan.y + (fan.radius - fanCard.height / 2) * Math.cos(fan.spread * RAD) - 10;
    const fanBox = leanedBox({ left: middle - half, right: middle + half, top: Math.max(0, farCorner), bottom: fan.y + reach });
    const slotBoxes = slots.map(({ x, y }) => leanedBox({ left: x - slot.width / 2, right: x + slot.width / 2, top: y - slot.height / 2, bottom: y + slot.height / 2 }));

    return {
        height,
        zoom,
        eye,
        top,
        stageHeight: top + height + foot,
        center: { x: middle, y: center }, // the light the cards circle while they speak
        ring, // how far from it
        deck: { x: middle, y: deckY },
        fanCard,
        fanScale: fanCard.width / CARD.width,
        slots,
        slot,
        slotScale,
        fanAngle,
        fanTop,
        fanBox,
        slotBoxes,
        isOnFan,
        fanIndexAt,
        unleaned,
    };
}

/** `LAYOUTS[shape][number of cards]` */
export const LAYOUTS = Object.fromEntries(
    Object.entries(SHAPES).map(([shape, sizes]) => [shape, Object.fromEntries(Object.entries(sizes.spreads).map(([count, spread]) => [count, build(sizes, spread)]))]),
);

/** The desk's outline in a `width` × `height` box, drawn `inset` in (the app's `TableOutline`). */
export function outline(shape, width, height, inset = 0) {
    const w = width - inset * 2;
    const h = height - inset * 2;
    const p = (x, y) => `${(inset + x * w).toFixed(2)} ${(inset + y * h).toFixed(2)}`;
    const rx = shape === 'oval' ? w / 2 : Math.max(0, Math.min(w, h) * 0.078 - inset * 0.3);
    const ry = shape === 'oval' ? h / 2 : rx;
    const x = rx / w;
    const y = ry / h;
    const arc = `A${rx.toFixed(2)} ${ry.toFixed(2)} 0 0 1 `;
    return `M${p(x, 0)}L${p(1 - x, 0)}${arc}${p(1, y)}L${p(1, 1 - y)}${arc}${p(1 - x, 1)}L${p(x, 1)}${arc}${p(0, 1 - y)}L${p(0, y)}${arc}${p(x, 0)}Z`;
}
