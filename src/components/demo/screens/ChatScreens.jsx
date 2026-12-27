import { asset } from '../../../version';
import DemoIcon from '../DemoIcon';
import Say from '../Say';
export default function ChatScreen({ v, t }) {
    return (
        <div className="ap-chat">
            <p className="ap-note">
                <Say text={t.chatN} />
            </p>
            <p className="ap-in">
                <Say text={t.hi} />
            </p>
            {v.chat.map((c, i) => (
                <p key={i} className={c.cls}>
                    <Say text={c.text} />
                </p>
            ))}
            {v.typing && (
                <div className="ap-in ap-dots" role="status" aria-label="Mira is typing">
                    <i></i>
                    <i></i>
                    <i></i>
                </div>
            )}
        </div>
    );
}

export function ChatList({ v, t }) {
    return (
        <>
            <div className="ap-search">
                <DemoIcon name="search" />
                <span>Search chats</span>
            </div>
            <div>
                <p className="ap-cap is-plain">Active now</p>
                <button type="button" className="ap-act" onClick={v.to_chat}>
                    <span className="ap-av is-58">
                        <img src={asset('/demo-art/av-cancer-male-2.webp')} alt="" />
                        <i></i>
                    </span>
                    Mira
                </button>
            </div>
            <button type="button" className="ap-thr" onClick={v.to_chat}>
                <span className="ap-ringed is-sm">
                    <span className="ap-av is-54">
                        <img src={asset('/demo-art/av-cancer-male-2.webp')} alt="" />
                        <i></i>
                    </span>
                </span>
                <span>
                    <b>
                        Mira<em>Reader</em>
                        <time>now</time>
                    </b>
                    <small>
                        <Say text={t.a.inbox} />
                    </small>
                </span>
                <strong>1</strong>
            </button>
        </>
    );
}

export function MessageBar({ v }) {
    return (
        <div className="ap-foot">
            {v.canAsk && (
                <div className="ap-asks">
                    {v.asks.map((q, i) => (
                        <button key={i} type="button" onClick={q.ask}>
                            <Say text={q.text} />
                        </button>
                    ))}
                </div>
            )}
            <div className="ap-cbar">
                <label>
                    <i>
                        <DemoIcon name="plus" />
                    </i>
                    <input type="text" maxLength="200" aria-label="Message" placeholder="Message" value={v.draft} onChange={v.setDraft} />
                    <i>
                        <DemoIcon name="smile" />
                    </i>
                    <i>
                        <DemoIcon name="photo" />
                    </i>
                </label>
                <button type="button" aria-label="Send" onClick={v.send}>
                    <DemoIcon name="up" />
                </button>
            </div>
        </div>
    );
}
