import { asset } from '../../../version';
import CardBack from '../CardBack';
import DemoIcon from '../DemoIcon';
import Say from '../Say';
export default function HomeScreen({ v, t }) {
    return (
        <>
            <div className="ap-comp">
                <img src={asset('/demo-art/av-leo-male-1.webp')} alt="" />
                <span>Share a thought…</span>
            </div>
            <article className="ap-post">
                <div className="ap-auth">
                    <img src={asset('/brand/lumiere-app-icon-email.png')} alt="" />
                    <div>
                        <b>Lumiere</b>
                        <small>
                            <Say text={t.sample} />
                        </small>
                    </div>
                </div>
                <h3 className="ap-h">
                    <Say text={t.pickT} />
                </h3>
                {v.noPick && (
                    <>
                        <p className="ap-cap">Choose a card</p>
                        <div className="ap-spread">
                            <button type="button" style={{ '--l': -1 }} aria-label="Card 1" onClick={v.pick0}>
                                <CardBack name="first" />
                            </button>
                            <button type="button" style={{ '--l': 0 }} aria-label="Card 2" onClick={v.pick1}>
                                <CardBack name="second" />
                            </button>
                            <button type="button" style={{ '--l': 1 }} aria-label="Card 3" onClick={v.pick2}>
                                <CardBack name="third" />
                            </button>
                        </div>
                    </>
                )}
                {v.hasPick && (
                    <div className="ap-chosen">
                        <img src={asset(v.card.img)} alt="" />
                        <p className="ap-cap">You chose</p>
                        <h3 className="ap-h">{v.card.name}</h3>
                        <p className="ap-read">
                            <Say text={v.card.text} />
                        </p>
                    </div>
                )}
                <div className="ap-acts" aria-hidden="true">
                    <span>
                        <DemoIcon name="heart" />
                        24
                    </span>
                    <span>
                        <DemoIcon name="bubble" />6
                    </span>
                    <span>
                        <DemoIcon name="repost" />3
                    </span>
                    <span>
                        <DemoIcon name="mark" />
                    </span>
                    <span>
                        <DemoIcon name="send" />
                    </span>
                </div>
            </article>
            <article className="ap-post">
                <div className="ap-auth">
                    <img src={asset('/brand/lumiere-app-icon-email.png')} alt="" />
                    <div>
                        <b>Lumiere</b>
                        <small>
                            <Say text={t.sample} />
                        </small>
                    </div>
                </div>
                <h3 className="ap-h">
                    <Say text={t.postT} />
                </h3>
                <p className="ap-read">
                    <Say text={t.postB} />
                </p>
                {v.postShut && (
                    <button type="button" className="ap-more" onClick={v.openPost}>
                        See more
                    </button>
                )}
                {v.postOpen && (
                    <p className="ap-read" style={{ marginTop: '10px' }}>
                        <Say text={t.postM} />
                    </p>
                )}
                <div className="ap-acts" aria-hidden="true">
                    <span>
                        <DemoIcon name="heart" />
                        24
                    </span>
                    <span>
                        <DemoIcon name="bubble" />6
                    </span>
                    <span>
                        <DemoIcon name="repost" />3
                    </span>
                    <span>
                        <DemoIcon name="mark" />
                    </span>
                    <span>
                        <DemoIcon name="send" />
                    </span>
                </div>
            </article>
            <div className="ap-stack">
                <button type="button" className="ap-entry is-plum" onClick={v.to_yesno}>
                    <span>
                        <b>Ask the cards</b>
                        <small>
                            <Say text={t.a.teB} />
                        </small>
                        <em>Yes or no?</em>
                    </span>
                    <span className="ap-minifan" aria-hidden="true">
                        <i style={{ '--l': -1 }}>
                            <DemoIcon name="sparkle" />
                        </i>
                        <i style={{ '--l': 0 }}>
                            <DemoIcon name="sparkle" />
                        </i>
                        <i style={{ '--l': 1 }}>
                            <DemoIcon name="sparkle" />
                        </i>
                    </span>
                </button>
                <button type="button" className="ap-entry is-desk" onClick={v.to_desk}>
                    <span>
                        <b>Your Tarot Desk</b>
                        <small>
                            <Say text={t.a.tdB} />
                        </small>
                        <em>Draw cards</em>
                    </span>
                    <span className="ap-minitable" aria-hidden="true">
                        <i></i>
                        <i></i>
                        <i></i>
                    </span>
                </button>
                <button type="button" className="ap-entry" onClick={v.to_match}>
                    <span>
                        <b>Check your match</b>
                        <small>
                            <Say text={t.a.meB} />
                        </small>
                        <em>Birth chart match</em>
                    </span>
                    <svg className="ap-mark" viewBox="0 0 80 80" aria-hidden="true">
                        <g fill="none" stroke="#42273b" strokeWidth="1.5">
                            <rect x="16" y="16" width="48" height="48"></rect>
                            <rect x="16" y="16" width="48" height="48" transform="rotate(45 40 40)"></rect>
                        </g>
                        <circle cx="40" cy="40" r="11" fill="#9ee493" stroke="#42273b" strokeWidth="1.5"></circle>
                        <path d="M40 45c-4-3-5.5-4.7-5.5-6.7A2.9 2.9 0 0 1 40 37a2.9 2.9 0 0 1 5.5 1.3c0 2-1.5 3.7-5.5 6.7Z" fill="#42273b"></path>
                    </svg>
                </button>
            </div>
            <button type="button" className="ap-card ap-skyc" onClick={v.to_walls}>
                <span className="ap-skyh">
                    <i>
                        <DemoIcon name="photo" />
                    </i>
                    <b>MONTHLY WALLPAPER</b>
                    <small>Make yours</small>
                    <DemoIcon name="next" />
                </span>
                <span className="ap-walls3">
                    <img src={asset('/wallpapers/lotus-lock-360.webp')} alt="" />
                    <img src={asset('/wallpapers/bloom-lock-360.webp')} alt="" />
                    <img src={asset('/wallpapers/lanterns-lock-360.webp')} alt="" />
                </span>
                <small>
                    <Say text={t.a.waB} />
                </small>
            </button>
            <section className="ap-board">
                <p className="ap-cap">Play</p>
                <h3 className="ap-h">Top games</h3>
                <p className="ap-gs">
                    <b>Party games</b>
                    <small>Play with friends</small>
                </p>
                <button type="button" className="ap-gcard" style={{ '--sh': '#4b2c46' }} onClick={v.to_whoami}>
                    <img src={asset('/demo-art/home-who.webp')} alt="" />
                    <span>
                        <i>
                            <DemoIcon name="users" />
                            Party · 3 to 8 players
                        </i>
                        <b>Who am I?</b>
                        <small>Guess who it is</small>
                        <em>Play</em>
                    </span>
                </button>
                <p className="ap-gs">
                    <b>Solo games</b>
                    <small>Play on your own</small>
                </p>
                <button type="button" className="ap-gcard" style={{ '--sh': '#1d0f1b' }} onClick={v.to_catch}>
                    <img src={asset('/demo-art/home-star.webp')} alt="" />
                    <span>
                        <b>Star Catcher</b>
                        <small>Catch falling stars</small>
                        <em>Play</em>
                    </span>
                </button>
            </section>
        </>
    );
}

export function HomeBar({ v }) {
    return (
        <div className="ap-homebar">
            <div>
                <img src={asset('/brand/lumiere-L-wordmark.svg')} alt="Lumière" />
                <div className="ap-pill">
                    <button type="button" className="ap-fl" aria-label="Daily streak" onClick={v.to_streak}>
                        <i className="app-flame">
                            <DemoIcon name="flame" />
                        </i>
                        {v.streakN}
                    </button>
                    <i className="ap-vr"></i>
                    <button type="button" className="ap-ib" aria-label="Search" onClick={v.to_reading}>
                        <DemoIcon name="search" />
                    </button>
                    <button type="button" className="ap-ib" aria-label="Notifications" onClick={v.to_bell}>
                        <DemoIcon name="bell" />
                    </button>
                </div>
            </div>
            <button type="button" className="ap-skyline" onClick={v.to_today}>
                <b>{v.hello}</b>
                <i></i>
                <span className="ap-moon"></span>
                {v.moonLine}
                <i></i>
                {v.moonIn}
            </button>
        </div>
    );
}
