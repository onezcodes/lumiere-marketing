import { asset } from '../../../version';
import DemoIcon from '../DemoIcon';
import Say from '../Say';
export default function YouScreen({ v, t }) {
    return (
        <>
            <section className="ap-you">
                <div className="ap-yh">
                    <span className="ap-ringed">
                        <span className="ap-av is-76">
                            <img src={asset('/demo-art/av-leo-male-1.webp')} alt="" />
                        </span>
                    </span>
                    <div>
                        <h2>Guest</h2>
                        <p className="ap-c">Basic</p>
                    </div>
                </div>
                {v.hasSky && (
                    <div className="ap-three is-day">
                        {v.sky3.map((x, i) => (
                            <div key={i}>
                                <i className="ap-gl is-36" style={x.dot}>
                                    {x.g}
                                </i>
                                <small>{x.role}</small>
                                <b>{x.name}</b>
                            </div>
                        ))}
                    </div>
                )}
                <hr />
                <div className="ap-stats">
                    <p>
                        <b>{v.z0}</b>
                        <small>Followers</small>
                    </p>
                    <p>
                        <b>{v.followN}</b>
                        <small>Following</small>
                    </p>
                    <p>
                        <b>{v.readN}</b>
                        <small>Readings</small>
                    </p>
                </div>
            </section>
            <div className="ap-scs">
                <button type="button" className="ap-sc" onClick={v.to_chart}>
                    <i>
                        <DemoIcon name="moon" />
                    </i>
                    Birth chart
                </button>
                <button type="button" className="ap-sc is-s" onClick={v.to_reading}>
                    <i>
                        <DemoIcon name="book" />
                    </i>
                    My Reading
                </button>
                <button type="button" className="ap-sc is-g" onClick={v.to_today}>
                    <i>
                        <DemoIcon name="sun" />
                    </i>
                    Today
                </button>
                <button type="button" className="ap-sc" onClick={v.to_book}>
                    <i>
                        <DemoIcon name="cal" />
                    </i>
                    Bookings
                </button>
            </div>
            <button type="button" className="ap-about" onClick={v.to_whoami}>
                <span>
                    <DemoIcon name="sparkle" />
                    <b>About you</b>
                    <small>Answer questions</small>
                    <DemoIcon name="next" />
                </span>
                <small>
                    <Say text={t.a.auB} />
                </small>
                <i></i>
            </button>
            <section className="ap-ylist">
                <div className="ap-yr">
                    <i className="is-hi">
                        <DemoIcon name="spark" />
                    </i>
                    <span>Plan</span>
                    <small>Basic</small>
                </div>
                <div className="ap-yr">
                    <i className="">
                        <DemoIcon name="cardi" />
                    </i>
                    <span>Credits</span>
                    <small>{v.credits}</small>
                </div>
                <button type="button" onClick={v.to_book} className="ap-yr">
                    <i className="">
                        <DemoIcon name="cal" />
                    </i>
                    <span>Bookings</span>
                    <small>{v.bookedLine}</small>
                    <DemoIcon name="next" />
                </button>
                <button type="button" onClick={v.switchLang} className="ap-yr">
                    <i className="">
                        <DemoIcon name="globe" />
                    </i>
                    <span>Language</span>
                    <small>
                        <Say text={t.langS} />
                    </small>
                    <DemoIcon name="next" />
                </button>
            </section>
            <section className="ap-vers">
                <img src={asset('/brand/lumiere-L-wordmark.svg')} alt="Lumière" />
                <p>
                    App version <b>{v.ver}</b>
                </p>
                <p>
                    Web demo <b>{v.build}</b>
                </p>
            </section>
        </>
    );
}
