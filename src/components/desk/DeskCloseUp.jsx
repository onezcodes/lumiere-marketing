import { useEffect, useRef } from 'react';
import Phrase from '../Phrase';

/** A turned card lifted up to look at (the app's `TarotCardCloseUp`). A tap anywhere, or Esc, lays it back. */
export default function DeskCloseUp({ place, name, image, reversed, hint, onClose }) {
    const dialogRef = useRef(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog.open) {
            dialog.showModal();
        }
    }, []);

    return (
        <dialog ref={dialogRef} className="desk-closeup" aria-label={`${place}: ${name}`} onClose={onClose}>
            <button type="button" onClick={() => dialogRef.current.close()}>
                <span className="desk-closeup-place">{place}</span>
                <img className={reversed ? 'is-reversed' : undefined} src={image} alt="" width="280" height="480" />
                <strong>{name}</strong>
                {/* Only read aloud: the card is the whole screen, so a tap anywhere is what people try. */}
                <span className="visually-hidden">
                    <Phrase text={hint} />
                </span>
            </button>
        </dialog>
    );
}
