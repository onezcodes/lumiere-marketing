import { mascotLook } from '../mascot-look';
import { asset } from '../version';

/** How each one moves while idle (styles/mascots.css). Lumi's poses are the app's own, as at the Tarot Desk. */
const MOTIONS = {
    aries: 'hop',
    taurus: 'sway',
    gemini: 'float',
    cancer: 'drift',
    leo: 'hop',
    virgo: 'sway',
    libra: 'float',
    scorpio: 'drift',
    sagittarius: 'hop',
    capricorn: 'sway',
    aquarius: 'float',
    pisces: 'drift',
    wave: 'wave',
    calm: 'sway',
    holding: 'sway',
    gasp: 'sway',
    asleep: 'breathe',
};
const LUMI = new Set(['wave', 'calm', 'holding', 'gasp', 'asleep']);
const NAMES = Object.keys(MOTIONS);

/**
 * Lumi or one of the twelve zodiac mascots, as a sticker over the page. Decoration only, so it has no alt text.
 * `spot` names where it stands: its place and size are in styles/mascots.css, and its parent must be positioned.
 * `small` fetches the 96px picture. Each starts at its own point in the movement, so they don't move in step.
 */
export default function Mascot({ name, spot = '', small = false, eager = false, style }) {
    const src = asset(LUMI.has(name) ? `/lumi/${name}.webp` : `/zodiac/${name}${small ? '-96' : ''}.webp`);

    return (
        <img
            className={`mascot mascot-${MOTIONS[name]} ${spot}`.trim()}
            src={src}
            alt=""
            width={small ? 96 : 320}
            height={small ? 96 : 320}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            draggable="false"
            style={{ '--beat': `${(NAMES.indexOf(name) * -0.7).toFixed(1)}s`, ...mascotLook(name), ...style }}
        />
    );
}
