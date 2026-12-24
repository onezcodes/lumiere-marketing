// The Tarot Desk's geometry: the oval table, ported from the app's TarotTableLayout (iOS).
// Everything is in design points on a flat 360 × 500 cloth; multiply by `scale` to draw.
export const TABLE = { width: 360, height: 500 };
export const CARD = { width: 74, height: 127 };
export const FAN_CARD = { width: 30, height: 52 };
export const DECK_COUNT = 78;
export const DECK = { x: 180, y: 130 }; // the squared deck before it fans
export const CENTER = { x: 180, y: 290 }; // the light the cards circle
export const SLOTS = [
    { x: 90, y: 250 }, // past
    { x: 180, y: 250 }, // present
    { x: 270, y: 250 }, // future
];
export const FAN_LIFT = 16;
export const RING_RADIUS = 100;

const FAN = { x: 180, y: -56.5, radius: 160, spread: 35.5 };
const RAD = Math.PI / 180;

/** Degrees from straight below the pivot: negative left, positive right. */
export const fanAngle = (index) => -FAN.spread + (2 * FAN.spread * index) / (DECK_COUNT - 1);

/** The middle of a fanned card's top edge. Draw it with `transform-origin: 50% 0` and `rotate(-fanAngle)`. */
export function fanTop(index, lift = 0) {
    const angle = fanAngle(index) * RAD;
    const reach = FAN.radius - FAN_CARD.height / 2 + lift;
    return { x: FAN.x + reach * Math.sin(angle), y: FAN.y + reach * Math.cos(angle) };
}

/** Whether a point on the flat cloth is on the fan. */
export function isOnFan({ x, y }) {
    const distance = Math.hypot(x - FAN.x, y - FAN.y);
    const angle = Math.atan2(x - FAN.x, y - FAN.y) / RAD;
    return distance <= FAN.radius + FAN_CARD.height / 2 + 20 && Math.abs(angle) <= FAN.spread + 6;
}

/** The nearest card still in the fan to a point on the flat cloth, or null. */
export function fanIndexAt({ x, y }, drawn) {
    const angle = Math.atan2(x - FAN.x, Math.max(1, y - FAN.y)) / RAD;
    const guess = Math.round(((angle + FAN.spread) / (2 * FAN.spread)) * (DECK_COUNT - 1));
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

// The lean: 25° away from the visitor about the table's near edge.
export const TILT = 25;
export const LEAN_ZOOM = 1.16;
export const EYE = TABLE.height / 1.2; // the CSS perspective, in design points
const SIN = Math.sin(TILT * RAD);
const COS = Math.cos(TILT * RAD);

/** Where a point on the flat cloth shows once the table leans. */
export function leaned({ x, y }) {
    const fromFoot = y - TABLE.height;
    const k = (EYE / (EYE - fromFoot * SIN)) * LEAN_ZOOM;
    return { x: TABLE.width / 2 + (x - TABLE.width / 2) * k, y: TABLE.height + fromFoot * COS * k };
}

/** `leaned` undone: from a pointer over the leaned table to the spot on the flat cloth. */
export function unleaned({ x, y }) {
    const ys = (y - TABLE.height) / LEAN_ZOOM;
    const flat = (ys * EYE) / (EYE * COS + ys * SIN);
    const k = (EYE / (EYE - flat * SIN)) * LEAN_ZOOM;
    return { x: TABLE.width / 2 + (x - TABLE.width / 2) / k, y: TABLE.height + flat };
}

/** A card's place on the ring while the cards speak, `turn` degrees in. */
export function ring(index, count, turn) {
    const angle = (-90 + (index * 360) / count + turn) * RAD;
    return { x: CENTER.x + RING_RADIUS * Math.cos(angle), y: CENTER.y + RING_RADIUS * Math.sin(angle) };
}

/**
 * The stage around the table. The table's box starts `top` points down; it is negative because the
 * leaned table leaves about 150 empty points above its far edge. Once the room (lamps, Lumi, logo)
 * is built, this becomes top 5, height 510.
 */
export const STAGE = { width: 360, height: 385, top: -120 };

/** The stage box around a flat rectangle on the cloth, once leaned. */
export function leanedBox({ left, top, right, bottom }) {
    const corners = [leaned({ x: left, y: top }), leaned({ x: right, y: top }), leaned({ x: left, y: bottom }), leaned({ x: right, y: bottom })];
    const xs = corners.map(({ x }) => x);
    const ys = corners.map(({ y }) => y + STAGE.top);
    const x = Math.min(...xs);
    const y = Math.min(...ys);

    return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
}
