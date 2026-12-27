import { asset } from '../../../version';
import DemoIcon from '../DemoIcon';
import Say from '../Say';
export default function YesNoScreen({ v, t }) {
    return (
        <>
            {v.hasAsk && (
                <div>
                    <p className="ap-cap">You asked</p>
                    <p className="ap-b">{v.ask}</p>
                </div>
            )}
            {v.fanReady && (
                <>
                    <label className="ap-field is-text">
                        <span className="ap-flab">Your question (optional)</span>
                        <input type="text" maxLength="120" value={v.ask} onChange={v.setAsk} />
                    </label>
                    <p className="ap-c" style={{ marginTop: '8px' }}>
                        <Say text={t.a.qH} />
                    </p>
                </>
            )}
            {v.fanOpen && (
                <div className="ap-fan">
                    <div className={v.fanCls}>
                        {v.fan.map((c, i) => (
                            <button key={i} type="button" style={c.style} aria-label={c.label} onClick={c.go}>
                                <DemoIcon name="sparkle" />
                            </button>
                        ))}
                    </div>
                </div>
            )}
            {v.fanReady && (
                <>
                    <button type="button" className="ap-btn" onClick={v.shuffle}>
                        Shuffle
                    </button>
                    <p className="ap-c is-mid">78 cards</p>
                </>
            )}
            {v.fanSpin && (
                <p className="ap-b is-mid">
                    <Say text={t.a.ctH} />
                </p>
            )}
            {v.hasDrew && (
                <>
                    <div className="ap-caught">
                        <img src={asset(v.ans.img)} alt="" />
                    </div>
                    <div className="ap-ans">
                        <span className={v.ans.cls}>{v.ans.verdict}</span>
                        <div>
                            <p className="ap-cap">You caught</p>
                            <h3 className="ap-h">{v.ans.name}</h3>
                        </div>
                    </div>
                    <p className="ap-read">
                        <Say text={v.ans.text} />
                    </p>
                    <button type="button" className="ap-btn is-spring" onClick={v.askAgain}>
                        Ask another question
                    </button>
                    <p className="ap-c">
                        <Say text={t.a.disc} />
                    </p>
                </>
            )}
        </>
    );
}
