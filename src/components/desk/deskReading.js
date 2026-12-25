// The app's prepared summary (TarotDraws::summary). A lone card has no patterns.
const TONES = { yes: 'bright', maybe: 'mixed', no: 'hard' };

const suitOf = (card) => card.image.split('-')[0]; // major, wands, cups, swords, pentacles
const rankOf = (card) => Number(card.image.split('-')[1]); // 1 = ace, 11–14 = court

/** `drawn`: [{ card, reversed }] in place order; `texts`: desk.json. */
export function readDesk(topic, drawn, texts) {
    const last = drawn[drawn.length - 1];
    let tone = TONES[last.card.verdict];
    if (last.reversed) {
        tone = tone === 'bright' ? 'mixed' : 'hard';
    }

    const minors = drawn.filter(({ card }) => suitOf(card) !== 'major');
    const majors = drawn.length - minors.length;
    const reversed = drawn.filter((item) => item.reversed).length;
    const courts = minors.filter(({ card }) => rankOf(card) >= 11).length;
    const aces = minors.filter(({ card }) => rankOf(card) === 1).length;

    const patterns = [];
    const add = (key) => patterns.push({ key, ...texts.patterns[key] });

    const counts = Object.keys(texts.suits).map((suit) => [suit, minors.filter(({ card }) => suitOf(card) === suit).length]);
    const most = Math.max(...counts.map(([, count]) => count));
    const leading = counts.filter(([, count]) => count === most);
    const isSpread = drawn.length >= 3;
    if (isSpread && most >= 2 && leading.length === 1) {
        const [suit] = leading[0];
        patterns.push({ key: suit, chip: `${suit[0].toUpperCase()}${suit.slice(1)} · ${most}`, line: texts.suits[suit][topic] });
    }
    if (isSpread && majors * 2 >= drawn.length) add('majors');
    if (isSpread && reversed === 0) add('all_upright');
    if (isSpread && reversed * 2 >= drawn.length) add('reversed');
    if (courts >= 2) add('courts');
    if (aces >= 2) add('aces');

    return {
        tone,
        headline: texts.headlines[topic][tone],
        patterns,
        cards: drawn.map(({ card, reversed: isReversed }) => texts[isReversed ? 'reversed' : 'upright'][card.id]),
    };
}

/** A fair random whole number from 0 up to (not including) `limit`. */
function randomBelow(limit) {
    const range = 2 ** 32;
    const fair = range - (range % limit);
    const value = new Uint32Array(1);
    do {
        crypto.getRandomValues(value);
    } while (value[0] >= fair);

    return value[0] % limit;
}

export function shuffled(items) {
    const result = [...items];
    for (let index = result.length - 1; index > 0; index -= 1) {
        const other = randomBelow(index + 1);
        [result[index], result[other]] = [result[other], result[index]];
    }
    return result;
}

/** A shuffled deck with about one card in four reversed. */
export const dealDeck = (deck) => shuffled(deck).map((card) => ({ card, reversed: randomBelow(4) === 0 }));

export const pickRandom = (items) => items[randomBelow(items.length)];
