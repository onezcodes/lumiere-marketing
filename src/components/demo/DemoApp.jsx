import { asset } from '../../version';
import AppScreen from './AppScreen';
import DemoIcon from './DemoIcon';
import DemoModel from './demo-model';
import { PAGE_STARS } from './demo-stars';
import Say from './Say';

function PageSky() {
    return (
        <div className="dm-sky" aria-hidden="true">
            <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMin slice">
                {PAGE_STARS.map(([x, y, r, colour, opacity], i) => (
                    <circle key={i} cx={x} cy={y} r={r} fill={['#fff', '#daf7dc', '#ffd45e'][colour]} opacity={opacity} />
                ))}
            </svg>
        </div>
    );
}

/** Every feature, ticked once tried. */
function Features({ groups }) {
    return groups.map((group) => (
        <section key={group.title} className="dm-group">
            <h3>{group.title}</h3>
            <div>
                {group.items.map((item) => (
                    <button key={item.name} type="button" className={item.cls} onClick={item.go}>
                        <i className="dm-tick" aria-hidden="true">
                            <DemoIcon name="tick" />
                        </i>
                        {item.name}
                        {item.done && <span className="sr"> ✓</span>}
                    </button>
                ))}
            </div>
        </section>
    ));
}

/** Lumi's ticket: what is here, and what is in the app. */
function Ticket({ t, getApp }) {
    const { title, columns, rows, foot } = t.note;

    return (
        <aside className="dm-lnote">
            <h2>
                <Say text={title} />
            </h2>
            <table>
                <thead>
                    <tr>
                        {columns.map((column) => (
                            <th key={column} scope="col">
                                {column}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.map(([here, app]) => (
                        <tr key={app}>
                            <td>
                                <Say text={here} />
                            </td>
                            <td>
                                <i>
                                    <DemoIcon name="tick" />
                                </i>
                                <Say text={app} />
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <div className="dm-lfoot">
                <p>
                    <Say text={foot} />
                </p>
                <a href={getApp}>{t.page.get}</a>
            </div>
        </aside>
    );
}

/** What Lumi suggests next, or the app itself once everything has been tried. */
function NextStep({ g, t, getApp }) {
    if (g.end) {
        return (
            <a className="dm-go" href={getApp}>
                {t.page.get}
            </a>
        );
    }
    return g.has ? (
        <button type="button" className="dm-go" onClick={g.go}>
            {g.next}
        </button>
    ) : null;
}

/**
 * The app demo page. Lumi guides from outside the phone; the app in it works by itself. On a phone the app fills the
 * screen under Lumi, and the feature list opens over it.
 */
export default class DemoApp extends DemoModel {
    render() {
        const { t, lang, switchLang, home, languages } = this.props;
        const v = this.view();
        const { g } = v;
        const getApp = `${home}#get-app`;
        const toggle = Object.values(languages).map(({ meta }) => (
            <a
                key={meta.lang}
                href={`${meta.path}demo/`}
                lang={meta.lang}
                aria-current={meta.lang === lang ? 'page' : undefined}
                onClick={(event) => {
                    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
                    event.preventDefault();
                    if (meta.lang !== lang) switchLang();
                }}
            >
                {meta.short}
            </a>
        ));

        return (
            <div className="dm" lang={lang} data-busy={v.started}>
                <PageSky />
                <header className="dm-head">
                    <a className="dm-logo" href={home}>
                        <img src={asset('/brand/lumiere-L-wordmark-on-dark.svg')} alt="Lumière" width="132" height="30" />
                    </a>
                    <a className="dm-back" href={home} aria-label={t.page.back}>
                        <DemoIcon name="back" />
                        <span>{t.page.back}</span>
                    </a>
                    <p className="dm-pv">
                        Lumière Demo
                        <small>
                            {t.page.verL} {v.ver}
                        </small>
                    </p>
                    <div className="dm-lang" role="group" aria-label="Language">
                        {toggle}
                    </div>
                </header>
                <main className="dm-stage">
                    <section className="dm-guide">
                        <div className="dm-lumi">
                            <img src={asset(g.img)} alt="Lumi" width="190" height="190" />
                        </div>
                        <div className="dm-says" role="status">
                            <h1>
                                <Say text={g.title} />
                            </h1>
                            <p>
                                <Say text={g.body} />
                            </p>
                            <NextStep g={g} t={t} getApp={getApp} />
                        </div>
                    </section>
                    <div className="dm-acts">
                        <button type="button" className="dm-all" aria-expanded={v.isList} onClick={v.toggle}>
                            {t.page.all}
                        </button>
                        <NextStep g={g} t={t} getApp={getApp} />
                    </div>
                    <div className={v.phoneCls}>
                        <AppScreen v={v} t={t} lang={lang} />
                    </div>
                    <div className={v.isList ? 'dm-more is-open' : 'dm-more'}>
                        <div className="dm-lhead">
                            <h2>
                                <Say text={t.page.allT} />
                            </h2>
                            <p className="dm-count">{v.countText}</p>
                            <button type="button" aria-label={t.page.close} onClick={v.toggle}>
                                <DemoIcon name="close" />
                            </button>
                        </div>
                        <Features groups={v.groups} />
                        {v.isList && (
                            <div className="dm-lrow">
                                <img src={asset('/demo-art/pointing.webp')} alt="" />
                                <Ticket t={t} getApp={getApp} />
                            </div>
                        )}
                        <div className="dm-ver">
                            <div className="dm-switch" role="group" aria-label="Phone">
                                <button type="button" aria-pressed={v.isIos} onClick={v.toIos}>
                                    iPhone
                                </button>
                                <button type="button" aria-pressed={v.isAndroid} onClick={v.toAndroid}>
                                    Android
                                </button>
                            </div>
                            <p>
                                {t.page.verL} <b>{v.ver}</b>
                            </p>
                            <p>
                                <Say text={t.page.note} />
                            </p>
                        </div>
                    </div>
                    {v.showNote && (
                        <div className="dm-lrow">
                            <Ticket t={t} getApp={getApp} />
                        </div>
                    )}
                </main>
            </div>
        );
    }
}
