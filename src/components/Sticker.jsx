import stickers from '../assets/feature-stickers.svg';

/** One of the sticker pictures in assets/feature-stickers.svg, by its `<symbol>` id. Its size is in styles/sections.css. */
export default function Sticker({ name }) {
    return (
        <svg className="feature-sticker" width="72" height="72" aria-hidden="true">
            <use href={`${stickers}#${name}`} />
        </svg>
    );
}
