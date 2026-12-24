const W = 54;
const H = 92;
const at = (x, y) => `${(x * W).toFixed(2)} ${(y * H).toFixed(2)}`;

const PLATE = `M${at(0.15, 0.12)}Q${at(0.17, 0.24)} ${at(0.27, 0.3)}L${at(0.27, 0.54)}Q${at(0.27, 0.64)} ${at(0.15, 0.7)}Q${at(0.03, 0.64)} ${at(0.03, 0.54)}L${at(0.03, 0.3)}Q${at(0.13, 0.24)} ${at(0.15, 0.12)}Z`;
const ARM = `M${at(0.25, 0.47)}C${at(0.54, 0.52)} ${at(0.38, 0.05)} ${at(0.64, 0.1)}`;
const HOOK = `M${at(0.64, 0.1)}L${at(0.64, 0.2)}`;
const DOME = `M${at(0.49, 0.29)}Q${at(0.51, 0.19)} ${at(0.64, 0.18)}Q${at(0.77, 0.19)} ${at(0.79, 0.29)}Z`;
const BODY = `M${at(0.48, 0.315)}L${at(0.8, 0.315)}Q${at(0.87, 0.5)} ${at(0.76, 0.7)}L${at(0.52, 0.7)}Q${at(0.41, 0.5)} ${at(0.48, 0.315)}Z`;
const FINIAL = `M${at(0.56, 0.725)}L${at(0.72, 0.725)}L${at(0.64, 0.8)}Z`;
const DROP = `M${at(0.64, 0.8)}C${at(0.72, 0.88)} ${at(0.7, 0.96)} ${at(0.64, 0.96)}C${at(0.58, 0.96)} ${at(0.56, 0.88)} ${at(0.64, 0.8)}`;
const WINDOWS = [
    [0.545, 0.03],
    [0.64, 0.045],
    [0.735, 0.03],
]
    .map(([x, half]) => `M${at(x - half, 0.64)}L${at(x - half, 0.45)}Q${at(x - half, 0.4)} ${at(x, 0.39)}Q${at(x + half, 0.4)} ${at(x + half, 0.45)}L${at(x + half, 0.64)}Z`)
    .join('');
const STARS = [0.35, 0.67].flatMap((y) => [0.54, 0.59, 0.64, 0.69, 0.74].map((x) => [x * W, y * H]));

// Specks of light thrown through the lantern's cut-outs, as the app's `RoomGlow` places them.
const REACH = 113;
const SPECKS = Array.from({ length: 26 }, (_, index) => {
    const angle = (index * 137.5 * Math.PI) / 180;
    const along = 0.32 + 0.62 * ((index * 0.618) % 1);
    return { x: (REACH * along * Math.cos(angle)).toFixed(2), y: (REACH * along * Math.sin(angle)).toFixed(2), r: index % 3 === 0 ? 1.6 : 1.1, opacity: (0.55 * (1.1 - along)).toFixed(3) };
});

/** The app's Moroccan wall lantern (`WallLamp`) and its light. A real switch: a tap turns it on or off. */
export default function DeskLamp({ side, on, glow, look, label, onToggle }) {
    const id = (name) => `lamp-${side}-${name}`;

    return (
        <div className={`desk-lamp desk-lamp-${side}`}>
            <svg className="desk-lamp-glow" style={{ opacity: glow }} viewBox={`${-REACH} ${-REACH} ${REACH * 2} ${REACH * 2}`} aria-hidden="true">
                <defs>
                    <radialGradient id={id('glow')}>
                        <stop stopColor="#ffb347" stopOpacity="0.5" />
                        <stop offset="0.5" stopColor="#ffb347" stopOpacity="0.14" />
                        <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
                    </radialGradient>
                </defs>
                <circle r={REACH} fill={`url(#${id('glow')})`} />
                {SPECKS.map((speck, index) => (
                    <circle key={index} cx={speck.x} cy={speck.y} r={speck.r} fill="#f2d9a6" fillOpacity={speck.opacity} />
                ))}
            </svg>
            <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={onToggle}>
                <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
                    <defs>
                        <linearGradient id={id('brass')} gradientUnits="userSpaceOnUse" x1="0" y1={0.1 * H} x2={W} y2={0.9 * H}>
                            <stop stopColor={look.rimLight} />
                            <stop offset="0.5" stopColor={look.rim} />
                            <stop offset="1" stopColor={look.rim} />
                        </linearGradient>
                        <linearGradient id={id('glass')} gradientUnits="userSpaceOnUse" x1="0" y1={0.38 * H} x2="0" y2={0.66 * H}>
                            <stop stopColor={on ? '#fff4dc' : '#6e5d47'} />
                            <stop offset="0.5" stopColor={on ? '#f6cf92' : '#5c4d3b'} />
                            <stop offset="1" stopColor={on ? '#ffb347' : '#4a3e30'} />
                        </linearGradient>
                        <radialGradient id={id('jewel')} cx="0.35" cy="0.35" r="0.6">
                            <stop stopColor="#fff" />
                            <stop offset="0.5" stopColor={look.rimLight} />
                            <stop offset="1" stopColor={look.cloth} />
                        </radialGradient>
                        <linearGradient id={id('drop')} x1="0.2" y1="0" x2="0.8" y2="1">
                            <stop stopColor="#fff" stopOpacity={on ? 1 : 0.5} />
                            <stop offset="0.5" stopColor={look.rimLight} stopOpacity={on ? 0.85 : 0.45} />
                            <stop offset="1" stopColor={look.cloth} stopOpacity="0.6" />
                        </linearGradient>
                    </defs>
                    <g fill={`url(#${id('brass')})`}>
                        <path d={PLATE} stroke="#000" strokeOpacity="0.35" strokeWidth="0.8" />
                        <g fill="none" stroke={`url(#${id('brass')})`}>
                            <path d={ARM} strokeWidth="2.7" strokeLinecap="round" />
                            <circle cx={0.32 * W} cy={0.5 * H + 0.05 * W} r={0.05 * W} strokeWidth="1.9" />
                            {/* A straight line has no box for the gradient to fill in some browsers. */}
                            <path d={HOOK} stroke={look.rim} strokeWidth="1.2" />
                        </g>
                        <path d={DOME} />
                        <rect x={0.46 * W} y={0.285 * H} width={0.36 * W} height={0.03 * H} rx="1" />
                        <path d={BODY} />
                        <path d={BODY} fill="#000" fillOpacity="0.25" stroke="#000" strokeOpacity="0.35" strokeWidth="0.8" />
                        <rect x={0.51 * W} y={0.695 * H} width={0.26 * W} height={0.03 * H} rx="1" />
                        <path d={FINIAL} />
                    </g>
                    <circle cx={0.15 * W} cy={0.42 * H} r={0.06 * W} fill={`url(#${id('jewel')})`} />
                    <path d={WINDOWS} fill={`url(#${id('glass')})`} />
                    {STARS.map(([x, y]) => (
                        <circle key={`${x}-${y}`} cx={x} cy={y} r={0.018 * W} fill={on ? '#f2d9a6' : '#000'} fillOpacity={on ? 1 : 0.35} />
                    ))}
                    <path d={DROP} fill={`url(#${id('drop')})`} stroke="#fff" strokeOpacity="0.35" strokeWidth="0.6" />
                    <circle cx={0.635 * W} cy={0.86 * H + 0.02 * W} r={0.02 * W} fill="#fff" fillOpacity={on ? 1 : 0.4} />
                </svg>
            </button>
        </div>
    );
}
