import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../i18n';
import PhoneFrame from './PhoneFrame';

const STAY = 4500; // ms each screen stays in front

/**
 * Two overlapping phones that keep taking turns in front while they are on screen, so both can be read. A tap swaps them
 * at once, and the turns go on from there. They wait under a mouse or keyboard focus. With `prefers-reduced-motion` they
 * only swap on a tap.
 */
export default function PhonePair({ screens, alts, eager = false }) {
    const { copy } = useLanguage();
    const button = useRef(null);
    const [front, setFront] = useState(0);
    const [moved, setMoved] = useState(false);
    const [seen, setSeen] = useState(false);
    const [held, setHeld] = useState(false);

    const swap = () => {
        setMoved(true);
        setFront((current) => 1 - current);
    };

    useEffect(() => {
        if (!('IntersectionObserver' in window)) {
            return undefined;
        }
        const observer = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.4 });
        observer.observe(button.current);

        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!seen || held || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return undefined;
        }
        const timer = setInterval(() => !document.hidden && swap(), STAY);

        return () => clearInterval(timer);
        // `front` starts the wait again after a tap, so the chosen screen gets its full turn.
    }, [seen, held, front]);

    return (
        <>
            {screens.map((screen, index) => (
                <PhoneFrame key={screen} screen={screen} alt={alts[index]} eager={eager} className={`${index === front ? 'is-front' : 'is-back'} ${moved ? 'has-moved' : ''}`} />
            ))}
            <button
                ref={button}
                type="button"
                className="phone-pair-swap"
                aria-label={copy.phone.swap}
                onClick={swap}
                onPointerEnter={(event) => event.pointerType === 'mouse' && setHeld(true)}
                onPointerLeave={() => setHeld(false)}
                onFocus={(event) => event.target.matches(':focus-visible') && setHeld(true)}
                onBlur={() => setHeld(false)}
            />
        </>
    );
}
