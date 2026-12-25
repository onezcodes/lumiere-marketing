import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../i18n';
import Phrase from '../Phrase';
import DeskCloth from './DeskCloth';
import { COUNTS, LOOKS, ROOMS, SHAPES, lookOf, numeral, styleVars } from './deskStyle';

// The app's preview sizes (`TarotDeskPreview`): the oval lies wide, as seen across the room.
const PREVIEWS = {
    oval: { width: 260, height: 170, card: 54, gap: 10 },
    square: { width: 190, height: 190, card: 44, gap: 6 },
};

function Choices({ name, title, options, value, onChange, children }) {
    return (
        <fieldset className={`desk-choices desk-choices-${name}`}>
            <legend>{title}</legend>
            <div>
                {options.map((option) => (
                    <label key={option.id} className="desk-choice">
                        <input type="radio" name={`desk-${name}`} value={option.id} checked={value === option.id} onChange={() => onChange(option.id)} />
                        <span>
                            {children?.(option)}
                            {option.title}
                        </span>
                    </label>
                ))}
            </div>
        </fieldset>
    );
}

/** Desk settings, as in the app: the number of cards, the desk's shape, look and room light. Kept in this browser. */
export default function DeskSettings({ style, onSave, onClose }) {
    const { copy, lang } = useLanguage();
    const text = copy.tarot.settings;
    const [draft, setDraft] = useState(style);
    const dialogRef = useRef(null);
    const look = lookOf(draft.look);
    const preview = PREVIEWS[draft.shape];
    // The cards in a slight fan, smaller when there are more of them.
    const gap = draft.cards > 3 ? 4 : preview.gap;
    const cardWidth = Math.min(preview.card, (preview.width * 0.84 - gap * (draft.cards - 1)) / draft.cards);
    const middle = (draft.cards - 1) / 2;
    const fanned = Array.from({ length: draft.cards }, (_, index) => (middle ? (index - middle) / middle : 0));
    const pick = (key) => (value) => setDraft((current) => ({ ...current, [key]: value }));

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog.open) {
            dialog.showModal();
        }
        const { overflow } = document.documentElement.style;
        document.documentElement.style.overflow = 'hidden';

        return () => {
            document.documentElement.style.overflow = overflow;
        };
    }, []);

    return (
        <dialog
            ref={dialogRef}
            className="desk-settings"
            style={styleVars(look)}
            aria-labelledby="desk-settings-title"
            onClose={onClose}
            // The dialog has no padding of its own, so a click on it is a click on the backdrop.
            onClick={(event) => event.target === event.currentTarget && dialogRef.current.close()}
        >
            <form
                onSubmit={(event) => {
                    event.preventDefault();
                    onSave(draft);
                    dialogRef.current.close();
                }}
            >
                <header>
                    <h2 id="desk-settings-title">{text.title}</h2>
                    <button type="button" aria-label={text.close} onClick={() => dialogRef.current.close()}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                            <path d="M6 6l12 12M18 6 6 18" />
                        </svg>
                    </button>
                </header>
                <div className="desk-settings-body">
                    <div className="desk-preview" aria-hidden="true">
                        <div style={{ width: preview.width, height: preview.height }}>
                            <DeskCloth id="preview" shape={draft.shape} look={look} width={preview.width} height={preview.height} />
                            <div className="desk-preview-cards" style={{ gap }}>
                                {fanned.map((at) => (
                                    <span key={at} style={{ width: cardWidth, transform: `translateY(${-6 * (1 - at * at)}px) rotate(${at * 8}deg)` }} />
                                ))}
                            </div>
                        </div>
                    </div>
                    <Choices name="cards" title={text.cards} options={COUNTS.map((count) => ({ id: count, title: numeral(count, lang) }))} value={draft.cards} onChange={pick('cards')} />
                    <Choices name="shape" title={text.shape} options={SHAPES} value={draft.shape} onChange={pick('shape')} />
                    <Choices name="look" title={text.look} options={LOOKS} value={draft.look} onChange={pick('look')}>
                        {(option) => <i className="desk-swatch" style={{ background: `radial-gradient(${option.clothLight}, ${option.clothDeep})`, borderColor: option.rim }} />}
                    </Choices>
                    <Choices name="room" title={text.room} options={ROOMS} value={draft.room} onChange={pick('room')} />
                    <p>
                        <Phrase text={text.roomHint} />
                    </p>
                </div>
                <footer>
                    <button type="submit" className="btn btn-spring">
                        {text.save}
                    </button>
                </footer>
            </form>
        </dialog>
    );
}
