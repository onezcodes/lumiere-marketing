import { asset } from '../../../version';
import DemoIcon from '../DemoIcon';
import Say from '../Say';
export default function BookingScreen({ v, t }) {
    return (
        <>
            {v.slotList && (
                <>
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
                            50 credits · 15 min
                        </h3>
                        <p className="ap-c">Voice call</p>
                    </section>
                    <div className="ap-prs">
                        {v.slots.map((x, i) => (
                            <button key={i} type="button" className="ap-slot" onClick={x.go}>
                                {x.name}
                            </button>
                        ))}
                    </div>
                </>
            )}
            {v.taking && (
                <>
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
                        <h3 className="ap-h" style={{ marginTop: '14px' }}>
                            {v.takeName}
                        </h3>
                        <p className="ap-c">Voice call</p>
                        <p className="ap-b">50 credits · 15 min</p>
                    </section>
                    <p className="ap-b">
                        <Say text={t.a.terms} />
                    </p>
                    <button type="button" className="ap-box" role="checkbox" aria-checked={v.agreed} onClick={v.agree}>
                        <i>
                            <DemoIcon name="check" />
                        </i>
                        I accept this reader’s terms
                    </button>
                    <button type="button" className="ap-btn" onClick={v.doBook} disabled={v.notAgreed}>
                        Book
                    </button>
                </>
            )}
            {v.hasBooked && (
                <section className="ap-ban" role="status">
                    <i>
                        <DemoIcon name="check" />
                    </i>
                    <div>
                        <b>Your booking is confirmed.</b>
                        <p>Mira · {v.booked}</p>
                        <p>
                            <Say text={t.a.terms} />
                        </p>
                    </div>
                </section>
            )}
        </>
    );
}
