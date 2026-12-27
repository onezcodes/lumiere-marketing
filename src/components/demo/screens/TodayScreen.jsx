import DemoIcon from '../DemoIcon';
import NightSky from '../NightSky';
import Say from '../Say';
export default function TodayScreen({ v, t }) {
    return (
        <>
            <section className="ap-ban">
                <i>
                    <DemoIcon name="clock" />
                </i>
                <div>
                    <b>Today’s sky · updated {v.now.date}</b>
                    <p>
                        <Say text={t.a.nowB} />
                    </p>
                </div>
            </section>
            <section className="ap-night is-today">
                <NightSky name="today" />
                <div className="ap-th">
                    <i>
                        <DemoIcon name="sparkle" />
                    </i>
                    <h3 className="ap-h">Today for you</h3>
                </div>
                <span className="ap-mchip">
                    <DemoIcon name="moon" />
                    {v.now.moon}
                </span>
                <h3 className="ap-h">{v.now.title}</h3>
                <p className="ap-b">
                    <Say text={v.now.text} />
                </p>
                <p className="ap-cap" style={{ marginTop: '16px' }}>
                    {v.active}
                </p>
                <div className="ap-trs">
                    {v.transits.map((x, i) => (
                        <div key={i}>
                            <i className={x.cls}></i>
                            <span>
                                <b>{x.title}</b>
                                <small>
                                    <Say text={x.text} />
                                </small>
                            </span>
                        </div>
                    ))}
                </div>
            </section>
            <div>
                <h3 className="ap-h">Your day</h3>
                <p className="ap-c">
                    <Say text={t.a.dayH} />
                </p>
                <section className="ap-card">
                    {v.focus.map((f, i) => (
                        <p key={i} className="ap-foc">
                            <b>{f.name}</b>
                            <span>
                                {f.dots.map((d, i) => (
                                    <i key={i} className={d.cls}></i>
                                ))}
                            </span>
                        </p>
                    ))}
                    <p className="ap-cap is-ink" style={{ marginTop: '14px' }}>
                        Do
                    </p>
                    <p className="ap-tip">
                        <i>
                            <DemoIcon name="check" />
                        </i>
                        <Say text={v.now.do} />
                    </p>
                    <p className="ap-cap is-ink" style={{ marginTop: '10px' }}>
                        Avoid
                    </p>
                    <p className="ap-tip is-no">
                        <i>
                            <DemoIcon name="close" />
                        </i>
                        <Say text={v.now.av} />
                    </p>
                </section>
            </div>
            <div>
                <h3 className="ap-h">Lucky today</h3>
                <p className="ap-c">
                    <Say text={t.a.luH} />
                </p>
                <section className="ap-card">
                    <p className="ap-cap is-ink">Lucky numbers</p>
                    <div className="ap-nums">
                        {v.lucky.n.map((n, i) => (
                            <div key={i}>
                                <b>{n.v}</b>
                                <small>{n.from}</small>
                            </div>
                        ))}
                    </div>
                    <p className="ap-cap is-ink" style={{ marginTop: '16px' }}>
                        Lucky colors
                    </p>
                    <div className="ap-sws">
                        {v.lucky.c.map((c, i) => (
                            <div key={i} style={c.style}>
                                <i style={c.dot}></i>
                                <span>
                                    <b>{c.name}</b>
                                    <small>{c.from}</small>
                                </span>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
            <button type="button" className="ap-btn is-ghost" onClick={v.to_month}>
                See this month
            </button>
            <button type="button" className="ap-btn is-ghost" onClick={v.to_chart}>
                See your lifelong chart
            </button>
            <p className="ap-c">
                <Say text={t.a.disc} />
            </p>
        </>
    );
}
