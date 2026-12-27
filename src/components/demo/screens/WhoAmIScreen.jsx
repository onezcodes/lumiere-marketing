import { asset } from '../../../version';
import DemoIcon from '../DemoIcon';
import Say from '../Say';
export default function WhoAmIScreen({ v, t }) {
    return (
        <>
            {v.noGuess && (
                <>
                    <div className="ap-steps">
                        {v.bars.map((b, i) => (
                            <i key={i} className={b.cls}></i>
                        ))}
                    </div>
                    <p className="ap-c" style={{ textAlign: 'right' }}>
                        2 of 3 have guessed
                    </p>
                    <section className="ap-scen">
                        <p>{v.scen.n}</p>
                        <h3>
                            <Say text={v.scen.text} />
                        </h3>
                        <i>
                            <DemoIcon name="person" />
                        </i>
                    </section>
                    <div className="ap-pager">
                        <button type="button" className="ap-btn is-ghost" onClick={v.prevClue} disabled={v.noBackClue}>
                            ‹ Previous
                        </button>
                        <button type="button" className="ap-btn is-ghost" onClick={v.addClue} disabled={v.noNextClue}>
                            Next ›
                        </button>
                    </div>
                    <button type="button" className="ap-btn" onClick={v.openGuess}>
                        {v.lockText}
                    </button>
                </>
            )}
            {v.hasGuess && (
                <>
                    <section className="ap-scen is-result" role="status">
                        <img src={asset('/demo-art/av-capricorn-female-2.webp')} alt="" />
                        <p>Leo</p>
                        {v.right && (
                            <h3>
                                <Say text={t.whoY} />
                            </h3>
                        )}
                        {v.wrong && (
                            <h3>
                                <Say text={t.whoN} />
                            </h3>
                        )}
                        {v.right && (
                            <p>
                                <Say text={t.whoYB} />
                            </p>
                        )}
                        {v.wrong && (
                            <p>
                                <Say text={t.whoNB} />
                            </p>
                        )}
                    </section>
                    <button type="button" className="ap-btn is-spring" onClick={v.guessAgain}>
                        Play again
                    </button>
                </>
            )}
        </>
    );
}

export function GuessSheet({ v, t }) {
    return (
        <>
            <button type="button" className="app-veil" aria-label={t.close} onClick={v.closeGuess}></button>
            <div className="ap-sheet" role="dialog" aria-label="Who is it?">
                <i className="ap-grab"></i>
                <h2>Who is it?</h2>
                <p className="ap-b" style={{ color: 'var(--mauve)' }}>
                    <Say text={t.a.guB} />
                </p>
                {v.players.map((p, i) => (
                    <button key={i} type="button" className={p.cls} aria-pressed={p.on} onClick={p.go}>
                        <img src={asset(p.img)} alt="" />
                        <b>
                            {p.name}
                            <small>{p.sign}</small>
                        </b>
                        <i className="ap-radio">
                            <DemoIcon name="check" />
                        </i>
                    </button>
                ))}
                <button type="button" className="ap-btn" onClick={v.lockIn} disabled={v.noSus}>
                    {v.lockNow}
                </button>
            </div>
        </>
    );
}
