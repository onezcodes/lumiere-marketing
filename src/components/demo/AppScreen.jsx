import { asset } from '../../version';
import DemoDesk from './DemoDesk';
import DemoIcon from './DemoIcon';
import BookingScreen from './screens/BookingScreen';
import ChartScreen, { ChartTabs } from './screens/ChartScreen';
import ChatScreen, { ChatList, MessageBar } from './screens/ChatScreens';
import HomeScreen, { HomeBar } from './screens/HomeScreen';
import MatchScreen, { MatchTabs } from './screens/MatchScreen';
import MatrixScreen from './screens/MatrixScreen';
import MonthScreen from './screens/MonthScreen';
import NoticesScreen from './screens/NoticesScreen';
import ReaderScreen from './screens/ReaderScreen';
import StarCatcherScreen from './screens/StarCatcherScreen';
import StreakScreen from './screens/StreakScreen';
import TodayScreen from './screens/TodayScreen';
import WallpapersScreen from './screens/WallpapersScreen';
import WhoAmIScreen, { GuessSheet } from './screens/WhoAmIScreen';
import YesNoScreen from './screens/YesNoScreen';
import YouScreen from './screens/YouScreen';

/** The open screen, by the name `DemoModel` gives it. */
const SCREENS = {
    home: HomeScreen,
    yesno: YesNoScreen,
    whoami: WhoAmIScreen,
    catch: StarCatcherScreen,
    walls: WallpapersScreen,
    chart: ChartScreen,
    matrix: MatrixScreen,
    today: TodayScreen,
    month: MonthScreen,
    match: MatchScreen,
    chats: ChatList,
    chat: ChatScreen,
    reading: ReaderScreen,
    book: BookingScreen,
    streak: StreakScreen,
    bell: NoticesScreen,
    you: YouScreen,
};

const TABS = [
    ['home', 'Home'],
    ['chart', 'Chart'],
    ['ask', 'Messages'],
    ['match', 'Match'],
    ['you', 'You'],
];

/** Drawn, not real: the time and the signal of the phone around the app. */
function StatusBar() {
    return (
        <>
            <div className="app-status">
                <span>9:41</span>
                <span aria-hidden="true">
                    <svg width="66" height="14" viewBox="0 0 66 14">
                        <g fill="#42273b">
                            <rect y="8" width="3" height="4" rx="1"></rect>
                            <rect x="4.5" y="6" width="3" height="6" rx="1"></rect>
                            <rect x="9" y="3.5" width="3" height="8.5" rx="1"></rect>
                            <rect x="13.5" y="1" width="3" height="11" rx="1"></rect>
                            <path d="M29 3.2a9 9 0 0 1 6.3 2.6l1.2-1.3a10.8 10.8 0 0 0-15 0l1.2 1.3A9 9 0 0 1 29 3.2Zm0 3.7c1.4 0 2.7.5 3.7 1.5l1.2-1.3a7 7 0 0 0-9.8 0l1.2 1.3c1-1 2.3-1.5 3.7-1.5Zm-2.3 3.4L29 12.7l2.3-2.4a3.3 3.3 0 0 0-4.6 0Z"></path>
                            <rect x="44" y="1.5" width="18" height="10" rx="3" fill="none" stroke="#42273b" strokeOpacity=".45"></rect>
                            <rect x="45.5" y="3" width="15" height="7" rx="1.700"></rect>
                            <rect x="63.2" y="4.8" width="1.6" height="3.5" rx=".8" opacity=".5"></rect>
                        </g>
                    </svg>
                </span>
            </div>
            <i className="app-isle" aria-hidden="true"></i>
        </>
    );
}

function TopBar({ v }) {
    return (
        <header className="app-top">
            {v.is.home && <HomeBar v={v} />}
            {v.isChart && (
                <div className="ap-title">
                    <h2>Your birth chart</h2>
                </div>
            )}
            {v.mStart && (
                <div className="ap-title">
                    <h2>Birth chart match</h2>
                </div>
            )}
            {v.is.chats && (
                <div className="ap-title">
                    <h2>Messages</h2>
                </div>
            )}
            {v.is.you && (
                <div className="ap-title">
                    <h2>@guest</h2>
                    <i className="ap-ib" aria-hidden="true">
                        <DemoIcon name="gear" />
                    </i>
                </div>
            )}
            {v.hasBack && (
                <div className="ap-nav">
                    <button type="button" className="ap-bk" aria-label="Back" onClick={v.back}>
                        <DemoIcon name="back" />
                    </button>
                    <h2>{v.backTitle}</h2>
                </div>
            )}
            {v.is.chat && (
                <div className="ap-nav is-chat">
                    <button type="button" className="ap-bk" aria-label="Back" onClick={v.to_chats}>
                        <DemoIcon name="back" />
                    </button>
                    <button type="button" className="ap-peer" onClick={v.to_reading}>
                        <span className="ap-av is-36">
                            <img src={asset('/demo-art/av-cancer-male-2.webp')} alt="" />
                            <i></i>
                        </span>
                        <span>
                            <b>Mira</b>
                            <small>Reader · Active now</small>
                        </span>
                    </button>
                    <i className="ap-ib" aria-hidden="true">
                        <DemoIcon name="more" />
                    </i>
                </div>
            )}
        </header>
    );
}

function TabBar({ v }) {
    return (
        <nav className="app-tabs" aria-label="Lumière">
            {TABS.map(([key, name]) => {
                const { on, go } = v[`tab_${key}`];
                return (
                    <button key={key} type="button" aria-current={on ? 'page' : undefined} aria-label={name} onClick={go}>
                        <DemoIcon name={`tab-${name.toLowerCase()}${on ? '-on' : ''}`} />
                        {on && <span>{name}</span>}
                    </button>
                );
            })}
        </nav>
    );
}

/** The app itself, as wide and tall as the place it is put in. */
export default function AppScreen({ v, t, lang }) {
    const Screen = SCREENS[v.at];

    return (
        <div className={v.appCls} lang={lang}>
            <StatusBar />
            <TopBar v={v} />
            <div className="app-body" ref={v.body}>
                {v.isChart && v.hasSky && <ChartTabs v={v} />}
                {v.step3 && <MatchTabs v={v} t={t} />}
                {v.is.desk ? <DemoDesk t={t} lang={lang} onRead={v.deskDone} /> : <Screen v={v} t={t} />}
            </div>
            {v.is.chat && <MessageBar v={v} />}
            <TabBar v={v} />
            {v.guessing && <GuessSheet v={v} t={t} />}
        </div>
    );
}
