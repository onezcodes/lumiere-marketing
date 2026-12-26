// Specks of light thrown around the lantern, as the app's `RoomGlow` places them.
const REACH = 113;
const SPECKS = Array.from({ length: 26 }, (_, index) => {
    const angle = (index * 137.5 * Math.PI) / 180;
    const along = 0.32 + 0.62 * ((index * 0.618) % 1);
    return { x: (REACH * along * Math.cos(angle)).toFixed(2), y: (REACH * along * Math.sin(angle)).toFixed(2), r: index % 3 === 0 ? 1.6 : 1.1, opacity: (0.55 * (1.1 - along)).toFixed(3) };
});

/** A brass wall lantern with a candle in it, and its light. A real switch: a tap turns it on or off. */
export default function DeskLamp({ side, on, glow, label, onToggle }) {
    const id = (name) => `lamp-${side}-${name}`;
    const paint = (name) => `url(#${id(name)})`;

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
                <circle r={REACH} fill={paint('glow')} />
                {SPECKS.map((speck, index) => (
                    <circle key={index} cx={speck.x} cy={speck.y} r={speck.r} fill="#f2d9a6" fillOpacity={speck.opacity} />
                ))}
            </svg>
            <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={onToggle}>
                <svg viewBox="0 0 54 92" aria-hidden="true">
                    <defs>
                        <linearGradient id={id('brass')}>
                            <stop stopColor="#8a5a10" />
                            <stop stopColor="#f3cf4f" offset="0.2" />
                            <stop stopColor="#fff4b8" offset="0.34" />
                            <stop stopColor="#e5b81e" offset="0.56" />
                            <stop stopColor="#9a6a12" offset="1" />
                        </linearGradient>
                        <linearGradient id={id('ledge')} x2="0" y2="1">
                            <stop stopColor="#fff2a8" />
                            <stop stopColor="#e9bf2c" offset="0.4" />
                            <stop stopColor="#94650f" offset="1" />
                        </linearGradient>
                        <linearGradient id={id('arm')} gradientUnits="userSpaceOnUse" x1="12" y1="11" x2="24" y2="43">
                            <stop stopColor="#ffe98a" />
                            <stop stopColor="#e5b81e" offset="0.5" />
                            <stop stopColor="#a8740f" offset="1" />
                        </linearGradient>
                        <radialGradient id={id('glass')} gradientUnits="userSpaceOnUse" cx="34.55" cy="50" r="22">
                            <stop stopColor={on ? '#fffbe8' : '#6d5560'} />
                            <stop stopColor={on ? '#ffe3a0' : '#5f4957'} offset="0.28" />
                            <stop stopColor={on ? '#f8a94a' : '#4c3848'} offset="0.66" />
                            <stop stopColor={on ? '#b4602a' : '#38283a'} offset="1" />
                        </radialGradient>
                        <linearGradient id={id('flame')} x2="0" y2="1">
                            <stop stopColor="#ffb13d" />
                            <stop stopColor="#fff3b0" offset="0.5" />
                            <stop stopColor="#ffffff" offset="1" />
                        </linearGradient>
                        <linearGradient id={id('panel')} x2="0" y2="1">
                            <stop stopColor="#5a3350" />
                            <stop stopColor="#2d1729" offset="1" />
                        </linearGradient>
                    </defs>
                    <g stroke="#4a2c08" strokeOpacity="0.75" strokeWidth="0.6" strokeLinejoin="round">
                        <path d="M5.9 14.4H10.3V17H13.6V20.2H14.8V57H13.6V60.2H10.3V62.8H5.9V60.2H2.6V57H1.4V20.2H2.6V17H5.9Z" fill={paint('brass')} />
                        <path d="M4.4 21.4H11.8V55.8H4.4Z" fill={paint('panel')} />
                    </g>
                    <path d="M8.1 24V34.4M8.1 48.8V53.2" stroke="#e5b81e" strokeWidth="0.7" strokeLinecap="round" />
                    <path
                        d="M8.1 40.2H12.6C17.2 40.2 19.2 36.5 19.2 30V22C19.2 14 22 9.8 27.6 9.8C33 9.8 35.9 11.6 35.9 15H33.2C33.2 13.2 31.4 12.5 27.6 12.5C23.6 12.5 21.9 15.6 21.9 22V30C21.9 38.5 18.6 42.9 12.6 42.9H8.1Z"
                        fill={paint('arm')}
                        stroke="#4a2c08"
                        strokeOpacity="0.75"
                        strokeWidth="0.6"
                        strokeLinejoin="round"
                    />
                    <path
                        d="M13.6 41C18.2 40.8 20 36.8 20 30V22C20 14.4 22.6 10.6 27.6 10.6C31.4 10.6 33.8 11.4 34.8 13"
                        fill="none"
                        stroke="#fff6c4"
                        strokeOpacity="0.8"
                        strokeWidth="0.6"
                        strokeLinecap="round"
                    />
                    <g stroke="#4a2c08" strokeOpacity="0.6" strokeWidth="0.4">
                        <path d="M8.1 36.9L4.4 41.6H8.1Z" fill="#fff6c4" />
                        <path d="M8.1 36.9L11.8 41.6H8.1Z" fill="#f5d547" />
                        <path d="M4.4 41.6L8.1 46.3V41.6Z" fill="#dba81c" />
                        <path d="M11.8 41.6L8.1 46.3V41.6Z" fill="#93630d" />
                    </g>
                    <rect x="33.35" y="13.4" width="2.4" height="3.4" rx="1.2" fill="none" stroke="#e5b81e" strokeWidth="0.9" />
                    <g stroke="#4a2c08" strokeOpacity="0.75" strokeWidth="0.6" strokeLinejoin="round">
                        <path d="M32.1 16.2H37V18.6H32.1Z" fill={paint('brass')} />
                        <path d="M30.6 18.6H38.5L45.6 25.4H23.5Z" fill={paint('brass')} />
                        <path d="M21.6 25.4H47.5V28.6H21.6Z" fill={paint('ledge')} />
                    </g>
                    <rect x="24.6" y="28.6" width="19.9" height="35" fill={paint('glass')} />
                    <path d="M32.3 63.6V54.6H36.8V63.6Z" fill="#fff7ea" />
                    <path d="M32.3 56.2Q33.4 57.6 33.5 55.6H36.8V54.6H32.3Z" fill="#fff" fillOpacity="0.9" />
                    {on ? (
                        <path d="M34.55 44.4Q38.3 49.4 36.9 52.2Q36 54 34.55 54Q33.1 54 32.2 52.2Q30.8 49.4 34.55 44.4Z" fill={paint('flame')} />
                    ) : (
                        <path d="M34.55 54.6V51.8" stroke="#38283a" strokeWidth="0.9" strokeLinecap="round" />
                    )}
                    <path d="M26 40.4L32 28.6H36.4L26 49.2Z" fill="#fff" fillOpacity="0.28" />
                    <path d="M39.4 63.6L43.8 54.8V60.6L42.3 63.6Z" fill="#fff" fillOpacity="0.2" />
                    <path d="M24.6 37.6H44.5M34.55 28.6V37.6M24.6 58.8H31.6M37.5 58.8H44.5" stroke="#6b430c" strokeWidth="1.5" />
                    <path d="M24.6 37.4H44.5M34.4 28.6V37.4M24.6 58.6H31.6M37.5 58.6H44.5" stroke="#f0c838" strokeWidth="0.8" />
                    <path
                        d="M34.55 32.2Q35.3 36.9 40 37.6Q35.3 38.3 34.55 43Q33.8 38.3 29.1 37.6Q33.8 36.9 34.55 32.2Z"
                        fill={on ? '#ffe26a' : '#b98f2a'}
                        stroke="#6b430c"
                        strokeWidth="0.7"
                        strokeLinejoin="round"
                    />
                    <g stroke="#4a2c08" strokeOpacity="0.75" strokeWidth="0.6" strokeLinejoin="round">
                        <path d="M22.8 28.6H25.6V63.6H22.8Z" fill={paint('brass')} />
                        <path d="M43.5 28.6H46.3V63.6H43.5Z" fill={paint('brass')} />
                        <path d="M21.6 63.6H47.5V66.8H21.6Z" fill={paint('ledge')} />
                        <path d="M25.2 66.8H43.9L39.6 71.4H29.5Z" fill={paint('brass')} />
                        <path d="M32.1 71.4H37V73.6H32.1Z" fill={paint('brass')} />
                    </g>
                    <path d="M34.55 73.6V76" stroke="#e5b81e" strokeWidth="0.9" />
                    <g stroke="#4a2c08" strokeOpacity="0.6" strokeWidth="0.4">
                        <path d="M34.55 75.8L31.15 80.8H34.55Z" fill="#fff6c4" />
                        <path d="M34.55 75.8L37.95 80.8H34.55Z" fill="#f5d547" />
                        <path d="M31.15 80.8L34.55 85.8V80.8Z" fill="#dba81c" />
                        <path d="M37.95 80.8L34.55 85.8V80.8Z" fill="#93630d" />
                    </g>
                    <path d="M22.4 26.2H46.6M22.4 64.4H46.6" stroke="#fff8d0" strokeOpacity="0.75" strokeWidth="0.5" />
                </svg>
            </button>
        </div>
    );
}
