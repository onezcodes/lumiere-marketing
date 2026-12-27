import { useEffect } from 'react';
import { asset } from '../../version';

const POSES = ['wave', 'calm', 'holding', 'gasp', 'asleep'];

/** Lumi behind the table. Decoration only: it never says whether a card is good or bad. */
export default function DeskLumi({ pose, shuffling, nodeRef }) {
    // The first picture paints with the page; the others wait until it has settled.
    useEffect(() => {
        const timer = window.setTimeout(() => {
            POSES.slice(1).forEach((name) => {
                new Image().src = asset(`/lumi/${name}.webp`);
            });
        }, 1500);

        return () => window.clearTimeout(timer);
    }, []);

    return (
        <div className="desk-lumi" ref={nodeRef} aria-hidden="true">
            <div className="desk-lumi-lean">
                <img src={asset(`/lumi/${pose}.webp`)} alt="" width="320" height="320" />
                {shuffling && Array.from({ length: 6 }, (_, index) => <span key={index} className="desk-juggled" style={{ animationDelay: `${index * -160}ms` }} />)}
                {pose === 'asleep' && <span className="desk-zz">zz</span>}
            </div>
        </div>
    );
}
