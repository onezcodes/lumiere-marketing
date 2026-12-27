import { asset } from '../../../version';
import DemoIcon from '../DemoIcon';
import Say from '../Say';
export default function MatchScreen({ v, t }) {
    return (
        <>
            {v.step1 && (
                <>
                    <div className="ap-prog">
                        {v.steps.map((x, i) => (
                            <i key={i} className={x.cls}></i>
                        ))}
                        <span>{v.stepText}</span>
                    </div>
                    <section className="ap-pairh">
                        <div>
                            <span className="ap-ringed">
                                <img src={asset('/demo-art/av-leo-male-1.webp')} alt="" />
                            </span>
                            <b>You</b>
                            {v.meHere && (
                                <span className="ap-sgn">
                                    <img src={asset(v.me.img)} alt="" />
                                    {v.me.sign}
                                </span>
                            )}
                        </div>
                        <i className="ap-lnk">
                            <DemoIcon name="heart" />
                        </i>
                        <div>
                            <span className="ap-ringed">
                                {v.themHere && <img src={asset('/demo-art/av-taurus-male-3.webp')} alt="" />}
                                {v.themGone && <span className="ap-unk">?</span>}
                            </span>
                            <b>{v.themName}</b>
                            {v.themHere && (
                                <span className="ap-sgn">
                                    <img src={asset(v.them.img)} alt="" />
                                    {v.them.sign}
                                </span>
                            )}
                        </div>
                    </section>
                    <div className="ap-field">
                        <span className="ap-flab">Your birthday</span>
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
                    <label className="ap-field is-text">
                        <span className="ap-flab">Their name (optional)</span>
                        <input type="text" maxLength="30" value={v.name} onChange={v.setName} />
                    </label>
                    <div className="ap-field">
                        <span className="ap-flab">Their birthday</span>
                        <div className="ap-date">
                            <label>
                                <span className="sr">
                                    <Say text={t.their} /> Day
                                </span>
                                <select value={v.th_d} onChange={v.set_th_d}>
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
                                    <Say text={t.their} /> Month
                                </span>
                                <select value={v.th_m} onChange={v.set_th_m}>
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
                                    <Say text={t.their} /> Year
                                </span>
                                <select value={v.th_y} onChange={v.set_th_y}>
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
                    <button type="button" className="ap-btn" onClick={v.toStep2} disabled={v.matchMissing}>
                        Next
                    </button>
                </>
            )}
            {v.step2 && (
                <>
                    <div className="ap-prog">
                        {v.steps.map((x, i) => (
                            <i key={i} className={x.cls}></i>
                        ))}
                        <span>{v.stepText}</span>
                    </div>
                    <div>
                        <p className="ap-b">
                            <b>Current situation</b>
                        </p>
                        <p className="ap-c">
                            <Say text={t.a.siH} />
                        </p>
                        <div className="ap-opts">
                            {v.sits.map((x, i) => (
                                <button key={i} type="button" className={x.cls} aria-pressed={x.on} onClick={x.go}>
                                    {x.name}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="ap-pager is-wide">
                        <button type="button" className="ap-btn is-ghost" onClick={v.toStep1}>
                            Previous
                        </button>
                        <button type="button" className="ap-btn" onClick={v.doMatch}>
                            Check the match
                        </button>
                    </div>
                </>
            )}
            {v.mt.overview && (
                <>
                    <section className="ap-sum">
                        <h3 className="ap-h">Summary and conclusion</h3>
                        <div>
                            <div className="ap-ring">
                                <svg viewBox="0 0 104 104" aria-hidden="true">
                                    <circle cx="52" cy="52" r="45" fill="none" stroke="rgba(218,247,220,.2)" strokeWidth="9"></circle>
                                    <circle cx="52" cy="52" r="45" fill="none" stroke="#9ee493" strokeWidth="9" strokeLinecap="round" strokeDasharray={`${v.m.arc} 283`}></circle>
                                </svg>
                                <b>
                                    <span>{v.m.score}%</span>
                                </b>
                            </div>
                            <div>
                                <p className="ap-c">Overall match</p>
                                <p className="ap-b">
                                    <b>{v.m.title}</b>
                                </p>
                            </div>
                        </div>
                        {v.lines.map((l, i) => (
                            <div key={i} className="ap-sl">
                                <small>{l.label}</small>
                                <p>
                                    <Say text={l.text} />
                                </p>
                            </div>
                        ))}
                        <p className="ap-c">
                            <Say text={t.a.how} />
                        </p>
                    </section>
                    <button type="button" className="ap-btn is-spring" onClick={v.mt_matrix}>
                        Next: Matrix →
                    </button>
                </>
            )}
            {v.mt.matrix && (
                <>
                    <div>
                        <h3 className="ap-h">
                            <Say text={t.a.twoT} />
                        </h3>
                    </div>
                    <div className="ap-lay">
                        <button type="button" aria-pressed={v.lay_key} onClick={v.setLay_key}>
                            Key
                        </button>
                        <button type="button" aria-pressed={v.lay_ages} onClick={v.setLay_ages}>
                            Ages
                        </button>
                        <button type="button" aria-pressed={v.lay_money} onClick={v.setLay_money}>
                            Money & love
                        </button>
                        <button type="button" aria-pressed={v.lay_family} onClick={v.setLay_family}>
                            Family
                        </button>
                    </div>
                    <div className="ap-matrix">
                        <svg viewBox="-182 -182 364 364" aria-hidden="true">
                            <circle r="138" fill="none" stroke="#42273b" strokeOpacity=".22" strokeWidth="1.4"></circle>
                            {v.lay_key && <path d="M0-138V138" fill="none" stroke="#42273b" strokeOpacity=".22" strokeWidth="1.2"></path>}
                            {v.lay_money && (
                                <>
                                    <path d="M138 0H0V138" fill="none" stroke="#42273b" strokeOpacity=".22" strokeWidth="1.2"></path>
                                    <path d="M64 0 92 36 66 66 36 92 0 64" fill="none" stroke="#70566d" strokeWidth="1.4" strokeDasharray="3 4"></path>
                                </>
                            )}
                            {v.lay_family && (
                                <>
                                    <path d="M-97.6-97.6 97.6 97.6" stroke="#70566d" strokeWidth="4"></path>
                                    <path d="M-97.6 97.6 97.6-97.6" stroke="#9ee493" strokeWidth="4"></path>
                                </>
                            )}
                        </svg>
                        {v.agesRing.map((g, i) => (
                            <span key={i} className="ap-age" style={g.style}>
                                {g.t}
                            </span>
                        ))}
                        {v.pts2.map((p, i) => (
                            <button key={i} type="button" className={p.cls} style={p.style} aria-label={p.label} onClick={p.go}>
                                {p.n}
                            </button>
                        ))}
                        {v.lay_key && (
                            <>
                                <span className="ap-mn" style={{ left: '56.59340659340659%', top: '32.41758241758242%' }}>
                                    <Say text={t.a.n1} />
                                </span>
                                <span className="ap-mn" style={{ left: '59.89010989010989%', top: '50.0%' }}>
                                    <Say text={t.a.n2} />
                                </span>
                                <span className="ap-mn" style={{ left: '56.59340659340659%', top: '70.87912087912088%' }}>
                                    <Say text={t.a.n3} />
                                </span>
                            </>
                        )}
                        {v.lay_money && (
                            <>
                                <span className="ap-mm" style={{ left: '78.300%', top: '62.900%' }}>
                                    $
                                </span>
                                <span className="ap-mm" style={{ left: '62.900%', top: '78.300%' }}>
                                    {'♥︎'}
                                </span>
                            </>
                        )}
                    </div>
                    {v.lay_ages && <></>}
                    {v.lay_money && (
                        <p className="ap-leg">
                            <i></i>$ <Say text={t.a.lm} />
                            <i></i>
                            {'♥︎ '}
                            <Say text={t.a.ll} />
                        </p>
                    )}
                    {v.lay_family && (
                        <p className="ap-leg">
                            <i className="is-l" style={{ background: '#70566d' }}></i>
                            <Say text={t.a.l1} />
                            <i className="is-l"></i>
                            <Say text={t.a.l2} />
                        </p>
                    )}
                    <section className="ap-card ap-pc" aria-live="polite">
                        <i className={v.pt2.cls}>{v.pt2.n}</i>
                        <div>
                            <small>
                                <Say text={v.pt2.where} />
                            </small>
                            <b>{v.pt2.title}</b>
                            <p>
                                <Say text={v.pt2.text} />
                            </p>
                        </div>
                    </section>
                    <button type="button" className="ap-btn is-spring" onClick={v.mt_mahabote}>
                        Next: <Say text={t.a.mhTab} /> →
                    </button>
                </>
            )}
            {v.mt.mahabote && (
                <>
                    <div>
                        <h3 className="ap-h">
                            <Say text={t.a.mhT} />
                        </h3>
                        <p className="ap-c">
                            <Say text={t.a.mhH} />
                        </p>
                        <section className="ap-card">
                            <div className="ap-two">
                                <div className="ap-dc">
                                    <i>{v.me.animal}</i>
                                    <b>{v.me.day}</b>
                                    <small>You</small>
                                    <small>{v.me.direction}</small>
                                </div>
                                <span className={v.m.relCls}>{v.m.rel}</span>
                                <div className="ap-dc">
                                    <i>{v.them.animal}</i>
                                    <b>{v.them.day}</b>
                                    <small>{v.themName}</small>
                                    <small>{v.them.direction}</small>
                                </div>
                            </div>
                            <div className="ap-sbar">
                                <p>
                                    <span>
                                        <Say text={t.a.mhS} />
                                    </span>
                                    <em>{v.m.mahaWord}</em>
                                    <b>{v.m.maha}%</b>
                                </p>
                                <i style={v.m.mahaStyle}></i>
                            </div>
                            <p className="ap-c is-ink">
                                <Say text={v.m.text} />
                            </p>
                            <div className="ap-adv">
                                <b>
                                    <Say text={v.m.advT} />
                                </b>
                                <p>
                                    <Say text={v.m.adv} />
                                </p>
                            </div>
                        </section>
                    </div>
                    <button type="button" className="ap-btn is-spring" onClick={v.mt_zodiac}>
                        Next: Zodiac →
                    </button>
                </>
            )}
            {v.mt.zodiac && (
                <>
                    <div>
                        <h3 className="ap-h">Zodiac comparison</h3>
                        <p className="ap-c">
                            <Say text={t.a.zcH} />
                        </p>
                        <section className="ap-card">
                            <div className="ap-two">
                                <div className="ap-dc">
                                    <img src={asset(v.me.img)} alt="" />
                                    <b>{v.me.sign}</b>
                                    <small>You</small>
                                </div>
                                <span className="ap-hh">
                                    <DemoIcon name="love" />
                                </span>
                                <div className="ap-dc">
                                    <img src={asset(v.them.img)} alt="" />
                                    <b>{v.them.sign}</b>
                                    <small>{v.themName}</small>
                                </div>
                            </div>
                            <div className="ap-sbar">
                                <p>
                                    <span>Zodiac match</span>
                                    <em>{v.m.zodWord}</em>
                                    <b>{v.m.zod}%</b>
                                </p>
                                <i style={v.m.zodStyle}></i>
                            </div>
                        </section>
                    </div>
                    <div>
                        <h3 className="ap-h">Zodiac match in detail</h3>
                        <p className="ap-c">
                            <Say text={t.a.zoH} />
                        </p>
                        <section className="ap-card">
                            {v.m.areas.map((x, i) => (
                                <p key={i} className="ap-area">
                                    <span>{x.name}</span>
                                    <b>{x.v}</b>
                                    <i style={x.style}></i>
                                </p>
                            ))}
                        </section>
                    </div>
                    <button type="button" className="ap-btn is-ghost" onClick={v.back}>
                        Match someone else
                    </button>
                </>
            )}
        </>
    );
}

export function MatchTabs({ v, t }) {
    return (
        <div className="ap-seg is-4">
            <button type="button" aria-pressed={v.mt.overview} onClick={v.mt_overview}>
                Overview
            </button>
            <button type="button" aria-pressed={v.mt.matrix} onClick={v.mt_matrix}>
                Matrix
            </button>
            <button type="button" aria-pressed={v.mt.mahabote} onClick={v.mt_mahabote}>
                <Say text={t.a.mhTab} />
            </button>
            <button type="button" aria-pressed={v.mt.zodiac} onClick={v.mt_zodiac}>
                Zodiac
            </button>
        </div>
    );
}
