import { mascotLook } from './mascot-look.js';

/**
 * One mascot for the pages written as plain HTML (beta, privacy, terms): the same art as components/Mascot.jsx.
 * Decoration only. Its parent must be positioned; `css` goes in the page's own <style>.
 */
export const mascotImg = (src) => {
    const look = Object.entries(mascotLook(src.match(/([a-z]+)\.webp$/)[1]));
    return `<img class="mascot" src="${src}" style="${look.map(([key, value]) => `${key}: ${value}`).join('; ')}" alt="" width="320" height="320" decoding="async" draggable="false" ontouchstart="" />`;
};

/** `x` and `y` are where its middle stands, `size` its width: each a CSS value. `move` is 'wave' or 'sway'. */
export const mascotCss = ({ x, y, size, phoneSize, phoneX = x, move }) => `
        .mascot { position: absolute; z-index: 1; left: ${x}; top: ${y}; width: ${size}; height: ${size}; transform: translate(-50%, -50%); transform-origin: 50% 92%; background: radial-gradient(34% 5% at 50% calc(var(--feet) - 1%), rgb(45 27 41 / 0.3), transparent), radial-gradient(closest-side, rgb(var(--tint) / 0.34), transparent); }
        @media (max-width: 600px) { .mascot { left: ${phoneX}; width: ${phoneSize}; height: ${phoneSize}; } }
        @media (prefers-reduced-motion: no-preference) {
            .mascot { animation: ${move === 'wave' ? 'mascot-wave 4s' : 'mascot-sway 5s'} ease-in-out infinite; }
            .mascot:hover { animation: mascot-cheer 0.9s cubic-bezier(0.3, 0.7, 0.3, 1) both; }
            .mascot:active { animation: mascot-squish 0.22s ease-out both; }
        }
        ${
            move === 'wave'
                ? '@keyframes mascot-wave { from, 50%, to { rotate: 0deg; translate: 0 0; } 8%, 24% { rotate: -7deg; } 16%, 32% { rotate: 7deg; } 40% { rotate: -3deg; } 75% { rotate: 0deg; translate: 0 -5px; } }'
                : '@keyframes mascot-sway { from, to { rotate: -2deg; } 50% { rotate: 2deg; } }'
        }
        @keyframes mascot-cheer { from { scale: 1; rotate: 0deg; translate: 0 0; } 15% { scale: 1.12 0.88; rotate: 0deg; translate: 0 0; } 38% { scale: 1.1 1.16; rotate: -10deg; translate: 0 -8px; } 58% { scale: 1.14 1.08; rotate: 9deg; translate: 0 0; } 78% { scale: 1.1 1.12; rotate: -5deg; translate: 0 -3px; } to { scale: 1.08; rotate: 0deg; translate: 0 0; } }
        @keyframes mascot-squish { to { scale: 1.18 0.8; } }`;
