import { Component } from 'react';
import { site } from '../../content/site';
import { VERSION } from '../../version';
import { SKY } from './sky';
import { playStarCatcher } from './star-catcher';

/** Birthplaces: name, latitude, longitude, hours ahead of UTC. */
const TOWNS = [
    ['Yangon', 16.8409, 96.1735, 6.5],
    ['Mandalay', 21.9747, 96.0836, 6.5],
    ['Naypyidaw', 19.745, 96.1297, 6.5],
    ['Taunggyi', 20.789, 97.038, 6.5],
    ['Mawlamyine', 16.4905, 97.6283, 6.5],
    ['Pathein', 16.7792, 94.7321, 6.5],
    ['Myitkyina', 25.3831, 97.3964, 6.5],
    ['Sittwe', 20.1462, 92.8984, 6.5],
    ['Bangkok', 13.754, 100.5014, 7],
];
const YEAR = new Date().getFullYear();

/**
 * Everything the demo app knows and does. `DemoApp` draws what `view()` gives. The sums are the app's own: the Destiny
 * Matrix, Mahabote and zodiac matches, lucky numbers and month colours follow its Swift files, and the sky is worked out in sky.js.
 */
export default class DemoModel extends Component {
    state = {};
    componentDidMount() {
        this.setState({ ready: true, ...(/Android/.test(navigator.userAgent) ? { device: 'android' } : {}) });
    }
    componentWillUnmount() {
        clearTimeout(this.wait);
        this.stopGame?.();
    }
    get s() {
        const base = {
            at: 'home',
            done: {},
            me: { d: '', m: '', y: '', t: '', p: '0' },
            th: { d: '', m: '', y: '' },
            ask: '',
            credits: 300,
            device: 'ios',
            chat: [],
            point: '',
            day: 0,
            wall: 0,
            slot: 0,
            layer: 'key',
            mstep: 1,
            mtab: 'overview',
            sit: 0,
            name: '',
        };
        return { ...base, ...this.state };
    }
    put(next, top) {
        this.setState(next);
        if (top)
            requestAnimationFrame(() => {
                if (this.body) this.body.scrollTop = 0;
            });
    }
    down() {
        setTimeout(() => {
            if (this.body) this.body.scrollTop = this.body.scrollHeight;
        }, 60);
    }
    finish(k, next = {}, top = true) {
        this.put({ ...next, done: { ...this.s.done, [k]: 1 } }, top);
    }
    go(at) {
        this.stopGame?.();
        clearTimeout(this.wait);
        const needs = ['matrix', 'today', 'month'].includes(at),
            to = needs && !this.s.sky ? 'chart' : at,
            next = { at: to, list: false, playing: false, fan: '', guessing: false, spend: undefined, taking: undefined };
        if (['matrix', 'today', 'month'].includes(to)) this.finish(to, next);
        else this.put(next, true);
    }
    isDate(b) {
        return !!(b.d && b.m && b.y) && new Date(+b.y, +b.m - 1, +b.d).getDate() === +b.d;
    }
    reduce(n) {
        while (n > 22) n = [...String(n)].reduce((a, c) => a + +c, 0);
        return n || 22;
    }
    // The app's DestinyMatrix, point by point.
    matrix(b) {
        const r = this.reduce,
            a = r(+b.d),
            t = r(+b.m),
            c = r([...b.y].reduce((x, y) => x + +y, 0)),
            d = r(a + t + c);
        return { a, b: t, c, d, e: r(a + t + c + d), f: r(a + t), g: r(t + c), h: r(c + d), i: r(d + a) };
    }
    sign(b) {
        const S = [321, 420, 521, 621, 723, 823, 923, 1023, 1122, 1222, 120, 219],
            v = +b.m * 100 + +b.d;
        if (v >= 1222 || v < 120) return 9;
        if (v < 219) return 10;
        if (v < 321) return 11;
        let i = 0;
        for (let k = 0; k < 9; k++) if (v >= S[k]) i = k;
        return i;
    }
    weekday(b, t) {
        const w = new Date(+b.y, +b.m - 1, +b.d).getDay();
        return w === 3 && +t >= 12 ? 7 : w;
    }
    person(b, T) {
        if (!this.isDate(b)) return null;
        const i = this.sign(b),
            w = this.weekday(b, b.t ?? 6.5),
            friend = [3, 4, 5, 0, 1, 2, 7, 6][w],
            enemy = [4, 5, 6, 7, 0, 1, 2, 3][w];
        return {
            i,
            w,
            sign: T.signs[i],
            img: '/zodiac/' + T.slugs[i] + '.webp',
            about: T.about[i],
            day: T.days[w][0],
            animal: T.days[w][1],
            direction: T.days[w][2],
            friend: T.days[friend][0],
            enemy: T.days[enemy][0],
            fw: friend,
            ew: enemy,
        };
    }
    // The app's ZodiacMatch, MahaboteMatch and MatchScoreService.
    match(T) {
        const s = this.s,
            a = this.person(s.me, T),
            b = this.person(s.th, T);
        if (!a || !b) return { areas: [] };
        const n = Math.abs(a.i - b.i),
            gap = Math.min(n, 12 - n),
            x = a.i % 4,
            y = b.i % 4,
            key = x === y ? 's' + x : [Math.min(x, y), Math.max(x, y)].join('');
        const zod = Math.min(100, Math.max(0, [76, 58, 82, 48, 90, 42, 68][gap] + (x === y ? 6 : key === '02' || key === '13' ? 4 : -4) + (a.i % 3 === b.i % 3 ? -2 : 2)));
        const E = {
            Emotions: { s0: 70, s1: 80, s2: 75, s3: 95, 13: 85, '02': 70, 23: 50, '01': 55, 12: 50, '03': 45 },
            Communication: { s0: 80, s1: 70, s2: 95, s3: 75, '02': 90, 13: 70, 23: 60, 12: 55, '01': 55, '03': 50 },
            Trust: { s0: 65, s1: 95, s2: 60, s3: 85, 13: 90, '02': 65, '01': 55, 12: 55, 23: 50, '03': 50 },
            Fun: { s0: 90, s1: 70, s2: 85, s3: 70, '02': 95, 13: 75, '01': 55, 23: 55, 12: 55, '03': 50 },
        };
        const areas = [
            ['Emotions', E.Emotions[key]],
            ['Communication', E.Communication[key]],
            ['Trust', E.Trust[key]],
            ['Values', [85, 60, 85, 45, 90, 45, 60][gap]],
            ['Attraction', [75, 55, 70, 80, 85, 60, 90][gap]],
            ['Fun', E.Fun[key]],
        ].map(([name, v]) => ({ name, v, style: { '--v': v + '%' } }));
        const rel = a.w === b.w ? 0 : a.fw === b.w ? 1 : a.ew === b.w ? 2 : 3,
            maha = [80, 90, 35, 65][rel];
        const r = this.reduce,
            p = this.matrix(s.me),
            q = this.matrix(s.th),
            P = Object.fromEntries(Object.keys(p).map((k) => [k, r(p[k] + q[k])])),
            b2 = r(P.b + r(P.b + P.e)),
            c1 = r(P.c + P.e),
            d1 = r(P.d + P.e),
            d2 = r(P.d + d1),
            cross = r(c1 + d1),
            warn = [13, 15, 16, 18];
        const str = (v) => (warn.includes(v) ? 25 : [1, 3, 6, 10, 11, 14, 17, 19, 21].includes(v) ? 90 : 60);
        const mat = Math.floor([str(r(d1 + cross)), str(r(c1 + cross)), str(b2), str(P.e), Math.floor((str(P.d) + str(d1) + str(d2)) / 3)].reduce((u, v) => u + v) / 5);
        const all = Math.min(100, Math.max(0, Math.round(mat * 0.5 + zod * 0.3 + maha * 0.2) - 5 * [b2, P.e, d1, d2, P.d].filter((v) => warn.includes(v)).length));
        return {
            score: all,
            arc: Math.round(all * 2.827),
            title: T.verdict[all >= 80 ? 0 : all >= 65 ? 1 : all >= 50 ? 2 : 3],
            zod,
            maha,
            mat,
            areas,
            rel: T.rel[rel][0],
            text: T.rel[rel][1],
            core: P.e + ' • ' + T.arcana[P.e - 1],
            coreText: T.meaning[P.e - 1],
        };
    }
    birth(b) {
        const t = b.t === '' ? 12 : +b.t,
            p = TOWNS[+b.p];
        return { jd: SKY.jd(+b.y, +b.m, +b.d, t - p[3]), p, known: b.t !== '' };
    }
    tone(jd, natal) {
        const a = Math.abs(SKY.moon(jd) - natal) % 360,
            x = Math.min(a, 360 - a);
        return Math.abs(x - 120) < 16 || Math.abs(x - 60) < 12 || x < 10 ? 0 : Math.abs(x - 90) < 13 || x > 166 ? 2 : 1;
    }
    // Star Catcher: Lumi follows the finger, stars and signs give points, a meteor or three misses cost hearts.
    startGame() {
        this.put({ playing: true, over: false });
        setTimeout(() => {
            if (this.stage) this.stopGame = playStarCatcher(this.stage, (score) => this.finish('catch', { playing: false, over: true, score, best: Math.max(score, this.s.best ?? 0) }, false));
        }, 80);
    }
    say(text, reply) {
        const chat = [...this.s.chat, { me: true, text }];
        this.put({ chat, typing: true, draft: '' });
        this.down();
        this.wait = setTimeout(() => this.finish('chat', { chat: [...chat, { me: false, text: reply }], typing: false }, false) || this.down(), 1500);
    }
    view() {
        const T = this.props.t.js,
            s = this.s,
            D = s.done,
            my = T.num,
            num = (n) => (my ? [...String(n)].map((c) => my[c] ?? c).join('') : String(n));
        const list = ['card', 'post', 'yesno', 'whoami', 'catch', 'walls', 'desk', 'chart', 'matrix', 'today', 'month', 'match', 'chat', 'reading', 'book', 'streak'],
            where = { card: 'home', post: 'home' };
        const jump = (k) => this.go(where[k] ?? k),
            count = list.filter((k) => D[k]).length;
        const now = s.at === 'home' ? (s.open ? 'post' : 'card') : s.at === 'you' ? 'streak' : s.at === 'chats' || s.at === 'bell' ? 'chat' : s.at;
        const next = ['card', 'yesno', 'desk', 'chart', 'matrix', 'today', 'match', 'whoami', 'catch', 'chat', 'reading', 'book', 'month', 'walls', 'post', 'streak'].find((k) => !D[k] && k !== now);
        const talk = (D[now] ? T.after : T.before)[now],
            m = this.match(T),
            me = this.person(s.me, T),
            them = this.person(s.th, T);
        const g = {
            img: '/demo-art/' + talk[0] + '.webp',
            title: talk[1].replace('{score}', num(m.score)),
            body: talk[2],
            has: !!D[now] && !!next,
            end: !!D[now] && !next,
            next: next ? T.next.replace('{x}', T.names[next]) : '',
            go: () => jump(next),
        };
        if (g.end) Object.assign(g, { img: '/demo-art/cheer.webp', title: T.end[0], body: T.end[1] });
        const screens = ['home', 'desk', 'yesno', 'whoami', 'catch', 'walls', 'chart', 'matrix', 'today', 'month', 'match', 'chats', 'chat', 'reading', 'book', 'streak', 'bell', 'you'],
            tabOf = {
                home: 'home',
                desk: 'home',
                streak: 'home',
                bell: 'home',
                yesno: 'home',
                whoami: 'home',
                catch: 'home',
                walls: 'home',
                chart: 'chart',
                matrix: 'chart',
                today: 'chart',
                month: 'chart',
                match: 'match',
                chats: 'ask',
                chat: 'ask',
                reading: 'ask',
                book: 'ask',
                you: 'you',
            },
            tab = tabOf[s.at];
        const v = {
            deskDone: () => this.finish('desk', {}, false),
            g,
            showNote: !g.end,
            m,
            me: me ?? {},
            them: them ?? {},
            is: Object.fromEntries(screens.map((k) => [k, k === s.at])),
            body: (e) => {
                if (e) this.body = e;
            },
            isChart: tab === 'chart',
            hasBack: ['yesno', 'desk', 'whoami', 'catch', 'streak', 'bell', 'reading', 'book'].includes(s.at) || (s.at === 'match' && s.mstep === 3),
            back: () =>
                s.at === 'match'
                    ? this.put({ mstep: 1, matched: false, th: { d: '', m: '', y: '' }, name: '' }, true)
                    : s.spend !== undefined || s.taking !== undefined
                      ? this.put({ spend: undefined, taking: undefined }, true)
                      : this.go(tab === 'home' ? 'home' : s.at === 'book' ? 'reading' : 'chats'),
            backTitle: s.at === 'match' ? 'Birth chart match' : (T.titles[s.at] ?? ''),
            countText: T.count.replace('{n}', num(count)).replace('{all}', num(list.length)),
            groups: T.groups.map(([title, ks]) => ({
                title,
                items: ks.map((k) => ({ name: T.names[k], cls: 'dm-chip' + (D[k] ? ' is-done' : '') + (k === now ? ' is-on' : ''), done: !!D[k], go: () => jump(k) })),
            })),
            isList: !!s.list,
            toggle: () => this.put({ list: !s.list }),
            noPick: s.pick === undefined,
            hasPick: s.pick !== undefined,
            card: { ...T.cards[s.pick ?? 0] },
            postShut: !s.open,
            postOpen: !!s.open,
            openPost: () => this.finish('post', { open: true }, false),
            fanReady: !s.fan && s.drew === undefined,
            fanSpin: s.fan === 'spin',
            fanOpen: s.drew === undefined,
            hasDrew: s.drew !== undefined,
            ask: s.ask,
            hasAsk: !!s.ask.trim() && (s.fan === 'spin' || s.drew !== undefined),
            setAsk: (e) => this.put({ ask: e.target.value }),
            shuffle: () => this.put({ fan: 'spin' }),
            askAgain: () => this.put({ drew: undefined, fan: '', ask: '' }, true),
            fanCls: 'ap-wheelof' + (s.fan === 'spin' ? ' is-spin' : ''),
            fan:
                s.at === 'yesno' && s.drew === undefined
                    ? Array.from({ length: 78 }, (_, i) => ({
                          style: { transform: 'rotate(' + (i * 360) / 78 + 'deg)' },
                          label: 'Card ' + (i + 1),
                          go: () => (this.s.fan === 'spin' ? this.finish('yesno', { drew: (i * 7) % T.answers.length, fan: '' }) : this.put({ fan: 'spin' })),
                      }))
                    : [],
            ans: { ...T.answers[s.drew ?? 0], cls: 'ap-verdict is-' + T.answers[s.drew ?? 0].verdict.toLowerCase() },
            scen: { n: 'Scenario ' + ((s.clue ?? 0) + 1) + ' of 3', text: T.clues[s.clue ?? 0] },
            bars: [0, 1, 2].map((i) => ({ cls: i <= (s.clue ?? 0) ? 'is-on' : '' })),
            noBackClue: !(s.clue > 0),
            noNextClue: (s.clue ?? 0) > 1,
            prevClue: () => this.put({ clue: Math.max(0, (s.clue ?? 0) - 1) }),
            addClue: () => this.put({ clue: Math.min(2, (s.clue ?? 0) + 1) }),
            lockText: 'Lock in a guess · ' + (3 - (s.clue ?? 0)) + (s.clue === 2 ? ' point' : ' points'),
            lockNow: 'Lock in · ' + (3 - (s.clue ?? 0)) + (s.clue === 2 ? ' point' : ' points'),
            noGuess: s.guess === undefined,
            hasGuess: s.guess !== undefined,
            right: s.guess === 0,
            wrong: s.guess !== undefined && s.guess !== 0,
            openGuess: () => this.put({ guessing: true, sus: undefined }),
            closeGuess: () => this.put({ guessing: false }),
            guessing: !!s.guessing,
            noSus: s.sus === undefined,
            lockIn: () => this.finish('whoami', { guess: s.sus, guessing: false }),
            guessAgain: () => this.put({ guess: undefined, clue: 0 }, true),
            players: [
                ['Zaw', 'Cancer', 1, 'capricorn-male-1'],
                ['Nilar', 'Leo', 0, 'capricorn-female-2'],
                ['Ko Ko', 'Libra', 3, 'scorpio-male-3'],
                ['May', 'Virgo', 2, 'capricorn-female-1'],
            ].map(([name, sign, i, av]) => ({ name, sign, img: '/demo-art/av-' + av + '.webp', on: s.sus === i, cls: 'ap-suspect' + (s.sus === i ? ' is-on' : ''), go: () => this.put({ sus: i }) })),
            stage: (e) => {
                if (e) this.stage = e;
            },
            playing: !!s.playing,
            over: !!s.over,
            fresh: !s.playing && !s.over,
            score: num(s.score ?? 0),
            best: num(s.best ?? 0),
            play: () => this.startGame(),
            wallImg: '/wallpapers/' + T.walls[s.wall] + '-lock-360.webp',
            walls: T.walls.map((w, i) => ({
                img: '/wallpapers/' + w + '-lock-360.webp',
                label: w,
                on: i === s.wall,
                name: w[0].toUpperCase() + w.slice(1),
                cls: 'ap-look' + (i === s.wall ? ' is-on' : ''),
                go: () => this.finish('walls', { wall: i }, false),
            })),
            noSky: !s.sky,
            hasSky: !!s.sky,
            meMissing: !this.isDate(s.me),
            showSky: () => this.finish('chart', { sky: true }),
            editSky: () => this.put({ sky: false }, true),
            opt_d: Array.from({ length: 31 }, (_, i) => ({ v: String(i + 1), t: i + 1 })),
            opt_m: T.months.map((t, i) => ({ v: String(i + 1), t })),
            opt_y: Array.from({ length: YEAR - 1949 }, (_, i) => ({ v: String(YEAR - i), t: YEAR - i })),
            opt_t: Array.from({ length: 48 }, (_, i) => ({ v: String(i / 2), t: String(Math.floor(i / 2)).padStart(2, '0') + (i % 2 ? ':30' : ':00') })),
            opt_p: TOWNS.map((p, i) => ({ v: String(i), t: p[0] })),
            step1: s.mstep === 1,
            step2: s.mstep === 2,
            step3: s.mstep === 3 && s.at === 'match',
            stepText: num(s.mstep) + ' / ' + num(3),
            steps: [1, 2, 3].map((i) => ({ cls: i <= s.mstep ? 'is-on' : '' })),
            meGone: !me,
            meHere: !!me,
            themGone: !them,
            themHere: !!them,
            themName: s.name.trim() || 'Them',
            name: s.name,
            setName: (e) => this.put({ name: e.target.value }),
            matchMissing: !this.isDate(s.me) || !this.isDate(s.th),
            toStep1: () => this.put({ mstep: 1 }, true),
            toStep2: () => this.put({ mstep: 2, sky: true }, true),
            doMatch: () => this.finish('match', { matched: true, mstep: 3, mtab: 'overview' }),
            sits: ['Crush', 'Talking', 'Dating', 'Engaged', 'Married', 'It’s complicated', 'Ex', 'Friends'].map((name, i) => ({
                name,
                on: i === s.sit,
                cls: 'ap-opt' + (i === s.sit ? ' is-on' : ''),
                go: () => this.put({ sit: i }),
            })),
            mt: Object.fromEntries(['overview', 'matrix', 'mahabote', 'zodiac'].map((k) => [k, s.mstep === 3 && s.mtab === k])),
            chat: s.chat.map((c) => ({ text: c.text, cls: c.me ? 'ap-out' : 'ap-in' })),
            typing: !!s.typing,
            asks: T.asks.filter((q) => !s.chat.some((c) => c.text === q.text)).map((q) => ({ text: q.text, ask: () => this.say(q.text, q.reply) })),
            canAsk: !s.typing,
            draft: s.draft ?? '',
            setDraft: (e) => this.put({ draft: e.target.value }),
            send: () => {
                if ((s.draft ?? '').trim() && !s.typing) this.say(s.draft.trim(), T.auto);
            },
            credits: num(s.credits),
            readList: s.spend === undefined && s.got === undefined,
            spending: s.spend !== undefined,
            spendName: T.topics[s.spend ?? 0][0],
            topics: T.topics.map((t, i) => ({ name: t[0], go: () => this.put({ spend: i }, true) })),
            order: () => this.finish('reading', { got: s.spend, spend: undefined, credits: s.credits - 100 }),
            hasGot: s.got !== undefined && s.spend === undefined,
            got: { name: T.topics[s.got ?? 0][0], text: T.topics[s.got ?? 0][1] },
            readMore: () => this.put({ got: undefined }, true),
            follow: () => this.put({ follow: !s.follow }),
            followText: s.follow ? 'Following' : 'Follow',
            followCls: 'ap-btn' + (s.follow ? ' is-ghost' : ' is-spring'),
            followers: num(s.follow ? 4 : 3),
            slotList: s.taking === undefined && s.booked === undefined,
            taking: s.taking !== undefined,
            hasBooked: s.booked !== undefined && s.taking === undefined,
            slots: T.slots.map((name, i) => ({ name, go: () => this.put({ taking: i, agreed: false }, true) })),
            takeName: T.slots[s.taking ?? 0],
            agreed: !!s.agreed,
            notAgreed: !s.agreed,
            agree: () => this.put({ agreed: !s.agreed }),
            doBook: () => this.finish('book', { booked: s.taking, taking: undefined }),
            booked: T.slots[s.booked ?? 0],
            bookedLine: s.booked === undefined ? T.noBook : 'Mira • ' + T.slots[s.booked],
            mt_overview: () => this.put({ mtab: 'overview' }, true),
            mt_matrix: () => this.put({ mtab: 'matrix' }, true),
            mt_mahabote: () => this.put({ mtab: 'mahabote' }, true),
            mt_zodiac: () => this.put({ mtab: 'zodiac' }, true),
            at: s.at,
            appCls: 'app is-' + s.at,
            mStart: s.at === 'match' && s.mstep !== 3,
            noTime2: s.me.t === '',
            pick0: () => this.finish('card', { pick: 0 }, false),
            pick1: () => this.finish('card', { pick: 1 }, false),
            pick2: () => this.finish('card', { pick: 2 }, false),
            z0: num(0),
            followN: num(s.follow ? 1 : 0),
            readN: num(s.got === undefined ? 0 : 1),
            ...Object.fromEntries(
                ['ch', 'ba', 'lu', 'pl'].map((k) => [
                    'jump_' + k,
                    (e) => {
                        e.preventDefault();
                        const x = this.body?.querySelector('#' + k);
                        if (x) this.body.scrollTo({ top: x.offsetTop - 12, behavior: 'smooth' });
                    },
                ]),
            ),
            noStreak: !s.streak,
            hasStreak: !!s.streak,
            streakN: num(s.streak ? 1 : 0),
            week: Array.from({ length: 7 }, (_, i) => {
                const d = new Date();
                d.setDate(d.getDate() - 6 + i);
                return { d: 'SMTWTFS'[d.getDay()], cls: 'ap-wk' + (i === 6 ? (s.streak ? ' is-done' : ' is-today') : '') };
            }),
            claim: () => this.finish('streak', { streak: true }, false),
            isIos: s.device === 'ios',
            isAndroid: s.device !== 'ios',
            toIos: () => this.put({ device: 'ios' }),
            toAndroid: () => this.put({ device: 'android' }),
            ver: site.appVersions[s.device],
            phoneCls: 'dm-phone' + (s.device === 'ios' ? '' : ' is-android'),
            build: VERSION || 'dev',
            switchLang: this.props.switchLang,
            started: count > 0,
            planets: [],
            ticks: [],
            pts: [],
            pts2: [],
            days: [],
            pads: [],
            big: {},
            now: {},
            dayInfo: {},
            point: {},
            hasPoint: false,
            aspects: [],
            els: [],
            transits: [],
            focus: [],
            lucky: { n: [], c: [] },
            life: { n: [], c: [] },
            sky3: [],
            guide: !!s.guide,
            toggleGuide: () => this.put({ guide: !s.guide }),
            known: this.s.me.t !== '',
            flipTime: () => this.put({ me: { ...this.s.me, t: this.s.me.t === '' ? '6.5' : '' } }),
            knownCls: 'ap-switch' + (s.me.t !== '' ? ' is-on' : ''),
        };
        for (const k of ['home', 'desk', 'streak', 'bell', 'yesno', 'whoami', 'catch', 'walls', 'chart', 'matrix', 'today', 'month', 'match', 'chats', 'chat', 'reading', 'book', 'you'])
            v['to_' + k] = () => this.go(k);
        for (const k of ['chart', 'matrix', 'today', 'month']) v['seg_' + k] = k === s.at;
        v.grpBirth = s.at === 'chart' || s.at === 'matrix';
        v.grpTiming = !v.grpBirth;
        for (const k of ['key', 'ages', 'money', 'family']) {
            v['lay_' + k] = k === s.layer;
            v['setLay_' + k] = () => this.put({ layer: k });
        }
        v.hello = v.moonLine = v.moonIn = '\u00a0';
        if (s.ready) {
            const H = new Date().getHours(),
                EL = SKY.all(Date.now() / 86400000 + 2440587.5),
                gone = SKY.n(EL.Moon - EL.Sun);
            v.hello = H >= 5 && H < 12 ? 'Good morning' : H >= 12 && H < 17 ? 'Good afternoon' : H >= 17 && H < 22 ? 'Good evening' : 'Still up';
            v.moonLine = (gone < 180 ? 'Waxing ' : 'Waning ') + (Math.floor((gone % 180) / 12) + 1);
            v.moonIn = 'Moon in ' + T.signs[Math.floor(EL.Moon / 30) % 12];
        }
        for (const [k, to] of [
            ['home', 'home'],
            ['chart', 'chart'],
            ['ask', 'chats'],
            ['match', 'match'],
            ['you', 'you'],
        ])
            v['tab_' + k] = { on: k === tab, off: k !== tab, go: () => this.go(to) };
        for (const w of ['me', 'th'])
            for (const f of ['d', 'm', 'y', 't', 'p']) {
                v[w + '_' + f] = s[w][f] ?? '';
                v['set_' + w + '_' + f] = (e) => this.put({ [w]: { ...this.s[w], [f]: e.target.value } });
            }
        // Destiny Matrix, laid out as in the app: a ring of ages, with layers for the lines inside.
        const full = (M) => {
            const r = this.reduce,
                o = { ...M };
            for (const k of ['a', 'b', 'c', 'd']) {
                o[k + '1'] = r(M[k] + M.e);
                o[k + '2'] = r(M[k] + o[k + '1']);
            }
            o.cross = r(o.c1 + o.d1);
            o.money = r(o.c1 + o.cross);
            o.love = r(o.d1 + o.cross);
            'afbgchdi'.split('').forEach((k, i, R) => (o['m' + i] = r(M[k] + M[R[(i + 1) % 8]])));
            return o;
        };
        const seats = (M, years, sel, pick) => {
            const now = years === null ? -1 : Math.floor((years % 80) / 5),
                L = s.layer,
                out = [],
                warn = [13, 15, 16, 18],
                R = 'afbgchdi',
                add = (id, x, y, r, look) =>
                    out.push({
                        n: num(M[id]),
                        label: M[id] + ' ' + T.arcana[M[id] - 1],
                        cls: 'ap-seat is-' + look + (look === 'key' && warn.includes(M[id]) ? ' is-warn' : '') + (sel === id ? ' is-on' : ''),
                        style: { left: 50 + x / 3.64 + '%', top: 50 + y / 3.64 + '%', width: (r * 2) / 3.64 + '%', '--r': r },
                        go: () => pick(id),
                    });
            for (let i = 0; i < 16; i++) {
                const dec = i % 2 === 0;
                if (!dec && L !== 'ages' && i !== now) continue;
                const id = dec ? R[i / 2] : 'm' + (i - 1) / 2,
                    a = Math.PI + (i * Math.PI) / 8;
                add(
                    id,
                    138 * Math.cos(a),
                    138 * Math.sin(a),
                    dec ? 18 : 13,
                    L === 'key' && id === 'd' ? 'key' : i === now ? 'now' : L === 'ages' || (L === 'family' && 'fghi'.includes(id)) ? 'plain' : 'soft',
                );
            }
            if (L === 'key') {
                add('b2', 0, -64, 17, 'key');
                add('e', 0, 0, 29, 'key');
                add('d1', 0, 58, 15, 'key');
                add('d2', 0, 94, 15, 'key');
            } else if (L === 'ages') add('e', 0, 0, 27, 'soft');
            else if (L === 'money') {
                add('e', 0, 0, 27, 'soft');
                add('c1', 64, 0, 15, 'plain');
                add('money', 92, 36, 15, 'line');
                add('cross', 66, 66, 15, 'plain');
                add('love', 36, 92, 15, 'line');
                add('d1', 0, 64, 15, 'plain');
            } else add('e', 0, 0, 27, 'key');
            return out;
        };
        const about = (M, id) => ({
            title: M[id] + ' · ' + T.arcana[M[id] - 1],
            n: num(M[id]),
            text: T.meaning[M[id] - 1],
            where: id === 'b2' ? T.n3[0] : id === 'e' ? T.n3[1] : 'd1 d2'.includes(id) ? T.n3[2] : (T.places[id] ?? T.names.matrix),
            cls: 'ap-num' + ([13, 15, 16, 18].includes(M[id]) ? ' is-warn' : ''),
        });
        v.agesRing = Array.from({ length: 8 }, (_, i) => {
            const a = Math.PI + (i * Math.PI) / 4,
                r = 138 + (i % 2 ? 37 : 31);
            return { t: num(i * 10), style: { left: 50 + (r * Math.cos(a)) / 3.64 + '%', top: 50 + (r * Math.sin(a)) / 3.64 + '%' } };
        });
        if (s.sky && me && (tab === 'chart' || s.at === 'you')) {
            const b = this.birth(s.me),
                sky = SKY.all(b.jd),
                later = SKY.all(b.jd + 0.5),
                up = SKY.rising(b.jd, b.p[1], b.p[2]),
                sg = (x) => Math.floor(x / 30) % 12,
                start = b.known ? up : 0,
                at = (x, r) => {
                    const a = (180 + start - x) * SKY.r;
                    return [150 + r * Math.cos(a), 150 + r * Math.sin(a)].map((n) => +n.toFixed(1));
                };
            const E4 = ['fire', 'earth', 'air', 'water'],
                EC = ['#ec7d5b', '#c49a3a', '#8e9be8', '#57a7d2'],
                Z = '♈♉♊♋♌♍♎♏♐♑♒♓',
                gl = (i) => Z[i] + '\uFE0E',
                G = { Sun: '☉', Moon: '☽', Mercury: '☿', Venus: '♀', Mars: '♂', Jupiter: '♃', Saturn: '♄', Uranus: '♅', Neptune: '♆', Pluto: '♇' };
            v.sky3 = [['Sun', me.i], ['Moon', sg(sky.Moon)], ...(b.known ? [['Rising', sg(up)]] : [])].map(([role, i]) => ({
                role,
                name: T.signs[i],
                g: gl(i),
                dot: { background: EC[i % 4] },
                tile: { '--el': EC[i % 4] },
            }));
            v.noTime = !b.known;
            // the planets keep their place but step apart when they crowd, as in the app
            const list = Object.entries(sky),
                shown = list.map((x) => x[1]),
                ord = shown.map((_, i) => i).sort((p, q) => shown[p] - shown[q]);
            for (let k = 0; k < 14; k++)
                ord.forEach((p, i) => {
                    const q = ord[(i + 1) % 10],
                        d = SKY.n(shown[q] - shown[p]);
                    if (d < 9 && p !== q) {
                        shown[p] -= (9 - d) / 2;
                        shown[q] += (9 - d) / 2;
                    }
                });
            v.planets = list.map(([name, x], i) => {
                const [cx, cy] = at(shown[i], 97),
                    [a1, b1] = at(x, 119),
                    [a2, b2] = at(x, 124),
                    z = sg(x),
                    back = name !== 'Sun' && name !== 'Moon' && ((later[name] - x + 540) % 360) - 180 < 0;
                return {
                    name,
                    glyph: G[name] + '\uFE0E',
                    cx,
                    cy: cy + 6,
                    tick: 'M' + a1 + ' ' + b1 + 'L' + a2 + ' ' + b2,
                    ink: back ? 'rgba(218,247,220,.6)' : '#fff',
                    back,
                    sg: gl(z),
                    dot: { background: EC[z % 4] },
                    place: num(Math.floor(x % 30)) + '° ' + T.signs[z],
                };
            });
            v.ticks = Array.from({ length: 12 }, (_, i) => {
                const [x, y] = at(i * 30 + 15, 136),
                    [a1, b1] = at(i * 30, 148),
                    [a2, b2] = at(i * 30 + 30, 148),
                    [c1, d1] = at(i * 30 + 30, 124),
                    [c2, d2] = at(i * 30, 124);
                return { x, y: y + 5, g: gl(i), fill: EC[i % 4], d: 'M' + a1 + ' ' + b1 + 'A148 148 0 0 0 ' + a2 + ' ' + b2 + 'L' + c1 + ' ' + d1 + 'A124 124 0 0 1 ' + c2 + ' ' + d2 + 'Z' };
            });
            const T0 = (b.jd - 2451545) / 36525,
                th = SKY.n(280.46061837 + 360.98564736629 * (b.jd - 2451545) + b.p[2]) * SKY.r,
                mc = SKY.n(Math.atan2(Math.sin(th), Math.cos(th) * Math.cos((23.4393 - 0.013 * T0) * SKY.r)) / SKY.r);
            v.axes = b.known
                ? [up, up + 180, mc, mc + 180].map((x) => {
                      const p = at(x, 68),
                          q = at(x, 124);
                      return { d: 'M' + p + 'L' + q };
                  })
                : [];
            const kind = (p, q, orb) => {
                const d = Math.abs(p - q) % 360,
                    x = Math.min(d, 360 - d);
                for (const [a, o, t] of [
                    [0, 8, 'meets'],
                    [60, 5, 'sextiles'],
                    [90, 7, 'squares'],
                    [120, 7, 'trines'],
                    [180, 8, 'opposes'],
                ])
                    if (Math.abs(x - a) <= (orb ?? o)) return { t, off: Math.abs(x - a), tone: a === 0 ? 1 : a === 60 || a === 120 ? 0 : 2 };
            };
            for (let i = 0; i < 10; i++)
                for (let j = i + 1; j < 10; j++) {
                    const k = kind(list[i][1], list[j][1]);
                    if (k && k.tone !== 1) {
                        const p = at(list[i][1], 68),
                            q = at(list[j][1], 68);
                        v.aspects.push({ d: 'M' + p + 'L' + q, c: k.tone ? '#e5483b' : '#9ee493' });
                    }
                }
            const cnt = [0, 0, 0, 0];
            list.forEach(([, x]) => cnt[sg(x) % 4]++);
            let sum = 0;
            v.donut = { background: 'conic-gradient(' + cnt.map((c, i) => EC[i] + ' ' + sum * 36 + 'deg ' + (sum += c) * 36 + 'deg').join(',') + ')' };
            v.els = cnt.map((c, i) => ({ name: E4[i][0].toUpperCase() + E4[i].slice(1), n: num(c), style: { '--v': (c / Math.max(...cnt)) * 100 + '%', '--c': EC[i] } }));
            const born = new Date(+s.me.y, +s.me.m - 1, +s.me.d),
                N = new Date(),
                years = N.getFullYear() - born.getFullYear() - (N < new Date(N.getFullYear(), born.getMonth(), born.getDate()) ? 1 : 0),
                M = full(this.matrix(s.me));
            v.pts = seats(M, years, s.point, (k) => this.put({ point: k }));
            v.ageNow = num(years);
            v.hasPoint = !!s.point;
            if (s.point) v.point = about(M, s.point);
            v.closePoint = () => this.put({ point: '' });
            v.keyRows = ['b2', 'e', 'd'].map((k, i) => ({ ...about(M, k), where: T.n3[i], go: () => this.put({ point: k }) }));
            const utc = (d) => d.getTime() / 86400000 + 2440587.5,
                sk = SKY.all(utc(N)),
                t = this.tone(utc(N), sky.Moon),
                ms = sg(sk.Moon);
            v.now = {
                title: T.tones[t][0],
                text: T.tones[t][1],
                moon: 'Moon in ' + T.signs[ms],
                sky: T.moonMood[ms],
                date: N.getDate() + ' ' + N.toLocaleString('en', { month: 'long' }),
                do: T.do[t],
                av: T.av[t],
            };
            const hits = [];
            for (const [p, x] of Object.entries(sk))
                if (p !== 'Moon')
                    for (const [q, y] of list) {
                        const k = kind(x, y, 2);
                        if (k) hits.push({ title: p + ' ' + k.t + ' your ' + q, text: T.trans[k.tone], off: k.off, tone: k.tone, cls: 'ap-bar is-' + k.tone });
                    }
            v.transits = hits.sort((p, q) => p.off - q.off).slice(0, 3);
            v.active = v.transits.length + ' PLANETS ACTIVE TODAY';
            v.focus = [
                ['Love', 'Venus'],
                ['Money', 'Jupiter'],
                ['Work', 'Mars'],
                ['Energy', 'Sun'],
                ['Talking', 'Mercury'],
            ].map(([name, p]) => {
                const n = [5, 3, 2][this.tone(utc(N), sky[p])];
                return { name, dots: [1, 2, 3, 4, 5].map((i) => ({ cls: i <= n ? 'is-on' : '' })) };
            });
            // Lucky.swift
            const ds = (n) => [...String(n)].reduce((p, c) => p + +c, 0),
                r9 = (n) => {
                    while (n > 9) n = ds(n);
                    return Math.max(1, n);
                },
                PN = { Sun: 1, Moon: 2, Jupiter: 3, Mercury: 5, Venus: 6, Saturn: 8, Mars: 9 },
                PC = {
                    Sun: ['Gold', '#e0a526'],
                    Moon: ['Silver', '#bfc6d1'],
                    Mars: ['Red', '#d2423a'],
                    Mercury: ['Green', '#4c9a5b'],
                    Jupiter: ['Purple', '#7d5ba6'],
                    Venus: ['Pink', '#e58fb0'],
                    Saturn: ['Navy', '#2e3a59'],
                },
                EK = [
                    ['Orange', '#ec7d5b'],
                    ['Brown', '#a77b45'],
                    ['Sky blue', '#8eb8e8'],
                    ['Sea blue', '#3f8fbf'],
                ],
                sw = ([name, c], from) => ({ name, from, dot: { background: c }, style: { background: c + '1f' } });
            const DR = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'][N.getDay()],
                pd = r9(r9(r9(ds(+s.me.m) + ds(+s.me.d) + ds(N.getFullYear())) + ds(N.getMonth() + 1)) + ds(N.getDate())),
                rn = PN[DR];
            v.lucky = {
                n: [{ v: num(pd), from: 'Personal day' }, ...(rn !== pd ? [{ v: num(rn), from: 'Day ruler · ' + DR }] : []), { v: num(rn * 10 + pd), from: 'Combined' }],
                c: [sw(PC[DR], N.toLocaleString('en', { weekday: 'long' }) + ' · ' + DR), sw(EK[ms % 4], 'Moon in ' + T.signs[ms])],
            };
            const SR = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'][me.i],
                lp = r9(ds(s.me.y) + ds(s.me.m) + ds(s.me.d)),
                bd = r9(+s.me.d),
                ln = [{ v: num(lp), from: 'Life path', k: lp }];
            if (bd !== lp) ln.push({ v: num(bd), from: 'Birthday', k: bd });
            if (!ln.some((x) => x.k === PN[SR])) ln.push({ v: num(PN[SR]), from: me.sign + ' · ' + SR, k: 0 });
            v.life = { n: ln, c: [sw(PC[SR], me.sign + ' · ' + SR), sw(EK[me.i % 4], ['Fire', 'Earth', 'Air', 'Water'][me.i % 4])] };
            const Y = N.getFullYear(),
                O = N.getMonth(),
                len = new Date(Y, O + 1, 0).getDate(),
                pick = s.day || N.getDate(),
                noon = (i) => utc(new Date(Y, O, i, 12)),
                off = (i) => {
                    const x = Math.abs(SKY.moon(noon(i)) - sky.Moon) % 360;
                    return Math.abs(Math.min(x, 360 - x) - 120);
                };
            let best = 1;
            for (let i = 2; i <= len; i++) if (off(i) < off(best)) best = i;
            v.monthName = new Date(Y, O, 1).toLocaleString('en', { month: 'long', year: 'numeric' });
            v.monthUp = v.monthName.toUpperCase();
            v.monthTitle = b.known ? T.signs[sg(up)] + ' rising' : me.sign + ' Sun';
            v.bestLine = 'Best day · ' + best + ' ' + N.toLocaleString('en', { month: 'short' });
            v.pads = Array.from({ length: new Date(Y, O, 1).getDay() }, (_, i) => ({ i }));
            v.days = Array.from({ length: len }, (_, i) => {
                const k = i + 1 === best ? 'best' : this.tone(noon(i + 1), sky.Moon);
                return {
                    n: num(i + 1),
                    star: k === 'best',
                    cls: 'ap-day is-' + k + (i + 1 === pick ? ' is-on' : '') + (i + 1 === N.getDate() ? ' is-now' : ''),
                    label: String(i + 1),
                    go: () => this.put({ day: i + 1 }),
                };
            });
            const dk = this.tone(noon(pick), sky.Moon);
            v.dayInfo = { title: new Date(Y, O, pick).toLocaleString('en', { weekday: 'long', day: 'numeric', month: 'long' }), text: dk === 1 ? T.quiet : T.tones[dk][1] };
        }
        if (s.mstep === 3 && me && them) {
            const P = full(Object.fromEntries(Object.entries(this.matrix(s.me)).map(([k, x]) => [k, this.reduce(x + this.matrix(s.th)[k])]))),
                w = [...new Set(['b2', 'e', 'd1', 'd2', 'd'].map((k) => P[k]).filter((x) => [13, 15, 16, 18].includes(x)))],
                word = (n) => (n >= 85 ? 0 : n >= 70 ? 1 : n >= 55 ? 2 : 3);
            v.pts2 = seats(P, null, s.point2 ?? 'e', (k) => this.put({ point2: k }));
            v.pt2 = about(P, s.point2 ?? 'e');
            v.lines = [
                { label: 'At a glance', text: T.glance[m.score >= 65 ? 0 : m.score >= 50 ? 1 : 2] },
                { label: 'Core energy', text: P.e + ' · ' + T.arcana[P.e - 1] + '. ' + T.meaning[P.e - 1] + (my ? '။' : '.') },
                w.length
                    ? { label: 'Watch out', text: w.map((x) => x + ' (' + T.meaning[x - 1] + ')').join(my ? '၊ ' : '; ') + (my ? '။ ' : '. ') + T.watch }
                    : { label: 'No warnings', text: T.clear },
                { label: 'Signs', text: me.sign + (my ? ' နဲ့ ' : ' and ') + them.sign + ' (' + m.zod + '%)' + (my ? '။' : '.') },
                { label: 'Birth day', text: me.day + (my ? ' နဲ့ ' : ' and ') + them.day + (my ? '။ ' : '. ') + m.text },
            ];
            Object.assign(m, {
                zodWord: T.words.zod[word(m.zod)],
                mahaWord: T.words.maha[word(m.maha)],
                zodStyle: { '--v': m.zod + '%' },
                mahaStyle: { '--v': m.maha + '%' },
                relCls: 'ap-rel' + (m.maha === 35 ? ' is-warn' : ''),
                advT: T.adv[m.maha === 80 ? 0 : m.maha === 90 ? 1 : m.maha === 35 ? 2 : 3][0],
                adv: T.adv[m.maha === 80 ? 0 : m.maha === 90 ? 1 : m.maha === 35 ? 2 : 3][1],
            });
            for (const a of m.areas) if (a.name === 'Fun') a.name = 'Fun together';
            m.areas.sort((p, q) => q.v - p.v);
        }
        return v;
    }
}
