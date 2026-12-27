import { asset } from '../../../version';
import DemoIcon from '../DemoIcon';
import Say from '../Say';
export default function StarCatcherScreen({ v, t }) {
    return (
        <div className="sc-stage" ref={v.stage}>
            {v.playing && (
                <>
                    <div className="sc-hud">
                        <span className="sc-ib">
                            <DemoIcon name="pause" />
                        </span>
                        <div>
                            <b className="sc-score">0</b>
                            <span className="sc-hearts">
                                <i></i>
                                <i></i>
                                <i></i>
                            </span>
                        </div>
                        <span className="sc-mult">×1</span>
                    </div>
                    <span className="sc-me">
                        <img src={asset('/demo-art/sc-lumi-happy.webp')} alt="" />
                        <img className="b" src={asset('/demo-art/sc-basket-back.webp')} alt="" />
                        <img className="b" src={asset('/demo-art/sc-basket-front.webp')} alt="" />
                    </span>
                </>
            )}
            {v.fresh && (
                <div className="sc-menu">
                    <button type="button" className="sc-ib" aria-label="Back" onClick={v.to_home}>
                        <DemoIcon name="close" />
                    </button>
                    <h2>Star Catcher</h2>
                    <p>
                        <Say text={t.a.scI} />
                    </p>
                    <span className="sc-hero">
                        <img src={asset('/demo-art/sc-lumi-happy.webp')} alt="" />
                        <img className="b" src={asset('/demo-art/sc-basket-back.webp')} alt="" />
                        <img className="b" src={asset('/demo-art/sc-basket-front.webp')} alt="" />
                    </span>
                    <div className="sc-panel">
                        <span>
                            <Say text={t.a.scB} />
                        </span>
                        <b>{v.best}</b>
                    </div>
                    <p className="sc-how">
                        <Say text={t.a.scH} />
                    </p>
                    <button type="button" className="sc-btn" onClick={v.play}>
                        <Say text={t.a.scP} />
                    </button>
                </div>
            )}
            {v.over && (
                <div className="sc-menu" role="status">
                    <button type="button" className="sc-ib" aria-label="Back" onClick={v.to_home}>
                        <DemoIcon name="close" />
                    </button>
                    <h2>{v.score}</h2>
                    <p>
                        <Say text={t.a.scS} />
                    </p>
                    <span className="sc-hero">
                        <img src={asset('/demo-art/sc-lumi-happy.webp')} alt="" />
                        <img className="b" src={asset('/demo-art/sc-basket-back.webp')} alt="" />
                        <img className="b" src={asset('/demo-art/sc-basket-front.webp')} alt="" />
                    </span>
                    <div className="sc-panel">
                        <span>
                            <Say text={t.a.scB} />
                        </span>
                        <b>{v.best}</b>
                    </div>
                    <button type="button" className="sc-btn" onClick={v.play}>
                        <Say text={t.a.scA} />
                    </button>
                </div>
            )}
        </div>
    );
}
