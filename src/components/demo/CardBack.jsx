import { CARD_BACKS } from './demo-stars';

const CORNERS = ['15 15', '77 15', '15 123', '77 123'];

/** The back of a card on Home: a moon in the middle of its own constellation. */
export default function CardBack({ name }) {
    const { line, stars } = CARD_BACKS[name];
    const glow = `card-glow-${name}`;

    return (
        <svg viewBox="0 0 92 138" aria-hidden="true">
            <defs>
                <radialGradient id={glow}>
                    <stop stopColor="#daf7dc" stopOpacity=".18" />
                    <stop offset="1" stopColor="#daf7dc" stopOpacity="0" />
                </radialGradient>
            </defs>
            <rect width="92" height="138" fill="#42273b" />
            <rect width="92" height="138" fill={`url(#${glow})`} />
            <path d={`M${line}`} fill="none" stroke="#daf7dc" strokeOpacity=".28" strokeWidth=".6" />
            {stars.map(([x, y, r, green], i) => (
                <circle key={i} cx={x} cy={y} r={r} fill={green ? '#9ee493' : '#daf7dc'} opacity=".7" />
            ))}
            <rect x="7" y="7" width="78" height="124" rx="12" fill="none" stroke="#daf7dc" strokeOpacity=".35" strokeWidth=".8" />
            {CORNERS.map((at) => (
                <path key={at} transform={`translate(${at})`} d="M0-3.5C.4-1.2 1.2-.4 3.5 0 1.2.4.4 1.2 0 3.5-.4 1.2-1.2.4-3.5 0-1.2-.4-.4-1.2 0-3.5Z" fill="#9ee493" />
            ))}
            <circle cx="46" cy="69" r="31" fill="none" stroke="#daf7dc" strokeOpacity=".55" />
            <circle cx="46" cy="69" r="25" fill="none" stroke="#9ee493" strokeOpacity=".7" strokeDasharray="2 4" />
            <circle cx="46" cy="69" r="20" fill="#42273b" stroke="#daf7dc" strokeOpacity=".3" strokeWidth=".6" />
            <path d="M49.5 56.5a13 13 0 1 0 9 14.5 10.5 10.5 0 1 1-9-14.5Z" fill="#daf7dc" />
            <circle cx="55" cy="78" r="3" fill="#9ee493" />
        </svg>
    );
}
