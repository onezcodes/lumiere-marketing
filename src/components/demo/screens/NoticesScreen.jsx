import { asset } from '../../../version';
import Say from '../Say';
export default function NoticesScreen({ v, t }) {
    return (
        <>
            <button type="button" className="ap-thr is-n" onClick={v.to_reading}>
                <span className="ap-av is-40">
                    <img src={asset('/demo-art/av-cancer-male-2.webp')} alt="" />
                </span>
                <span>
                    <small className="is-ink">
                        <Say text={t.a.b1} />
                    </small>
                </span>
            </button>
            <button type="button" className="ap-thr is-n" onClick={v.to_home}>
                <span className="ap-av is-40">
                    <img src={asset('/brand/lumiere-app-icon-email.png')} alt="" />
                </span>
                <span>
                    <small className="is-ink">
                        <Say text={t.a.b2} />
                    </small>
                </span>
            </button>
        </>
    );
}
