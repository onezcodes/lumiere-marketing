import DemoIcon from '../DemoIcon';
import Say from '../Say';
export default function StreakScreen({ v, t }) {
    return (
        <>
            <section className="ap-sum ap-shero">
                <div>
                    <p className="ap-bign">{v.streakN}</p>
                    <i className="ap-bigf">
                        <svg width="64" height="64" viewBox="0 0 24 24" aria-hidden="true">
                            <path fill="#9ee493" d="M12.4 2.5c.6 3.4 5.6 5.6 5.6 11a6 6 0 0 1-12 0c0-2.6 1.3-4.2 2.6-5.4.3 1.5 1 2.3 1.9 2.7-.3-3.4.4-6.3 1.9-8.3Z"></path>
                        </svg>
                    </i>
                </div>
                {v.noStreak && (
                    <>
                        {'p class=ap-b>'}
                        <Say text={t.a.stN} />
                    </>
                )}
            </section>
            {v.hasStreak && (
                <>
                    {'p class=ap-b>'}
                    <Say text={t.a.stY} />
                </>
            )}
            {v.noStreak && (
                <button type="button" className="ap-btn" onClick={v.claim}>
                    Claim today
                </button>
            )}
            <div>
                <div className="ap-hh2">
                    <h3 className="ap-h">Last 7 days</h3>
                    <small>{v.streakN} of 7</small>
                </div>
                <div className="ap-week">
                    {v.week.map((d, i) => (
                        <div key={i} className={d.cls}>
                            <i>
                                <DemoIcon name="flame" />
                            </i>
                            <small>{d.d}</small>
                        </div>
                    ))}
                </div>
            </div>
            <div>
                <h3 className="ap-h">Milestones</h3>
                <div className="ap-miles">
                    <p>
                        <i className="is-n">
                            <DemoIcon name="mark" />
                        </i>
                        <b>Day 3</b>
                        <em>+5 credits</em>
                    </p>
                    <p>
                        <i>
                            <DemoIcon name="lock" />
                        </i>
                        <b>Day 7</b>
                        <em>+10 credits</em>
                    </p>
                </div>
            </div>
            <p className="ap-c">
                <Say text={t.a.stH} />
            </p>
        </>
    );
}
