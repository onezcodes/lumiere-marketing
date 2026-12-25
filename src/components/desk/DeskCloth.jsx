import { outline } from './deskLayout';

/**
 * The table in its shape and look: cloth, gold rim, and each lit
 * lamp's pool of light. `glow` is how brightly each lamp shines; `day` how light the room is. `id` keeps
 * the gradients of two tables on one page apart.
 */
export default function DeskCloth({ id = 'desk', shape, look, width = 360, height, glow = { left: 0, right: 0 }, day = 1 }) {
    const edge = outline(shape, width, height);
    const dark = (1 - day) * (0.18 + 0.14 * (1 - (glow.left + glow.right) / 2));

    return (
        <svg className="desk-cloth" viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
            <defs>
                <radialGradient id={`${id}-cloth`} gradientUnits="userSpaceOnUse" cx={width / 2} cy={height * 0.4} r={height * 0.62}>
                    <stop stopColor={look.clothLight} />
                    <stop offset="0.5" stopColor={look.cloth} />
                    <stop offset="1" stopColor={look.clothDeep} />
                </radialGradient>
                {['left', 'right'].map((side) => (
                    <radialGradient key={side} id={`${id}-${side}`} gradientUnits="userSpaceOnUse" cx={width * (side === 'left' ? 0.12 : 0.88)} cy={height * 0.06} r={width / 2}>
                        <stop stopColor="#ffb347" stopOpacity="0.3" />
                        <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
                    </radialGradient>
                ))}
                <clipPath id={`${id}-edge`}>
                    <path d={edge} />
                </clipPath>
                <filter id={`${id}-shade`} x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="8" />
                </filter>
                <filter id={`${id}-shadow`} x="-30%" y="-30%" width="160%" height="170%">
                    <feGaussianBlur stdDeviation="12" />
                </filter>
            </defs>
            <path d={edge} transform="translate(0 18)" fill="#000" fillOpacity="0.6" filter={`url(#${id}-shadow)`} />
            <path d={edge} fill={`url(#${id}-cloth)`} />
            <g clipPath={`url(#${id}-edge)`}>
                <path d={edge} fill="none" stroke="#000" strokeOpacity="0.4" strokeWidth="22" filter={`url(#${id}-shade)`} />
            </g>
            <path d={edge} fill="#000" fillOpacity={dark} />
            <path d={edge} fill="#fff" fillOpacity={0.05 * day} />
            {['left', 'right'].map((side) => (
                <path key={side} className="desk-pool" d={edge} fill={`url(#${id}-${side})`} opacity={glow[side]} />
            ))}
            <g fill="none">
                <path className="desk-rim" pathLength="1" d={outline(shape, width, height, 2)} stroke={look.rim} strokeWidth="2.5" />
                <path d={outline(shape, width, height, 12)} stroke={look.rim} strokeOpacity="0.35" />
            </g>
        </svg>
    );
}
