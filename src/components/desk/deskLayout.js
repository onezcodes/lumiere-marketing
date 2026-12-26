// Where the cards go on the Tarot Desk. Everything is in design points measured from the middle of the
// table's far edge: `x` to the right, `y` toward the visitor. desk.css sizes the table itself and sets `--u`,
// the length of one point: a phone's scene is 390 points wide and a laptop's 1440.
export const DECK_COUNT = 78;
const RAD = Math.PI / 180;
// How many cards can be drawn, and each place's name (`tarot.places` in the copy) in draw order: the
// app's spreads (`TarotDraws::SPREADS`), without its second three-card one.
export const SPREADS = {
    1: ['answer'],
    3: ['past', 'present', 'future'],
    5: ['present', 'challenge', 'past', 'future', 'outcome'],
    7: ['past', 'present', 'near_future', 'you', 'others', 'obstacle', 'outcome'],
};

/** Rows of cards `width` wide: `counts` cards in each row, `top` where the first starts, `gap` between cards and `down` between rows. */
const rows = (width, top, gap, counts, down = 0) => ({ width, top, gap, counts, down });

/**
 * Each table, on a phone and on a laptop. The fan hangs from a point beyond the far edge: `y` is its middle
 * card's middle, `radius` how far the cards hang and `spread` the degrees to its ends. `split` is how far the
 * deck's halves part in a shuffle. `ring` is the circle the cards take while they speak. `draw` has the
 * places for each number of cards while drawing, and `shown` where the cards go once turned, when that differs.
 */
const TABLES = {
    phone: {
        card: { width: 74, height: 127 }, // what every card is drawn at, before scaling
        square: {
            fan: { y: 75, radius: 280, spread: 23, width: 34, lift: 13 },
            split: 62,
            ring: { y: 116, radius: 66, width: 44 },
            draw: { 1: rows(54, 110, 0, [1]), 3: rows(54, 110, 28, [3]), 5: rows(46, 116, 14, [5]), 7: rows(36, 124, 7, [7]) },
            shown: { 1: rows(84, 26, 0, [1]), 3: rows(65, 28, 33.5, [3]), 5: rows(52, 22, 24, [3, 2], 10), 7: rows(52, 22, 14, [4, 3], 10) },
        },
        oval: {
            fan: { y: 118, radius: 200, spread: 35, width: 34, lift: 13 },
            split: 62,
            ring: { y: 181, radius: 98, width: 54 },
            draw: { 1: rows(62, 162, 0, [1]), 3: rows(62, 162, 26, [3]), 5: rows(50, 170, 11, [5]), 7: rows(44, 158, 12, [4, 3], 8) },
            shown: { 1: rows(110, 66, 0, [1]), 3: rows(68, 90, 28.5, [3]), 5: rows(62, 70, 14, [3, 2], 12), 7: rows(54, 34, 16, [2, 3, 2], 8) },
        },
    },
    laptop: {
        card: { width: 150, height: 257.4 },
        square: {
            fan: { y: 151, radius: 1110, spread: 20, width: 70, lift: 22 },
            split: 130,
            ring: { y: 325, radius: 185, width: 104 },
            draw: { 1: rows(150, 226, 0, [1]), 3: rows(150, 226, 44, [3]), 5: rows(130, 236, 34, [5]), 7: rows(110, 246, 26, [7]) },
            shown: { 1: rows(126, 226, 0, [1]), 3: rows(126, 226, 68, [3]), 5: rows(120, 236, 44, [5]), 7: rows(104, 246, 32, [7]) },
            keepsFan: true, // there is room for the rest of the deck beside the turned cards
        },
        oval: {
            fan: { y: 211, radius: 600, spread: 32, width: 60, lift: 22 },
            split: 112,
            ring: { y: 325, radius: 185, width: 104 },
            draw: { 1: rows(120, 275, 0, [1]), 3: rows(120, 275, 40, [3]), 5: rows(112, 279, 28, [5]), 7: rows(96, 283, 22, [7]) },
            shown: { 1: rows(150, 150, 0, [1]), 3: rows(138, 155, 46, [3]), 5: rows(134, 168, 34, [5]), 7: rows(114, 186, 24, [7]) },
        },
    },
};

function build(card, table, count) {
    const { fan, ring, split, keepsFan = false } = table;
    const tall = (width) => (width * card.height) / card.width;
    const pivot = fan.y - fan.radius; // where the fan hangs from
    const each = (2 * fan.spread) / (DECK_COUNT - 1);

    /** Each place's middle and size, row by row. */
    function slots({ width, top, gap, counts, down }) {
        const height = tall(width);
        return counts.flatMap((inRow, row) =>
            Array.from({ length: inRow }, (_, at) => ({
                x: (at - (inRow - 1) / 2) * (width + gap),
                y: top + row * (height + down) + height / 2,
                width,
                height,
                scale: width / card.width,
                pitch: width + gap,
            })),
        );
    }

    /**
     * The middle and tilt of the card in `seat` (0 to 77, left to right), `lifted` toward the visitor. `gap`
     * is the seat of a card on its way home: the ones beside it lean away to let it in.
     */
    function fanned(seat, { lifted = 0, gap = null } = {}) {
        const away = gap === null ? 0 : seat - gap;
        const lean = away ? Math.sign(away) * each * 3 * Math.min(1, Math.max(0, 1 - (Math.abs(away) - 1) / 9)) : 0;
        const degrees = (seat - (DECK_COUNT - 1) / 2) * each + lean;
        const reach = fan.radius + lifted;
        return { x: reach * Math.sin(degrees * RAD), y: pivot + reach * Math.cos(degrees * RAD), degrees: -degrees, scale: fan.width / card.width };
    }

    /** A card in the squared deck; `x`, `y` and `degrees` move and tilt it. */
    const inDeck = (index, { x = 0, y = 0, degrees = 0 } = {}) => {
        const from = index - (DECK_COUNT - 1) / 2;
        return { x: x + from * 0.12, y: fan.y + y - from * 0.1, degrees, scale: fan.width / card.width };
    };

    /** Whether a point is on the fan. */
    function isOnFan({ x, y }) {
        const distance = Math.hypot(x, y - pivot);
        const angle = Math.atan2(x, y - pivot) / RAD;
        return Math.abs(distance - fan.radius) <= tall(fan.width) / 2 + fan.lift && Math.abs(angle) <= fan.spread + 4;
    }

    /** The card in the fan at a point, or the nearest one, or null. `seats` has each card's seat. */
    function fanIndexAt({ x, y }, drawn, seats) {
        // Each card covers all of the one before but its left edge, so the card under a point is the last one whose left edge it is past.
        const angle = Math.atan2(x, Math.max(1, y - pivot)) / RAD + Math.atan2(fan.width / 2, fan.radius) / RAD;
        const at = angle / each + (DECK_COUNT - 1) / 2;
        const left = seats.map((_, index) => index).filter((index) => !drawn.has(index));
        return left.filter((index) => seats[index] <= at).pop() ?? left[0] ?? null;
    }

    const draw = slots(table.draw[count]);
    const end = fanned(0);
    const half = Math.abs(end.x) + tall(fan.width) / 2;
    const far = end.y - tall(fan.width) / 2;

    return {
        card,
        keepsFan,
        draw,
        shown: table.shown[count] ? slots(table.shown[count]) : draw,
        split,
        ring: { ...ring, radius: count === 1 ? 0 : ring.radius, scale: ring.width / card.width },
        lift: fan.lift,
        home: tall(fan.width) * 0.8, // how far below its place a card waits to slide in
        fanBox: { x: -half, y: far, width: half * 2, height: fan.y + tall(fan.width) / 2 + fan.lift - far },
        fanned,
        inDeck,
        isOnFan,
        fanIndexAt,
    };
}

/** Each card's seat in the fan (0 to 77). The cards left in it always share it evenly, so nothing shows where a drawn or returned card was. */
export function seatsOf(drawn) {
    const step = (DECK_COUNT - 1) / (DECK_COUNT - drawn.size - 1);
    let next = 0;
    return Array.from({ length: DECK_COUNT }, (_, index) => (drawn.has(index) ? next : next++) * step);
}

/** `LAYOUTS[phone | laptop][shape][number of cards]` */
export const LAYOUTS = Object.fromEntries(
    Object.entries(TABLES).map(([screen, { card, ...tables }]) => [
        screen,
        Object.fromEntries(Object.entries(tables).map(([shape, table]) => [shape, Object.fromEntries(Object.keys(SPREADS).map((count) => [count, build(card, table, Number(count))]))])),
    ]),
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
