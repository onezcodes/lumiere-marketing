import { Fragment } from 'react';
import { asset } from '../../../version';
import DemoIcon from '../DemoIcon';
import NightSky from '../NightSky';
import Say from '../Say';
export default function ChartScreen({ v, t }) {
    return (
        <>
            {v.noSky && (
                <>
                    <div className="ap-field">
                        <span className="ap-flab">Date of birth</span>
                        <div className="ap-date">
                            <label>
                                <span className="sr">
                                    <Say text={t.mine} /> Day
                                </span>
                                <select value={v.me_d} onChange={v.set_me_d}>
                                    <option value="">Day</option>
                                    {v.opt_d.map((o, i) => (
                                        <option key={i} value={o.v}>
                                            {o.t}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label>
                                <span className="sr">
                                    <Say text={t.mine} /> Month
                                </span>
                                <select value={v.me_m} onChange={v.set_me_m}>
                                    <option value="">Month</option>
                                    {v.opt_m.map((o, i) => (
                                        <option key={i} value={o.v}>
                                            {o.t}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label>
                                <span className="sr">
                                    <Say text={t.mine} /> Year
                                </span>
                                <select value={v.me_y} onChange={v.set_me_y}>
                                    <option value="">Year</option>
                                    {v.opt_y.map((o, i) => (
                                        <option key={i} value={o.v}>
                                            {o.t}
                                        </option>
                                    ))}
                                </select>
                            </label>
                        </div>
                    </div>
                    <p className="ap-c">
                        <Say text={t.bornB} />
                    </p>
                    <div className="ap-toggle">
                        <span id="tk">I know my birth time</span>
                        <button type="button" role="switch" aria-labelledby="tk" aria-checked={v.known} className={v.knownCls} onClick={v.flipTime}>
                            <i></i>
                        </button>
                    </div>
                    {v.known && (
                        <label className="ap-line">
                            <span>Birth time</span>
                            <select value={v.me_t} onChange={v.set_me_t}>
                                {v.opt_t.map((o, i) => (
                                    <option key={i} value={o.v}>
                                        {o.t}
                                    </option>
                                ))}
                            </select>
                        </label>
                    )}
                    {v.noTime2 && (
                        <p className="ap-c">
                            <Say text={t.a.noT} />
                        </p>
                    )}
                    <label className="ap-line">
                        <span>Birthplace</span>
                        <select value={v.me_p} onChange={v.set_me_p}>
                            {v.opt_p.map((o, i) => (
                                <option key={i} value={o.v}>
                                    {o.t}
                                </option>
                            ))}
                        </select>
                    </label>
                    <button type="button" className="ap-btn" onClick={v.showSky} disabled={v.meMissing}>
                        Draw my chart
                    </button>
                </>
            )}
            {v.hasSky && (
                <>
                    <section className="ap-ban">
                        <i>
                            <DemoIcon name="inf" />
                        </i>
                        <div>
                            <b>Set at birth · never changes</b>
                            <p>
                                <Say text={t.a.lifeB} />
                            </p>
                        </div>
                    </section>
                    <div className="ap-jumps">
                        <a href="#ch" onClick={v.jump_ch}>
                            Chart
                        </a>
                        <a href="#ba" onClick={v.jump_ba}>
                            Balance
                        </a>
                        <a href="#lu" onClick={v.jump_lu}>
                            Lucky
                        </a>
                        <a href="#pl" onClick={v.jump_pl}>
                            Planets
                        </a>
                    </div>
                    <section className="ap-night" id="ch">
                        <NightSky name="chart" />
                        <div className="ap-hero">
                            <h2>Guest</h2>
                            <img src={asset(v.me.img)} alt="" />
                        </div>
                        <div className="ap-three">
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
                        <p className="ap-c">
                            <Say text={t.a.intro} />
                        </p>
                        <svg className="ap-wheel" viewBox="0 0 300 300" role="img" aria-label="Birth chart wheel">
                            <defs>
                                <radialGradient id="hub">
                                    <stop stopColor="#9ee493" stopOpacity=".22"></stop>
                                    <stop offset="1" stopColor="#9ee493" stopOpacity="0"></stop>
                                </radialGradient>
                            </defs>
                            <circle cx="150" cy="150" r="148" fill="#42273b" fillOpacity=".35"></circle>
                            {v.ticks.map((k, i) => (
                                <Fragment key={i}>
                                    <path d={k.d} fill={k.fill} fillOpacity=".34" stroke="#daf7dc" strokeOpacity=".35"></path>
                                    <text x={k.x} y={k.y} textAnchor="middle" fontSize="14" fill={k.fill}>
                                        {k.g}
                                    </text>
                                </Fragment>
                            ))}
                            <circle cx="150" cy="150" r="68" fill="url(#hub)" stroke="#daf7dc" strokeOpacity=".35"></circle>
                            {v.axes.map((x, i) => (
                                <path key={i} d={x.d} stroke="#9ee493" strokeWidth="2"></path>
                            ))}
                            {v.aspects.map((x, i) => (
                                <path key={i} d={x.d} stroke={x.c} strokeWidth="1.3" strokeOpacity=".85"></path>
                            ))}
                            {v.planets.map((p, i) => (
                                <Fragment key={i}>
                                    <path d={p.tick} stroke="#9ee493" strokeWidth="1.5"></path>
                                    <text x={p.cx} y={p.cy} textAnchor="middle" fontSize="17" fill={p.ink}>
                                        {p.glyph}
                                    </text>
                                </Fragment>
                            ))}
                        </svg>
                        <div className="ap-guide">
                            <button type="button" aria-expanded={v.guide} onClick={v.toggleGuide}>
                                <DemoIcon name="q" />
                                <b>How to read the wheel</b>
                                <DemoIcon name="down" />
                            </button>
                            {v.guide && (
                                <ul>
                                    <li>
                                        <i style={{ background: 'linear-gradient(90deg,#ec7d5b 25%,#c49a3a 25% 50%,#8e9be8 50% 75%,#57a7d2 75%)', height: '12px' }}></i>
                                        <Say text={t.a.g1} />
                                    </li>
                                    <li>
                                        <i style={{ background: '#fff', width: '12px', height: '12px', borderRadius: '50%' }}></i>
                                        <Say text={t.a.g2} />
                                    </li>
                                    <li>
                                        <i style={{ background: '#9ee493', height: '3px' }}></i>
                                        <Say text={t.a.g3} />
                                    </li>
                                    <li>
                                        <i style={{ background: '#9ee493', height: '2px' }}></i>
                                        <Say text={t.a.g4} />
                                    </li>
                                    <li>
                                        <i style={{ background: '#e5483b', height: '2px' }}></i>
                                        <Say text={t.a.g5} />
                                    </li>
                                </ul>
                            )}
                        </div>
                    </section>
                    <div>
                        <h3 className="ap-h">Your big three</h3>
                        <p className="ap-c">
                            <Say text={t.a.b3} />
                        </p>
                        <div className="ap-big3">
                            {v.sky3.map((x, i) => (
                                <div key={i} style={x.tile}>
                                    <small>{x.role}</small>
                                    <i>{x.g}</i>
                                    <b>{x.name}</b>
                                </div>
                            ))}
                        </div>
                        {v.noTime && (
                            <p className="ap-c" style={{ marginTop: '8px' }}>
                                <Say text={t.a.noT} />
                            </p>
                        )}
                    </div>
                    <div id="ba">
                        <h3 className="ap-h">Your elements</h3>
                        <p className="ap-c">
                            <Say text={t.a.elB} />
                        </p>
                        <section className="ap-card ap-elem">
                            <div className="ap-donut" style={v.donut}></div>
                            <div>
                                {v.els.map((e, i) => (
                                    <p key={i} style={e.style}>
                                        <span>{e.name}</span>
                                        <b>{e.n}</b>
                                        <i></i>
                                    </p>
                                ))}
                            </div>
                        </section>
                    </div>
                    <div id="lu">
                        <h3 className="ap-h">Your lucky numbers & colors</h3>
                        <p className="ap-c">
                            <Say text={t.a.llH} />
                        </p>
                        <section className="ap-card">
                            <p className="ap-cap is-ink">Lucky numbers</p>
                            <div className="ap-nums">
                                {v.life.n.map((n, i) => (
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
                                {v.life.c.map((c, i) => (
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
                    <div id="pl">
                        <h3 className="ap-h">Planets</h3>
                        <p className="ap-c">
                            <Say text={t.a.plB} />
                        </p>
                        <section className="ap-card ap-plist">
                            {v.planets.map((p, i) => (
                                <div key={i}>
                                    <i className="ap-pg">{p.glyph}</i>
                                    <b>
                                        {p.name}
                                        {p.back && <em>R</em>}
                                    </b>
                                    <span>
                                        <i className="ap-gl" style={p.dot}>
                                            {p.sg}
                                        </i>
                                        {p.place}
                                    </span>
                                </div>
                            ))}
                        </section>
                    </div>
                    <button type="button" className="ap-btn is-ghost" onClick={v.to_today}>
                        See what’s happening now
                    </button>
                    <button type="button" className="ap-btn is-spring" onClick={v.editSky}>
                        Change details
                    </button>
                    <p className="ap-c">
                        <Say text={t.a.disc} />
                    </p>
                </>
            )}
        </>
    );
}

export function ChartTabs({ v }) {
    return (
        <div className="ap-tabs2">
            <div className="ap-seg">
                <button type="button" aria-pressed={v.grpBirth} onClick={v.to_chart}>
                    At birth
                </button>
                <button type="button" aria-pressed={v.grpTiming} onClick={v.to_month}>
                    Timing
                </button>
            </div>
            {v.grpBirth && (
                <div className="ap-strip">
                    <button type="button" aria-pressed={v.seg_chart} onClick={v.to_chart}>
                        For life
                    </button>
                    <button type="button" aria-pressed={v.seg_matrix} onClick={v.to_matrix}>
                        Matrix
                    </button>
                </div>
            )}
            {v.grpTiming && (
                <div className="ap-strip">
                    <button type="button" aria-pressed={v.seg_month} onClick={v.to_month}>
                        This month
                    </button>
                    <button type="button" aria-pressed={v.seg_today} onClick={v.to_today}>
                        Today
                    </button>
                </div>
            )}
        </div>
    );
}
