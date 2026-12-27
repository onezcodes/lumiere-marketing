import { asset } from '../../../version';
import Say from '../Say';
export default function ReaderScreen({ v, t }) {
    return (
        <>
            {v.readList && (
                <>
                    <section className="ap-you">
                        <div className="ap-yh">
                            <span className="ap-ringed">
                                <span className="ap-av is-76">
                                    <img src={asset('/demo-art/av-cancer-male-2.webp')} alt="" />
                                    <i></i>
                                </span>
                            </span>
                            <div>
                                <h2>Mira</h2>
                                <p className="ap-c">
                                    Active now <em className="ap-chip">Reader</em>
                                </p>
                            </div>
                        </div>
                        <hr />
                        <div className="ap-specs">
                            <span>Birth charts</span>
                            <span>Career</span>
                            <span>Relationships</span>
                        </div>
                        <div className="ap-stats">
                            <p>
                                <b>{v.followers}</b>
                                <small>Followers</small>
                            </p>
                        </div>
                    </section>
                    <p className="ap-b">
                        <Say text={t.a.bio} />
                    </p>
                    <div className="ap-pager">
                        <button type="button" className={v.followCls} onClick={v.follow}>
                            {v.followText}
                        </button>
                        <button type="button" className="ap-btn is-ghost" onClick={v.to_chat}>
                            Message
                        </button>
                    </div>
                    <div>
                        <h3 className="ap-h">Personal reading</h3>
                        <div className="ap-prs">
                            {v.topics.map((x, i) => (
                                <button key={i} type="button" className="ap-card" onClick={x.go}>
                                    <span>{x.name}</span>
                                    <small>100 credits</small>
                                </button>
                            ))}
                        </div>
                    </div>
                    <div>
                        <h3 className="ap-h">Booking</h3>
                        <button type="button" className="ap-btn is-ghost" onClick={v.to_book}>
                            See times
                        </button>
                    </div>
                </>
            )}
            {v.spending && (
                <>
                    <h2 className="ap-sh">Confirm reading</h2>
                    <section className="ap-card">
                        <p className="ap-c">Mira</p>
                        <h3 className="ap-h">{v.spendName}</h3>
                    </section>
                    <h3 className="ap-h">100 credits</h3>
                    <p className="ap-b">
                        <Say text={t.a.spend} />
                    </p>
                    <p className="ap-c">
                        <Say text={t.a.disc} />
                    </p>
                    <button type="button" className="ap-btn" onClick={v.order}>
                        Confirm · 100 credits
                    </button>
                </>
            )}
            {v.hasGot && (
                <>
                    <h2 className="ap-sh">Your reading</h2>
                    <section className="ap-card">
                        <div className="ap-auth is-in">
                            <span className="ap-av is-40">
                                <img src={asset('/demo-art/av-cancer-male-2.webp')} alt="" />
                            </span>
                            <div>
                                <b>Mira</b>
                                <small>
                                    <Say text={t.sampleR} />
                                </small>
                            </div>
                        </div>
                        <h3 className="ap-h" style={{ marginTop: '12px' }}>
                            {v.got.name}
                        </h3>
                        <p className="ap-read">
                            <Say text={v.got.text} />
                        </p>
                    </section>
                    <button type="button" className="ap-btn is-ghost" onClick={v.readMore}>
                        Done
                    </button>
                </>
            )}
        </>
    );
}
