import { useEffect, useState } from 'react';
import { burst, digitSparks } from './new-year-sparks';

/** The fireworks go by themselves when 7 January 2027 ends in Myanmar (UTC+6:30). After that this file can be deleted. */
const ENDS_AT = Date.parse('2027-01-08T00:00:00+06:30');

/** Where each one stands is in sections.css (`.firework-<name>`). */
const BURSTS = [
    { name: 'lead', color: 'green', ...burst(74, 18, 1) },
    { name: 'low', color: 'gold', ...burst(54, 14, 2) },
    { name: 'mid', color: 'mint', ...burst(38, 12, 3) },
    { name: 'corner', color: 'gold', ...burst(32, 12, 4) },
    { name: 'title', color: 'green', ...burst(24, 12, 5) },
];
const DIGITS = [2, 0, 2, 7].map((digit, i) => digitSparks(digit, 27 + i));

export function useNewYear() {
    // Off in the prerendered HTML, which may be read after they end.
    const [on, setOn] = useState(false);

    useEffect(() => {
        const left = ENDS_AT - Date.now();
        if (left <= 0) return undefined;
        setOn(true);
        const id = window.setTimeout(() => setOn(false), left);
        return () => window.clearTimeout(id);
    }, []);

    return on;
}

/** 2027, each digit opening out of sparks. */
export function NewYearDigits() {
    return (
        <div className="new-year-digits" role="img" aria-label="2027">
            {DIGITS.map((sparks, i) => (
                <svg key={i} viewBox="0 0 72 90" aria-hidden="true">
                    {sparks.map((spark) => (
                        <g key={spark.d}>
                            <path d={spark.d} opacity={spark.opacity} />
                            <circle cx={spark.x} cy={spark.y} r={spark.r} className={spark.bright ? 'is-bright' : undefined} />
                        </g>
                    ))}
                </svg>
            ))}
        </div>
    );
}

/** The bursts round the launch panel's words and buttons. Decoration only. */
export function NewYearBursts() {
    return BURSTS.map(({ name, color, radius, long, short }) => {
        const half = radius * 1.25;
        return (
            <svg key={name} className={`firework firework-${name} firework-${color}`} width={half * 2} height={half * 2} viewBox={`${-half} ${-half} ${half * 2} ${half * 2}`} aria-hidden="true">
                <radialGradient id={`firework-${name}`} gradientUnits="userSpaceOnUse" cx="0" cy="0" r={radius * 1.05}>
                    <stop offset="0.2" stopColor="currentColor" stopOpacity="0" />
                    <stop offset="1" stopColor="currentColor" />
                </radialGradient>
                <g fill="none" stroke={`url(#firework-${name})`} strokeWidth="1.6" strokeLinecap="round">
                    {[...long, ...short].map((ray) => (
                        <path key={ray.d} d={ray.d} />
                    ))}
                </g>
                {long.map((ray) => (
                    <circle key={ray.d} cx={ray.x} cy={ray.y} r={1.3 + radius / 90} className="firework-tip" />
                ))}
            </svg>
        );
    });
}
