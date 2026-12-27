import { asset } from '../../../version';
import DemoIcon from '../DemoIcon';
import Say from '../Say';
export default function WallpapersScreen({ v, t }) {
    return (
        <div className="ap-wsheet">
            <div className="ap-title is-in">
                <h3 className="ap-h">Monthly wallpaper</h3>
                <button type="button" className="ap-ib" aria-label="Close" onClick={v.to_home}>
                    <DemoIcon name="close" />
                </button>
            </div>
            <div className="ap-lockshot">
                <img src={asset(v.wallImg)} alt="" />
            </div>
            <div className="ap-looks">
                {v.walls.map((w, i) => (
                    <button key={i} type="button" className={w.cls} aria-pressed={w.on} onClick={w.go}>
                        {w.name}
                    </button>
                ))}
            </div>
            <p className="ap-c">
                <Say text={t.a.waB} />
            </p>
        </div>
    );
}
