import { NIGHTS } from './demo-stars';

/** The stars on a dark panel of the app. */
export default function NightSky({ name }) {
    return (
        <svg className="ap-stars" aria-hidden="true">
            {NIGHTS[name].map(([x, y, r, green], i) => (
                <circle key={i} cx={x} cy={y} r={r} fill={green ? '#9ee493' : '#daf7dc'} opacity={green ? 0.9 : 0.45} />
            ))}
        </svg>
    );
}
