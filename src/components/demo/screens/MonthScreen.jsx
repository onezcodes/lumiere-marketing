import DemoIcon from '../DemoIcon';
import Say from '../Say';
export default function MonthScreen({ v, t }) {
    return (
        <>
            <section className="ap-ban">
                <i>
                    <DemoIcon name="cal" />
                </i>
                <div>
                    <b>{v.monthName} · this month’s sky</b>
                    <p>
                        <Say text={t.a.monB} />
                    </p>
                </div>
            </section>
            <div>
                <h3 className="ap-h">This month for you</h3>
                <p className="ap-c">
                    <Say text={t.a.calH} />
                </p>
                <section className="ap-card ap-calc">
                    <p className="ap-mup">{v.monthUp}</p>
                    <h2>{v.monthTitle}</h2>
                    <p className="ap-best">
                        <i></i>
                        <DemoIcon name="sparkle" />
                        {v.bestLine}
                        <DemoIcon name="sparkle" />
                        <i></i>
                    </p>
                    <div className="ap-cal">
                        <b>S</b>
                        <b>M</b>
                        <b>T</b>
                        <b>W</b>
                        <b>T</b>
                        <b>F</b>
                        <b>S</b>
                        {v.pads.map((p, i) => (
                            <i key={i}></i>
                        ))}
                        {v.days.map((d, i) => (
                            <button key={i} type="button" className={d.cls} aria-label={d.label} onClick={d.go}>
                                {d.n}
                                {d.star && <DemoIcon name="star" />}
                            </button>
                        ))}
                    </div>
                    <p className="ap-legs">
                        <span className="is-0">
                            <Say text={t.a.lg} />
                        </span>
                        <span className="is-2">
                            <Say text={t.a.lc} />
                        </span>
                        <span className="is-best">
                            <Say text={t.a.lb} />
                        </span>
                    </p>
                </section>
            </div>
            <div aria-live="polite">
                <p className="ap-b">
                    <b>{v.dayInfo.title}</b>
                </p>
                <p className="ap-c">
                    <Say text={v.dayInfo.text} />
                </p>
            </div>
            <button type="button" className="ap-btn is-ghost" onClick={v.to_today}>
                See what’s happening now
            </button>
        </>
    );
}
