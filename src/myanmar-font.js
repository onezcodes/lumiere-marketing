const RANGE = 'U+1000-109F, U+200B-200D, U+25CC, U+A9E0-A9FE, U+AA60-AA7F';

const face = (file, weight) => `@font-face { font-family: 'Z06-Walone'; src: url('/fonts/${file}.woff2') format('woff2'); font-weight: ${weight}; font-display: swap; unicode-range: ${RANGE}; }`;

/** The app's Burmese face, for the standalone pages (beta, legal). The site's own copy is in styles/tokens.css. */
export const MYANMAR_FACES = `${face('walone-regular', '100 500')}\n        ${face('walone-bold', '600 900')}`;

/** For the head of a page in Burmese, so its first paint has the right letters. */
export const MYANMAR_PRELOADS = ['walone-regular', 'walone-bold'].map((file) => `<link rel="preload" href="/fonts/${file}.woff2" as="font" type="font/woff2" crossorigin />`);

/**
 * Burmese has no spaces between words, and browsers guess where one ends, often wrongly. The copy
 * puts spaces between phrases, so lines break only there (Phrase.jsx does this on the site). A phrase
 * wider than its box still breaks.
 */
export const PHRASE_CSS = '.phrase { display: inline-block; max-width: 100%; }';

export const keepPhrases = (html) => {
    const wrap = (text) => text.replace(/(<[^>]*>)|([^\s<]*[\u1000-\u109f][^\s<]*)/g, (part, markup, word) => markup ?? `<span class="phrase">${word}</span>`);
    // Only running text: a button's own parts are laid out by its row.
    return html.replace(/<(p|li|h1)([^>]*)>([\s\S]*?)<\/\1>|<span>([^<]*)<\/span>/g, (whole, tag, attributes, inner, plain) =>
        tag ? `<${tag}${attributes}>${wrap(inner)}</${tag}>` : `<span>${wrap(plain)}</span>`,
    );
};
