import { useEffect, useState } from 'react';
import { useLanguage } from '../i18n';
import LaunchList from './LaunchList';
import Phrase from './Phrase';

/** 1 January 2027, 09:00 Myanmar time (Asia/Yangon, UTC+6:30). */
const LAUNCH_AT = Date.parse('2027-01-01T09:00:00+06:30');

const MY_DIGITS = '၀၁၂၃၄၅၆၇၈၉';

function timeUntilLaunch(now = Date.now()) {
    const remaining = Math.max(0, LAUNCH_AT - now);
    const totalSeconds = Math.floor(remaining / 1000);

    return {
        days: Math.floor(totalSeconds / 86400),
        hours: Math.floor((totalSeconds % 86400) / 3600),
        minutes: Math.floor((totalSeconds % 3600) / 60),
        seconds: totalSeconds % 60,
    };
}

function digits(value, lang) {
    const text = String(value).padStart(2, '0');
    return lang === 'my' ? text.replace(/\d/g, (digit) => MY_DIGITS[digit]) : text;
}

/** On the dev server, `/?launched` shows the page as it will be after the countdown. */
const PREVIEW_LAUNCHED = import.meta.env.DEV && typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('launched');

/** Whether Lumière has opened. False at first, like the prerendered HTML; flips by itself at zero. */
export function useLaunched() {
    const [launched, setLaunched] = useState(false);

    useEffect(() => {
        const check = () => setLaunched(PREVIEW_LAUNCHED || Date.now() >= LAUNCH_AT);
        check();
        // Setting the same value again doesn't redraw anything.
        const id = window.setInterval(check, 1000);
        return () => window.clearInterval(id);
    }, []);

    return launched;
}

const UNITS = ['days', 'hours', 'minutes', 'seconds'];

/** `live` is what takes its place once Lumière has opened. */
export default function Countdown({ live }) {
    const { copy, lang } = useLanguage();
    const { countdown } = copy;
    const [time, setTime] = useState(null);
    const launched = useLaunched();

    useEffect(() => {
        const tick = () => setTime(timeUntilLaunch());
        tick();
        const id = window.setInterval(tick, 1000);
        return () => window.clearInterval(id);
    }, []);

    if (launched) {
        return live ?? <p className="countdown countdown-live">{countdown.live}</p>;
    }

    return (
        <div className={`countdown${time ? '' : ' countdown-pending'}`} role="timer" aria-label={`${countdown.label}, ${countdown.zone}`}>
            <p className="countdown-label">
                <Phrase text={countdown.label} />
                <span className="countdown-zone">
                    <Phrase text={countdown.zone} />
                </span>
            </p>
            <div className="countdown-units" aria-hidden={time ? undefined : true}>
                {UNITS.map((key) => (
                    <div className="countdown-unit" key={key}>
                        <span className="countdown-value">{time ? digits(time[key], lang) : '00'}</span>
                        <span className="countdown-name">{countdown[key]}</span>
                    </div>
                ))}
            </div>
            <LaunchList />
        </div>
    );
}
