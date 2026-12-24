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
// Where the table's far edge shows on the stage. The logo, Lumi and the lamps hang from this line (desk.css).
const FAR_EDGE = 156.6;

/**
 * Each desk: its cloth's height, how much larger it is drawn once it leans, where the squared deck
 * rests, the fan's arc (its pivot lies beyond the far edge), a fanned card's size, the line the three
 * cards lie on, and their size against a full card.
 */
const SHAPES = {
    oval: { height: 500, center: 290, ring: 100, zoom: 1.16, deckY: 130, fan: { y: -56.5, radius: 160, spread: 35.5 }, fanCard: { width: 30, height: 52 }, slotY: 250, slotScale: 1, foot: 6 },
    square: { height: 360, center: 216, ring: 86, zoom: 1.03, deckY: 90, fan: { y: -348.12, radius: 410, spread: 20 }, fanCard: { width: 30, height: 52 }, slotY: 201.6, slotScale: 1, foot: 10 },
};

function build({ height, center, ring, zoom, deckY, fan, fanCard, slotY, slotScale, foot }) {
    const middle = STAGE_WIDTH / 2;
    const eye = Math.max(STAGE_WIDTH, height) / 1.2; // the CSS perspective, in design points
    const slot = { width: CARD.width * slotScale, height: CARD.height * slotScale };
    const slots = [90, 180, 270].map((x) => ({ x, y: slotY })); // past, present, future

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

export const LAYOUTS = Object.fromEntries(Object.entries(SHAPES).map(([shape, sizes]) => [shape, build(sizes)]));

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
