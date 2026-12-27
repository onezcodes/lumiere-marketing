import DemoIcon from '../DemoIcon';
import Say from '../Say';
export default function MatrixScreen({ v, t }) {
    return (
        <>
            <div>
                <h3 className="ap-h">
                    <Say text={t.a.mxT} />
                </h3>
                <p className="ap-c">
                    <Say text={t.a.mxH} />
                </p>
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
                {v.pts.map((p, i) => (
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
            {v.lay_ages && (
                <p className="ap-leg">
                    <i style={{ background: '#42273b' }}></i>
                    <Say text={t.a.lead} />
                </p>
            )}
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
            <p className="ap-c">
                <Say text={t.a.mxA} /> · {v.ageNow}
            </p>
            {v.hasPoint && (
                <section className="ap-card ap-pc" aria-live="polite">
                    <i className={v.point.cls}>{v.point.n}</i>
                    <div>
                        <small>
                            <Say text={v.point.where} />
                        </small>
                        <b>{v.point.title}</b>
                        <p>
                            <Say text={v.point.text} />
                        </p>
                    </div>
                    <button type="button" className="ap-ib" aria-label="Close" onClick={v.closePoint}>
                        <DemoIcon name="close" />
                    </button>
                </section>
            )}
            <div className="ap-krows">
                {v.keyRows.map((k, i) => (
                    <button key={i} type="button" onClick={k.go}>
                        <i className={k.cls}>{k.n}</i>
                        <span>
                            <small>{k.where}</small>
                            <b>{k.title}</b>
                        </span>
                    </button>
                ))}
            </div>
            <p className="ap-c">
                <Say text={t.a.disc} />
            </p>
        </>
    );
}
