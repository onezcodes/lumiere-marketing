/** The table itself, sized and leaned in desk.css: cloth, gold rim and each lit lamp's pool of light. `glow` is how brightly each lamp shines; `day` how light the room is. */
export default function DeskTable({ glow, day }) {
    const dark = (1 - day) * 0.3 * (1 - (glow.left + glow.right) / 2);

    return (
        <div className="desk-table" style={{ '--dark': dark.toFixed(3), '--day': (0.06 * day).toFixed(3) }} aria-hidden="true">
            {['left', 'right'].map((side) => (
                <span key={side} className={`desk-pool desk-pool-${side}`} style={{ opacity: glow[side] }} />
            ))}
        </div>
    );
}
