import { Component, Fragment } from 'react';
import { asset } from '../../version';

const MID = 280,
    TALL = 58,
    WIDE = 34,
    FY = 345,
    SPLIT = 62,
    WIDER = 3,
    STEP = 0.5974,
    PIVOT = 205,
    HALF = 3.479,
    REACH = 23,
    DECK = Array.from({ length: 78 }, () => ({}));

/**
 * The Tarot Desk as a screen of the demo app: pick a topic, draw three cards, turn them and read them. It looks and moves like the
 * site's own desk (TarotDesk.jsx) but reads prepared cards from the demo's text: no AI, no daily limit, nothing sent.
 */
export default class DemoDesk extends Component {
    state = { stage: 'choose', topic: 0, drawn: [null, null, null], turned: [], shuffling: false, q: '', at: -1 };
    componentDidMount() {
        this.calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        this.turn = 0;
        this.up = null;
        this.gap = null;
        this.run = 0;
        this.seat = DECK.map((c, i) => i);
        const ready = () => {
            if (!this.fan || !this.box) {
                this.wait = setTimeout(ready, 60);
                return;
            }
            this.gone = new Set(this.state.drawn.filter((i) => i !== null));
            this.share();
            if (this.state.stage === 'choose') this.deck(0);
            else this.lay();
            if (!this.calm)
                this.bob = this.box
                    .querySelector('.hand-lumi')
                    .animate([{ transform: 'none' }, { transform: 'translateY(-6px) rotate(2deg)' }, { transform: 'none' }], { duration: 3400, iterations: Infinity, easing: 'ease-in-out' });
        };
        ready();
    }
    componentWillUnmount() {
        this.run += 1;
        clearTimeout(this.wait);
        clearTimeout(this.later);
        if (this.bob) this.bob.cancel();
    }
    // The card a drawn place shows: the first one of the pool that no earlier place has.
    faces() {
        const used = [],
            POOL = this.props.t.desk.cards;
        return this.state.drawn.map((i) => {
            if (i === null) return POOL[0];
            let k = i % POOL.length;
            while (used.includes(k)) k = (k + 1) % POOL.length;
            used.push(k);
            return POOL[k];
        });
    }
    read = () => {
        this.run += 1;
        if (this.bob) this.bob.cancel();
        this.setState({ at: 0 });
        this.props.onRead();
        this.wait = setTimeout(() => this.box2 && !this.calm && this.tell(0), 80);
    };
    anew = () => {
        this.turning = false;
        this.busy = false;
        this.setState({ stage: 'choose', drawn: [null, null, null], turned: [], shuffling: false, at: -1, q: '' });
        this.turn = 0;
        this.up = null;
        this.gap = null;
        setTimeout(() => this.componentDidMount(), 60);
    };
    go(at) {
        if (at < 0 || at > 3 || at === this.state.at) return;
        this.setState({ at });
        if (!this.calm) requestAnimationFrame(() => requestAnimationFrame(() => this.tell(at)));
    }
    // The words come in one after another, as if Lumi is telling them; the answer arrives with a burst of stars.
    tell(at) {
        const b = this.box2;
        if (!b) return;
        const says = b.querySelector('.tale-says');
        says.animate([{ transform: 'scale(.94)', opacity: 0.4 }, { transform: 'scale(1.015)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
        says.querySelectorAll('.phrase').forEach((p, i) => p.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, delay: 160 + i * (at === 3 ? 90 : 70), fill: 'backwards' }));
        b.querySelector('.tale-lumi img').animate(
            [{ transform: 'none' }, { transform: 'scale(1.12,.86)' }, { transform: 'translateY(-16px) scale(.95,1.08)' }, { transform: 'scale(1.05,.95)' }, { transform: 'none' }],
            { duration: 620, easing: 'ease-out' },
        );
        if (at === 3)
            b.querySelectorAll('.tale-star').forEach((s, i, all) => {
                const d = (Math.PI * 2 * i) / all.length,
                    r = b.offsetWidth < 600 ? 130 : 230;
                s.animate(
                    [
                        { opacity: 0, transform: 'scale(.2)' },
                        { opacity: 1, offset: 0.25 },
                        { opacity: 0, transform: 'translate(' + Math.cos(d) * r * (1 + (i % 3) * 0.15) + 'px,' + Math.sin(d) * r + 'px) scale(1.3) rotate(160deg)' },
                    ],
                    { duration: 1200 + (i % 4) * 120, delay: 250, easing: 'cubic-bezier(.15,.7,.4,1)' },
                );
            });
    }
    cards() {
        return [...this.fan.querySelectorAll('.hand-card')];
    }
    // A card's own angle in the fan. Beside a card on its way home, the others lean away to make room.
    angle(i) {
        const d = this.gap === null ? 0 : this.seat[i] - this.seat[this.gap];
        return -((this.seat[i] - 38.5) * STEP + this.turn + (d ? Math.sign(d) * STEP * WIDER * Math.min(1, Math.max(0, 1 - (Math.abs(d) - 1) / 9)) : 0));
    }
    // 78 cards in one hand: each hangs from the same point high above the table.
    lay() {
        this.cards().forEach((c, i) => {
            const a = this.angle(i),
                r = (a * Math.PI) / 180,
                on = i === this.up,
                l = on ? 13 : 0;
            c.style.display = this.gone.has(i) ? 'none' : '';
            c.classList.toggle('is-up', on);
            c.style.transform = this.at2(-(MID + l) * Math.sin(r), (MID + l) * Math.cos(r) - MID, a, 1);
        });
    }
    // The transform that puts a card's middle `x`, `y` from the middle of the fan, turned `a` degrees.
    at2(x, y, a, s) {
        const r = (a * Math.PI) / 180,
            m = MID * s;
        return 'translate(' + (x + m * Math.sin(r)).toFixed(1) + 'px,' + (y + MID - m * Math.cos(r)).toFixed(1) + 'px) rotate(' + a.toFixed(2) + 'deg) scale(' + s.toFixed(3) + ')';
    }
    // One card of the squared deck, `x`, `y` out of it and tilted.
    square(c, i, x, y, tilt) {
        c.style.display = this.gone.has(i) ? 'none' : '';
        c.classList.remove('is-up');
        c.style.transform = this.at2(x + (i - 38.5) * 0.12, y - (i - 38.5) * 0.1, tilt, 1);
    }
    // Every card starts at its own moment.
    pace(ms, delay, ease) {
        this.cards().forEach((c, i) => {
            c.style.transition = ms ? 'transform ' + ms + 'ms ' + (ease || 'cubic-bezier(.35,.9,.4,1)') + ' ' + delay(i).toFixed(0) + 'ms' : 'none';
        });
    }
    deck(ms) {
        this.pace(ms, (i) => Math.abs(i - 38.5) * 3);
        this.cards().forEach((c, i) => this.square(c, i, 0, 0, 0));
    }
    rest(ms, run) {
        return new Promise((ok) =>
            setTimeout(() => {
                if (run === this.run && this.fan) ok();
            }, ms),
        );
    }
    // The deck opens from the left, one card after another.
    async open(run) {
        setTimeout(() => {
            if (run === this.run && this.fan) this.fan.classList.add('is-deck');
        }, 60);
        this.pace(620, (i) => i * 7, 'cubic-bezier(.3,1.15,.5,1)');
        this.lay();
        await this.rest(1200, run);
        this.fan.classList.remove('is-deck');
        this.cards().forEach((c) => {
            c.style.transition = '';
        });
    }
    // Gather, riffle the two halves into each other twice, cut, and open the fan again.
    async mix() {
        const run = ++this.run,
            all = this.cards(),
            half = (i) => (i < 39 ? -1 : 1);
        this.up = null;
        this.held = null;
        this.turn = 0;
        if (this.calm) {
            this.lay();
            return;
        }
        this.setState({ shuffling: true });
        this.juggle();
        this.fan.classList.add('is-deck');
        this.deck(420);
        await this.rest(600, run);
        for (let n = 0; n < 2; n++) {
            this.pace(260, () => 0);
            all.forEach((c, i) => this.square(c, i, half(i) * SPLIT, 0, half(i) * 9));
            await this.rest(300, run);
            // One from the left, one from the right.
            this.pace(200, (i) => (i % 39) * 13 + (i < 39 ? 0 : 6), 'cubic-bezier(.4,0,.5,1)');
            all.forEach((c, i) => this.square(c, i, 0, 0, 0));
            await this.rest(760, run);
        }
        this.pace(240, () => 0);
        all.forEach((c, i) => (i > 38 ? this.square(c, i, SPLIT, -26, 7) : this.square(c, i, 0, 0, 0)));
        await this.rest(280, run);
        this.pace(240, () => 0);
        all.forEach((c, i) => this.square(c, i, 0, 0, 0));
        await this.rest(290, run);
        await this.open(run);
        this.setState({ shuffling: false });
    }
    juggle() {
        this.box.querySelectorAll('.hand-jug').forEach((c, i) =>
            c.animate(
                [
                    { opacity: 1, transform: 'translate(-246%,52%) rotate(-24deg)' },
                    { opacity: 1, transform: 'translate(0,20%)' },
                    { opacity: 1, transform: 'translate(246%,52%) rotate(24deg)' },
                ],
                { duration: 960, delay: i * 160, iterations: 3 },
            ),
        );
    }
    slow(ms) {
        this.fan.classList.add('is-slow');
        clearTimeout(this.later);
        this.later = setTimeout(() => this.fan && this.fan.classList.remove('is-slow'), ms);
    }
    at(e) {
        const b = this.fan.getBoundingClientRect(),
            k = b.width / this.fan.offsetWidth,
            x = (e.clientX - b.left) / k - this.fan.offsetWidth / 2,
            y = PIVOT + (e.clientY - b.top) / k;
        const at = ((Math.atan2(x, y) * 180) / Math.PI - this.turn + HALF) / STEP + 38.5,
            left = this.seat.map((c, i) => i).filter((i) => !this.gone.has(i));
        for (const j of [...left].reverse()) if (this.seat[j] <= at) return j;
        if (left.length) return left[0];
        return null;
    }
    can() {
        return this.state.stage === 'draw' && !this.state.shuffling && !this.busy && this.state.drawn.includes(null);
    }
    down = (e) => {
        if (!this.can()) return;
        this.held = { x: e.clientX, turn: this.turn, moved: false };
        this.up = this.at(e);
        this.lay();
        if (e.currentTarget.setPointerCapture)
            try {
                e.currentTarget.setPointerCapture(e.pointerId);
            } catch {
                /* the pointer has gone already */
            }
    };
    move = (e) => {
        if (!this.can()) return;
        const h = this.held;
        if (h || e.pointerType === 'mouse') this.up = this.at(e);
        this.lay();
    };
    lift = () => {
        const h = this.held;
        this.held = null;
        if (!h || h.moved) return;
        if (this.up !== null) this.draw(this.up);
    };
    leave = () => {
        if (!this.held && this.up !== null) {
            this.up = null;
            this.lay();
        }
    };
    draw(i) {
        if (!this.can() || this.gone.has(i)) return;
        const card = this.fan.querySelectorAll('.hand-card')[i],
            from = card.getBoundingClientRect(),
            slot = this.state.drawn.indexOf(null);
        const spin = this.angle(i);
        this.gone.add(i);
        this.share();
        this.up = null;
        this.slow(500);
        this.lay();
        const drawn = this.state.drawn.map((c, k) => (k === slot ? i : c));
        this.setState({ drawn });
        if (!this.calm)
            requestAnimationFrame(() =>
                requestAnimationFrame(() => {
                    const el = this.box.querySelectorAll('.hand-place')[slot],
                        laid = el && el.querySelector('.hand-laid');
                    if (!laid) return;
                    const b = this.box.getBoundingClientRect(),
                        k = b.width / this.box.offsetWidth,
                        to = el.getBoundingClientRect();
                    const dx = (from.left + from.width / 2 - to.left - to.width / 2) / k,
                        dy = (from.top + from.height / 2 - to.top - to.height / 2) / k;
                    laid.animate(
                        [
                            { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + spin + 'deg) scale(.63)' },
                            { transform: 'translate(' + dx * 0.25 + 'px,' + (dy * 0.25 - 40) + 'px) rotate(' + spin * 0.3 + 'deg) scale(1.2)', offset: 0.6 },
                            { transform: 'none' },
                        ],
                        { duration: 700, easing: 'cubic-bezier(.3,.8,.4,1)' },
                    );
                    const cx = (to.left - b.left + to.width / 2) / k,
                        cy = (to.top - b.top + to.height / 2) / k;
                    for (let n = 0; n < 9; n++) this.star(cx, cy, (Math.PI * 2 * n) / 9, 560);
                    this.hop();
                }),
            );
    }
    star(x, y, a, delay) {
        const s = this.seed.cloneNode(true);
        s.style.display = 'block';
        s.style.left = x + 'px';
        s.style.top = y + 'px';
        s.firstElementChild.setAttribute('fill', ['#ffd45e', '#9ee493', '#b9acf5', '#ff9470'][Math.floor(Math.random() * 4)]);
        this.box.appendChild(s);
        s.animate(
            [
                { opacity: 0, transform: 'scale(.2)' },
                { opacity: 1, offset: 0.2 },
                { opacity: 0, transform: 'translate(' + Math.cos(a) * 120 + 'px,' + Math.sin(a) * 150 + 'px) scale(1.2) rotate(140deg)' },
            ],
            { duration: 900, delay, fill: 'backwards', easing: 'ease-out' },
        ).onfinish = () => s.remove();
    }
    hop() {
        this.box
            .querySelector('.hand-lumi img')
            .animate([{ transform: 'none' }, { transform: 'scale(1.1,.88)' }, { transform: 'translateY(-14px)' }, { transform: 'none' }], { duration: 520, easing: 'ease-out' });
    }
    random = () => {
        const left = [...Array(78).keys()].filter((i) => !this.gone.has(i) && Math.abs((this.seat[i] - 38.5) * STEP + this.turn) < REACH);
        this.draw(left[Math.floor(Math.random() * left.length)]);
    };
    shuffle = () => {
        if (this.can()) this.mix();
    };
    // The cards left in the fan always share it evenly, so nothing shows where a drawn or returned card was.
    share() {
        const step = 77 / (77 - this.gone.size);
        let next = 0;
        this.seat = DECK.map((c, i) => (this.gone.has(i) ? next : next++) * step);
    }
    start = () => {
        this.setState({ stage: 'draw' });
        if (this.calm) {
            this.pace(0);
            this.lay();
        } else {
            this.busy = true;
            this.open(++this.run).then(() => {
                this.busy = false;
            });
        }
    };
    // A card goes home: it flies up under its own place, the others make room, it slides in and they close up.
    back(slot) {
        const i = this.state.drawn[slot];
        if (i === null || this.turning || this.state.turned.length || this.state.shuffling || this.busy) return;
        const el = this.box.querySelectorAll('.hand-place')[slot],
            b = this.box.getBoundingClientRect(),
            k = b.width / this.box.offsetWidth,
            q = el.getBoundingClientRect();
        const x = (q.left + q.width / 2 - b.left) / k - this.box.offsetWidth / 2,
            y = (q.top + q.height / 2 - b.top) / k - FY,
            big = q.width / k / WIDE;
        this.setState({ drawn: this.state.drawn.map((c, n) => (n === slot ? null : c)) });
        this.gone.delete(i);
        this.share();
        this.up = null;
        const own = (this.seat[i] - 38.5) * STEP + this.turn;
        if (Math.abs(own) > REACH) this.turn -= own - Math.sign(own) * REACH;
        if (this.calm) {
            this.lay();
            return;
        }
        this.busy = true;
        this.gap = i;
        this.pace(420, () => 0, 'ease-out');
        this.lay();
        const c = this.cards()[i],
            a = this.angle(i),
            r = (a * Math.PI) / 180,
            far = MID + TALL * 0.8,
            hx = -far * Math.sin(r),
            hy = far * Math.cos(r) - MID,
            ex = -MID * Math.sin(r),
            ey = MID * Math.cos(r) - MID,
            soft = (t) => t * t * (3 - 2 * t),
            path = [];
        for (let n = 0; n <= 20; n++) {
            const t = soft(n / 20);
            path.push({ offset: (0.6 * n) / 20, transform: this.at2(x + (hx - x) * t, y + (hy - y) * t - Math.sin(Math.PI * t) * 24, a * t, big + (1 - big) * t) });
        }
        for (let n = 1; n <= 8; n++) {
            const t = soft(n / 8);
            path.push({ offset: 0.6 + (0.4 * n) / 8, transform: this.at2(hx + (ex - hx) * t, hy + (ey - hy) * t, a, 1) });
        }
        c.classList.add('is-home');
        c.animate(path, { duration: 950 }).onfinish = () => {
            if (!this.fan) return;
            c.classList.remove('is-home');
            this.gap = null;
            this.pace(260, () => 0, 'ease-out');
            this.lay();
            setTimeout(() => {
                this.busy = false;
                if (this.fan)
                    this.cards().forEach((o) => {
                        o.style.transition = '';
                    });
            }, 270);
        };
        this.hop();
    }
    flip(slot) {
        this.back(slot);
    }
    all = () => {
        this.turning = true;
        [0, 1, 2]
            .filter((i) => !this.state.turned.includes(i))
            .forEach((i, n) => setTimeout(() => this.setState((s) => ({ turned: s.turned.includes(i) ? s.turned : [...s.turned, i] })), this.calm ? 0 : n * 260));
    };
    render() {
        const { words: w, answers: SUM } = this.props.t.desk;
        const { stage, topic, drawn, turned, shuffling, q, at } = this.state,
            face = this.faces(),
            end = at === 3,
            on = face[Math.min(Math.max(at, 0), 2)],
            words = (t) => t.split(' ').map((w) => ({ w })),
            mood = face.reduce((s, f) => s + f.mood, 0),
            sum = SUM[mood > 1 ? 0 : mood >= 0 ? 1 : 2],
            n = drawn.indexOf(null),
            choosing = stage === 'choose',
            full = n === -1,
            done = turned.length === 3;
        const says = choosing ? [w.ask, w.askSub] : shuffling ? [w.mix, ''] : !full ? [w.pick.replace('{p}', w.low[n]), w.sub] : done ? [w.ready, w.readySub] : [w.turn, w.turnSub];
        const tcards = face.map((x, i) => {
            const s = i - 1,
                me = i === at;
            return {
                art: x.img,
                label: w.places[i] + ': ' + x.name,
                turn: x.rev ? 'is-reversed' : '',
                cls: 'tale-card' + (me ? ' is-on' : end ? '' : ' is-quiet'),
                pick: () => {
                    if (this.x !== 'swiped') this.go(i);
                },
                style: {
                    zIndex: me ? 3 : end ? i + 1 : 1,
                    transform: end
                        ? 'translate(calc(' + s + ' * var(--fan)),calc(-50% + ' + Math.abs(s) * 14 + 'px)) rotate(' + s * 12 + 'deg)'
                        : 'translate(calc(' + s + ' * var(--gap)),-50%) rotate(' + (me ? 0 : s * 5) + 'deg) scale(' + (me ? 1.14 : 0.76) + ')',
                },
            };
        });
        const my = this.props.lang === 'my';
        const v = {
            atTable: at < 0,
            telling: at >= 0,
            question: q,
            asked: !!q.trim(),
            setQ: (e) => this.setState({ q: e.target.value }),
            read: this.read,
            anew: this.anew,
            tbox: (e) => {
                if (e) this.box2 = e;
            },
            tcls: 'tale' + (end ? ' is-answer' : ''),
            tcards,
            steps: [...w.places, w.answer].map((name, i) => ({ name, go: () => this.go(i), cls: i === at ? 'is-on' : i < at ? 'is-done' : '' })),
            end,
            card: !end,
            place: w.places[Math.min(Math.max(at, 0), 2)],
            name: on.name,
            rev: on.rev ? w.reversed : '',
            keys: on.keys.map((k) => ({ k })),
            hasKeys: on.keys.length > 0,
            line: words(on.text),
            sumT: words(sum[0]),
            sum: words(sum[1]),
            tlumi: '/lumi/' + ['calm', 'holding', 'calm', 'wave'][Math.max(at, 0)] + '.webp',
            nextLabel: at === 2 ? w.see : w.next,
            skippable: at < 2,
            next: () => this.go(at + 1),
            skip: () => this.go(3),
            again: () => this.go(0),
            tdown: (e) => {
                this.x = e.clientX;
            },
            tup: (e) => {
                const d = typeof this.x === 'number' ? e.clientX - this.x : 0;
                this.x = Math.abs(d) > 40 ? 'swiped' : null;
                if (Math.abs(d) > 40) this.go(at + (d < 0 ? 1 : -1));
            },
            box: (e) => {
                if (e) this.box = e;
            },
            fan: (e) => {
                if (e) this.fan = e;
            },
            seed: (e) => {
                if (e) this.seed = e;
            },
            say: says[0],
            sub: says[1],
            lumi: '/lumi/' + (choosing || done ? 'wave' : full && turned.length ? 'gasp' : full || shuffling ? 'calm' : 'holding') + '.webp',
            choosing,
            playing: !choosing,
            drawing: !choosing && !full,
            turning: full && !done,
            done,
            shuffling,
            topics: w.topics.map((name, i) => ({ name, cls: 'hand-topic' + (i === topic ? ' is-on' : ''), pick: () => this.setState({ topic: i }), a: i === 0, b: i === 1, c: i === 2, d: i === 3 })),
            places: w.places.map((name, i) => {
                const f = face[i],
                    c = [f.img, f.name, f.rev],
                    open = turned.includes(i);
                return {
                    name,
                    label: name + (open ? ': ' + c[1] : ''),
                    cls: 'hand-place' + (!choosing && !shuffling && i === n ? ' is-next' : ''),
                    laid: drawn[i] !== null,
                    laidCls: 'hand-laid' + (open ? ' is-turned' : ''),
                    art: c[0],
                    rev: c[2] ? 'is-reversed' : '',
                    open,
                    card: c[1],
                    turned: open && c[2] === 1,
                    tap: () => this.flip(i),
                };
            }),
            placesCls: 'hand-places' + (turned.length ? ' is-shown' : ''),
            fanCls: 'hand-fan' + (choosing ? ' is-low' : turned.length ? ' is-away' : full ? ' is-rest' : ''),
            cards: DECK,
            start: this.start,
            shuffle: this.shuffle,
            random: this.random,
            all: this.all,
            down: this.down,
            move: this.move,
            lift: this.lift,
            leave: this.leave,
        };
        return (
            <div className={my ? 'dk my' : 'dk'}>
                {v.atTable && (
                    <div className="dk-table">
                        <div className="hand" ref={v.box}>
                            <svg className="hand-star" style={{ display: 'none' }} ref={v.seed} viewBox="-11 -11 22 22" aria-hidden="true">
                                <path d="M0-10c.9 6 4 9.1 10 10c-6 .9-9.1 4-10 10c-.9-6-4-9.1-10-10c6-.9 9.1-4 10-10Z" fill="#ffd45e" stroke="#42273b" strokeWidth="1.4"></path>
                            </svg>
                            <div className="hand-cloth"></div>
                            <div className="desk-lamp desk-lamp-left">
                                <svg className="desk-lamp-glow" style={{ opacity: 1 }} viewBox="-113 -113 226 226" aria-hidden="true">
                                    <defs>
                                        <radialGradient id="lamp-left-glow">
                                            <stop stopColor="#ffb347" stopOpacity="0.5"></stop>
                                            <stop offset="0.5" stopColor="#ffb347" stopOpacity="0.14"></stop>
                                            <stop offset="1" stopColor="#ffb347" stopOpacity="0"></stop>
                                        </radialGradient>
                                    </defs>
                                    <circle r="113" fill="url(#lamp-left-glow)"></circle>
                                    <circle cx="36.16" cy="0" r="1.6" fill="#f2d9a6" fillOpacity="0.429"></circle>
                                    <circle cx="-58.58" cy="53.68" r="1.1" fill="#f2d9a6" fillOpacity="0.218"></circle>
                                    <circle cx="4.59" cy="-52.49" r="1.1" fill="#f2d9a6" fillOpacity="0.349"></circle>
                                    <circle cx="58.44" cy="76.15" r="1.6" fill="#f2d9a6" fillOpacity="0.138"></circle>
                                    <circle cx="-68.18" cy="-12.02" r="1.1" fill="#f2d9a6" fillOpacity="0.268"></circle>
                                    <circle cx="35.81" cy="-22.82" r="1.1" fill="#f2d9a6" fillOpacity="0.398"></circle>
                                    <circle cx="-22.2" cy="82.84" r="1.6" fill="#f2d9a6" fillOpacity="0.188"></circle>
                                    <circle cx="-27.24" cy="-52.33" r="1.1" fill="#f2d9a6" fillOpacity="0.318"></circle>
                                    <circle cx="96.13" cy="34.99" r="1.1" fill="#f2d9a6" fillOpacity="0.107"></circle>
                                    <circle cx="-69.78" cy="28.91" r="1.6" fill="#f2d9a6" fillOpacity="0.237"></circle>
                                    <circle cx="20.61" cy="-44.2" r="1.1" fill="#f2d9a6" fillOpacity="0.368"></circle>
                                    <circle cx="27.69" cy="87.81" r="1.1" fill="#f2d9a6" fillOpacity="0.157"></circle>
                                    <circle cx="-56.56" cy="-32.65" r="1.6" fill="#f2d9a6" fillOpacity="0.287"></circle>
                                    <circle cx="37.63" cy="-8.34" r="1.1" fill="#f2d9a6" fillOpacity="0.417"></circle>
                                    <circle cx="-46.94" cy="67.04" r="1.1" fill="#f2d9a6" fillOpacity="0.207"></circle>
                                    <circle cx="-7.19" cy="-54.61" r="1.6" fill="#f2d9a6" fillOpacity="0.337"></circle>
                                    <circle cx="75.36" cy="63.23" r="1.1" fill="#f2d9a6" fillOpacity="0.126"></circle>
                                    <circle cx="-71.54" cy="3.12" r="1.1" fill="#f2d9a6" fillOpacity="0.256"></circle>
                                    <circle cx="31.71" cy="-31.71" r="1.6" fill="#f2d9a6" fillOpacity="0.387"></circle>
                                    <circle cx="-3.84" cy="88.06" r="1.1" fill="#f2d9a6" fillOpacity="0.176"></circle>
                                    <circle cx="-39.46" cy="-47.02" r="1.1" fill="#f2d9a6" fillOpacity="0.306"></circle>
                                    <circle cx="103.78" cy="13.66" r="1.6" fill="#f2d9a6" fillOpacity="0.096"></circle>
                                    <circle cx="-63.82" cy="44.69" r="1.1" fill="#f2d9a6" fillOpacity="0.226"></circle>
                                    <circle cx="11.07" cy="-49.94" r="1.1" fill="#f2d9a6" fillOpacity="0.356"></circle>
                                    <circle cx="47.22" cy="81.8" r="1.6" fill="#f2d9a6" fillOpacity="0.145"></circle>
                                    <circle cx="-64.55" cy="-20.35" r="1.1" fill="#f2d9a6" fillOpacity="0.276"></circle>
                                </svg>
                                <button type="button" role="switch" aria-checked="true" aria-label="Left wall lamp">
                                    <svg viewBox="0 0 54 92" aria-hidden="true">
                                        <defs>
                                            <linearGradient id="lamp-left-brass">
                                                <stop stopColor="#8a5a10"></stop>
                                                <stop stopColor="#f3cf4f" offset="0.2"></stop>
                                                <stop stopColor="#fff4b8" offset="0.34"></stop>
                                                <stop stopColor="#e5b81e" offset="0.56"></stop>
                                                <stop stopColor="#9a6a12" offset="1"></stop>
                                            </linearGradient>
                                            <linearGradient id="lamp-left-ledge" x2="0" y2="1">
                                                <stop stopColor="#fff2a8"></stop>
                                                <stop stopColor="#e9bf2c" offset="0.4"></stop>
                                                <stop stopColor="#94650f" offset="1"></stop>
                                            </linearGradient>
                                            <linearGradient id="lamp-left-arm" gradientUnits="userSpaceOnUse" x1="12" y1="11" x2="24" y2="43">
                                                <stop stopColor="#ffe98a"></stop>
                                                <stop stopColor="#e5b81e" offset="0.5"></stop>
                                                <stop stopColor="#a8740f" offset="1"></stop>
                                            </linearGradient>
                                            <radialGradient id="lamp-left-glass" gradientUnits="userSpaceOnUse" cx="34.55" cy="50" r="22">
                                                <stop stopColor="#fffbe8"></stop>
                                                <stop stopColor="#ffe3a0" offset="0.28"></stop>
                                                <stop stopColor="#f8a94a" offset="0.66"></stop>
                                                <stop stopColor="#b4602a" offset="1"></stop>
                                            </radialGradient>
                                            <linearGradient id="lamp-left-flame" x2="0" y2="1">
                                                <stop stopColor="#ffb13d"></stop>
                                                <stop stopColor="#fff3b0" offset="0.5"></stop>
                                                <stop stopColor="#ffffff" offset="1"></stop>
                                            </linearGradient>
                                            <linearGradient id="lamp-left-panel" x2="0" y2="1">
                                                <stop stopColor="#5a3350"></stop>
                                                <stop stopColor="#2d1729" offset="1"></stop>
                                            </linearGradient>
                                        </defs>
                                        <g stroke="#4a2c08" strokeOpacity="0.75" strokeWidth="0.6" strokeLinejoin="round">
                                            <path d="M5.9 14.4H10.3V17H13.6V20.2H14.8V57H13.6V60.2H10.3V62.8H5.9V60.2H2.6V57H1.4V20.2H2.6V17H5.9Z" fill="url(#lamp-left-brass)"></path>
                                            <path d="M4.4 21.4H11.8V55.8H4.4Z" fill="url(#lamp-left-panel)"></path>
                                        </g>
                                        <path d="M8.1 24V34.4M8.1 48.8V53.2" stroke="#e5b81e" strokeWidth="0.7" strokeLinecap="round"></path>
                                        <path
                                            d="M8.1 40.2H12.6C17.2 40.2 19.2 36.5 19.2 30V22C19.2 14 22 9.8 27.6 9.8C33 9.8 35.9 11.6 35.9 15H33.2C33.2 13.2 31.4 12.5 27.6 12.5C23.6 12.5 21.9 15.6 21.9 22V30C21.9 38.5 18.6 42.9 12.6 42.9H8.1Z"
                                            fill="url(#lamp-left-arm)"
                                            stroke="#4a2c08"
                                            strokeOpacity="0.75"
                                            strokeWidth="0.6"
                                            strokeLinejoin="round"
                                        ></path>
                                        <path
                                            d="M13.6 41C18.2 40.8 20 36.8 20 30V22C20 14.4 22.6 10.6 27.6 10.6C31.4 10.6 33.8 11.4 34.8 13"
                                            fill="none"
                                            stroke="#fff6c4"
                                            strokeOpacity="0.8"
                                            strokeWidth="0.6"
                                            strokeLinecap="round"
                                        ></path>
                                        <g stroke="#4a2c08" strokeOpacity="0.6" strokeWidth="0.4">
                                            <path d="M8.1 36.9L4.3999999999999995 41.6H8.1Z" fill="#fff6c4"></path>
                                            <path d="M8.1 36.9L11.8 41.6H8.1Z" fill="#f5d547"></path>
                                            <path d="M4.3999999999999995 41.6L8.1 46.300000000000004V41.6Z" fill="#dba81c"></path>
                                            <path d="M11.8 41.6L8.1 46.300000000000004V41.6Z" fill="#93630d"></path>
                                        </g>
                                        <rect x="33.35" y="13.4" width="2.4" height="3.4" rx="1.2" fill="none" stroke="#e5b81e" strokeWidth="0.9"></rect>
                                        <g stroke="#4a2c08" strokeOpacity="0.75" strokeWidth="0.6" strokeLinejoin="round">
                                            <path d="M32.1 16.2H37V18.6H32.1Z" fill="url(#lamp-left-brass)"></path>
                                            <path d="M30.6 18.6H38.5L45.6 25.4H23.5Z" fill="url(#lamp-left-brass)"></path>
                                            <path d="M21.6 25.4H47.5V28.6H21.6Z" fill="url(#lamp-left-ledge)"></path>
                                        </g>
                                        <rect x="24.6" y="28.6" width="19.9" height="35" fill="url(#lamp-left-glass)"></rect>
                                        <path d="M32.3 63.6V54.6H36.8V63.6Z" fill="#fff7ea"></path>
                                        <path d="M32.3 56.2Q33.4 57.6 33.5 55.6H36.8V54.6H32.3Z" fill="#fff" fillOpacity="0.9"></path>
                                        <path d="M34.55 44.4Q38.3 49.4 36.9 52.2Q36 54 34.55 54Q33.1 54 32.2 52.2Q30.8 49.4 34.55 44.4Z" fill="url(#lamp-left-flame)"></path>
                                        <path d="M26 40.4L32 28.6H36.4L26 49.2Z" fill="#fff" fillOpacity="0.28"></path>
                                        <path d="M39.4 63.6L43.8 54.8V60.6L42.3 63.6Z" fill="#fff" fillOpacity="0.2"></path>
                                        <path d="M24.6 37.6H44.5M34.55 28.6V37.6M24.6 58.8H31.6M37.5 58.8H44.5" stroke="#6b430c" strokeWidth="1.5"></path>
                                        <path d="M24.6 37.4H44.5M34.4 28.6V37.4M24.6 58.6H31.6M37.5 58.6H44.5" stroke="#f0c838" strokeWidth="0.8"></path>
                                        <path
                                            d="M34.55 32.2Q35.3 36.9 40 37.6Q35.3 38.3 34.55 43Q33.8 38.3 29.1 37.6Q33.8 36.9 34.55 32.2Z"
                                            fill="#ffe26a"
                                            stroke="#6b430c"
                                            strokeWidth="0.7"
                                            strokeLinejoin="round"
                                        ></path>
                                        <g stroke="#4a2c08" strokeOpacity="0.75" strokeWidth="0.6" strokeLinejoin="round">
                                            <path d="M22.8 28.6H25.6V63.6H22.8Z" fill="url(#lamp-left-brass)"></path>
                                            <path d="M43.5 28.6H46.3V63.6H43.5Z" fill="url(#lamp-left-brass)"></path>
                                            <path d="M21.6 63.6H47.5V66.8H21.6Z" fill="url(#lamp-left-ledge)"></path>
                                            <path d="M25.2 66.8H43.9L39.6 71.4H29.5Z" fill="url(#lamp-left-brass)"></path>
                                            <path d="M32.1 71.4H37V73.6H32.1Z" fill="url(#lamp-left-brass)"></path>
                                        </g>
                                        <path d="M34.55 73.6V76" stroke="#e5b81e" strokeWidth="0.9"></path>
                                        <g stroke="#4a2c08" strokeOpacity="0.6" strokeWidth="0.4">
                                            <path d="M34.55 75.8L31.15 80.8H34.55Z" fill="#fff6c4"></path>
                                            <path d="M34.55 75.8L37.949999999999996 80.8H34.55Z" fill="#f5d547"></path>
                                            <path d="M31.15 80.8L34.55 85.8V80.8Z" fill="#dba81c"></path>
                                            <path d="M37.949999999999996 80.8L34.55 85.8V80.8Z" fill="#93630d"></path>
                                        </g>
                                        <path d="M22.4 26.2H46.6M22.4 64.4H46.6" stroke="#fff8d0" strokeOpacity="0.75" strokeWidth="0.5"></path>
                                    </svg>
                                </button>
                            </div>
                            <div className="desk-lamp desk-lamp-right">
                                <svg className="desk-lamp-glow" style={{ opacity: 1 }} viewBox="-113 -113 226 226" aria-hidden="true">
                                    <defs>
                                        <radialGradient id="lamp-right-glow">
                                            <stop stopColor="#ffb347" stopOpacity="0.5"></stop>
                                            <stop offset="0.5" stopColor="#ffb347" stopOpacity="0.14"></stop>
                                            <stop offset="1" stopColor="#ffb347" stopOpacity="0"></stop>
                                        </radialGradient>
                                    </defs>
                                    <circle r="113" fill="url(#lamp-right-glow)"></circle>
                                    <circle cx="36.16" cy="0" r="1.6" fill="#f2d9a6" fillOpacity="0.429"></circle>
                                    <circle cx="-58.58" cy="53.68" r="1.1" fill="#f2d9a6" fillOpacity="0.218"></circle>
                                    <circle cx="4.59" cy="-52.49" r="1.1" fill="#f2d9a6" fillOpacity="0.349"></circle>
                                    <circle cx="58.44" cy="76.15" r="1.6" fill="#f2d9a6" fillOpacity="0.138"></circle>
                                    <circle cx="-68.18" cy="-12.02" r="1.1" fill="#f2d9a6" fillOpacity="0.268"></circle>
                                    <circle cx="35.81" cy="-22.82" r="1.1" fill="#f2d9a6" fillOpacity="0.398"></circle>
                                    <circle cx="-22.2" cy="82.84" r="1.6" fill="#f2d9a6" fillOpacity="0.188"></circle>
                                    <circle cx="-27.24" cy="-52.33" r="1.1" fill="#f2d9a6" fillOpacity="0.318"></circle>
                                    <circle cx="96.13" cy="34.99" r="1.1" fill="#f2d9a6" fillOpacity="0.107"></circle>
                                    <circle cx="-69.78" cy="28.91" r="1.6" fill="#f2d9a6" fillOpacity="0.237"></circle>
                                    <circle cx="20.61" cy="-44.2" r="1.1" fill="#f2d9a6" fillOpacity="0.368"></circle>
                                    <circle cx="27.69" cy="87.81" r="1.1" fill="#f2d9a6" fillOpacity="0.157"></circle>
                                    <circle cx="-56.56" cy="-32.65" r="1.6" fill="#f2d9a6" fillOpacity="0.287"></circle>
                                    <circle cx="37.63" cy="-8.34" r="1.1" fill="#f2d9a6" fillOpacity="0.417"></circle>
                                    <circle cx="-46.94" cy="67.04" r="1.1" fill="#f2d9a6" fillOpacity="0.207"></circle>
                                    <circle cx="-7.19" cy="-54.61" r="1.6" fill="#f2d9a6" fillOpacity="0.337"></circle>
                                    <circle cx="75.36" cy="63.23" r="1.1" fill="#f2d9a6" fillOpacity="0.126"></circle>
                                    <circle cx="-71.54" cy="3.12" r="1.1" fill="#f2d9a6" fillOpacity="0.256"></circle>
                                    <circle cx="31.71" cy="-31.71" r="1.6" fill="#f2d9a6" fillOpacity="0.387"></circle>
                                    <circle cx="-3.84" cy="88.06" r="1.1" fill="#f2d9a6" fillOpacity="0.176"></circle>
                                    <circle cx="-39.46" cy="-47.02" r="1.1" fill="#f2d9a6" fillOpacity="0.306"></circle>
                                    <circle cx="103.78" cy="13.66" r="1.6" fill="#f2d9a6" fillOpacity="0.096"></circle>
                                    <circle cx="-63.82" cy="44.69" r="1.1" fill="#f2d9a6" fillOpacity="0.226"></circle>
                                    <circle cx="11.07" cy="-49.94" r="1.1" fill="#f2d9a6" fillOpacity="0.356"></circle>
                                    <circle cx="47.22" cy="81.8" r="1.6" fill="#f2d9a6" fillOpacity="0.145"></circle>
                                    <circle cx="-64.55" cy="-20.35" r="1.1" fill="#f2d9a6" fillOpacity="0.276"></circle>
                                </svg>
                                <button type="button" role="switch" aria-checked="true" aria-label="Right wall lamp">
                                    <svg viewBox="0 0 54 92" aria-hidden="true">
                                        <defs>
                                            <linearGradient id="lamp-right-brass">
                                                <stop stopColor="#8a5a10"></stop>
                                                <stop stopColor="#f3cf4f" offset="0.2"></stop>
                                                <stop stopColor="#fff4b8" offset="0.34"></stop>
                                                <stop stopColor="#e5b81e" offset="0.56"></stop>
                                                <stop stopColor="#9a6a12" offset="1"></stop>
                                            </linearGradient>
                                            <linearGradient id="lamp-right-ledge" x2="0" y2="1">
                                                <stop stopColor="#fff2a8"></stop>
                                                <stop stopColor="#e9bf2c" offset="0.4"></stop>
                                                <stop stopColor="#94650f" offset="1"></stop>
                                            </linearGradient>
                                            <linearGradient id="lamp-right-arm" gradientUnits="userSpaceOnUse" x1="12" y1="11" x2="24" y2="43">
                                                <stop stopColor="#ffe98a"></stop>
                                                <stop stopColor="#e5b81e" offset="0.5"></stop>
                                                <stop stopColor="#a8740f" offset="1"></stop>
                                            </linearGradient>
                                            <radialGradient id="lamp-right-glass" gradientUnits="userSpaceOnUse" cx="34.55" cy="50" r="22">
                                                <stop stopColor="#fffbe8"></stop>
                                                <stop stopColor="#ffe3a0" offset="0.28"></stop>
                                                <stop stopColor="#f8a94a" offset="0.66"></stop>
                                                <stop stopColor="#b4602a" offset="1"></stop>
                                            </radialGradient>
                                            <linearGradient id="lamp-right-flame" x2="0" y2="1">
                                                <stop stopColor="#ffb13d"></stop>
                                                <stop stopColor="#fff3b0" offset="0.5"></stop>
                                                <stop stopColor="#ffffff" offset="1"></stop>
                                            </linearGradient>
                                            <linearGradient id="lamp-right-panel" x2="0" y2="1">
                                                <stop stopColor="#5a3350"></stop>
                                                <stop stopColor="#2d1729" offset="1"></stop>
                                            </linearGradient>
                                        </defs>
                                        <g stroke="#4a2c08" strokeOpacity="0.75" strokeWidth="0.6" strokeLinejoin="round">
                                            <path d="M5.9 14.4H10.3V17H13.6V20.2H14.8V57H13.6V60.2H10.3V62.8H5.9V60.2H2.6V57H1.4V20.2H2.6V17H5.9Z" fill="url(#lamp-right-brass)"></path>
                                            <path d="M4.4 21.4H11.8V55.8H4.4Z" fill="url(#lamp-right-panel)"></path>
                                        </g>
                                        <path d="M8.1 24V34.4M8.1 48.8V53.2" stroke="#e5b81e" strokeWidth="0.7" strokeLinecap="round"></path>
                                        <path
                                            d="M8.1 40.2H12.6C17.2 40.2 19.2 36.5 19.2 30V22C19.2 14 22 9.8 27.6 9.8C33 9.8 35.9 11.6 35.9 15H33.2C33.2 13.2 31.4 12.5 27.6 12.5C23.6 12.5 21.9 15.6 21.9 22V30C21.9 38.5 18.6 42.9 12.6 42.9H8.1Z"
                                            fill="url(#lamp-right-arm)"
                                            stroke="#4a2c08"
                                            strokeOpacity="0.75"
                                            strokeWidth="0.6"
                                            strokeLinejoin="round"
                                        ></path>
                                        <path
                                            d="M13.6 41C18.2 40.8 20 36.8 20 30V22C20 14.4 22.6 10.6 27.6 10.6C31.4 10.6 33.8 11.4 34.8 13"
                                            fill="none"
                                            stroke="#fff6c4"
                                            strokeOpacity="0.8"
                                            strokeWidth="0.6"
                                            strokeLinecap="round"
                                        ></path>
                                        <g stroke="#4a2c08" strokeOpacity="0.6" strokeWidth="0.4">
                                            <path d="M8.1 36.9L4.3999999999999995 41.6H8.1Z" fill="#fff6c4"></path>
                                            <path d="M8.1 36.9L11.8 41.6H8.1Z" fill="#f5d547"></path>
                                            <path d="M4.3999999999999995 41.6L8.1 46.300000000000004V41.6Z" fill="#dba81c"></path>
                                            <path d="M11.8 41.6L8.1 46.300000000000004V41.6Z" fill="#93630d"></path>
                                        </g>
                                        <rect x="33.35" y="13.4" width="2.4" height="3.4" rx="1.2" fill="none" stroke="#e5b81e" strokeWidth="0.9"></rect>
                                        <g stroke="#4a2c08" strokeOpacity="0.75" strokeWidth="0.6" strokeLinejoin="round">
                                            <path d="M32.1 16.2H37V18.6H32.1Z" fill="url(#lamp-right-brass)"></path>
                                            <path d="M30.6 18.6H38.5L45.6 25.4H23.5Z" fill="url(#lamp-right-brass)"></path>
                                            <path d="M21.6 25.4H47.5V28.6H21.6Z" fill="url(#lamp-right-ledge)"></path>
                                        </g>
                                        <rect x="24.6" y="28.6" width="19.9" height="35" fill="url(#lamp-right-glass)"></rect>
                                        <path d="M32.3 63.6V54.6H36.8V63.6Z" fill="#fff7ea"></path>
                                        <path d="M32.3 56.2Q33.4 57.6 33.5 55.6H36.8V54.6H32.3Z" fill="#fff" fillOpacity="0.9"></path>
                                        <path d="M34.55 44.4Q38.3 49.4 36.9 52.2Q36 54 34.55 54Q33.1 54 32.2 52.2Q30.8 49.4 34.55 44.4Z" fill="url(#lamp-right-flame)"></path>
                                        <path d="M26 40.4L32 28.6H36.4L26 49.2Z" fill="#fff" fillOpacity="0.28"></path>
                                        <path d="M39.4 63.6L43.8 54.8V60.6L42.3 63.6Z" fill="#fff" fillOpacity="0.2"></path>
                                        <path d="M24.6 37.6H44.5M34.55 28.6V37.6M24.6 58.8H31.6M37.5 58.8H44.5" stroke="#6b430c" strokeWidth="1.5"></path>
                                        <path d="M24.6 37.4H44.5M34.4 28.6V37.4M24.6 58.6H31.6M37.5 58.6H44.5" stroke="#f0c838" strokeWidth="0.8"></path>
                                        <path
                                            d="M34.55 32.2Q35.3 36.9 40 37.6Q35.3 38.3 34.55 43Q33.8 38.3 29.1 37.6Q33.8 36.9 34.55 32.2Z"
                                            fill="#ffe26a"
                                            stroke="#6b430c"
                                            strokeWidth="0.7"
                                            strokeLinejoin="round"
                                        ></path>
                                        <g stroke="#4a2c08" strokeOpacity="0.75" strokeWidth="0.6" strokeLinejoin="round">
                                            <path d="M22.8 28.6H25.6V63.6H22.8Z" fill="url(#lamp-right-brass)"></path>
                                            <path d="M43.5 28.6H46.3V63.6H43.5Z" fill="url(#lamp-right-brass)"></path>
                                            <path d="M21.6 63.6H47.5V66.8H21.6Z" fill="url(#lamp-right-ledge)"></path>
                                            <path d="M25.2 66.8H43.9L39.6 71.4H29.5Z" fill="url(#lamp-right-brass)"></path>
                                            <path d="M32.1 71.4H37V73.6H32.1Z" fill="url(#lamp-right-brass)"></path>
                                        </g>
                                        <path d="M34.55 73.6V76" stroke="#e5b81e" strokeWidth="0.9"></path>
                                        <g stroke="#4a2c08" strokeOpacity="0.6" strokeWidth="0.4">
                                            <path d="M34.55 75.8L31.15 80.8H34.55Z" fill="#fff6c4"></path>
                                            <path d="M34.55 75.8L37.949999999999996 80.8H34.55Z" fill="#f5d547"></path>
                                            <path d="M31.15 80.8L34.55 85.8V80.8Z" fill="#dba81c"></path>
                                            <path d="M37.949999999999996 80.8L34.55 85.8V80.8Z" fill="#93630d"></path>
                                        </g>
                                        <path d="M22.4 26.2H46.6M22.4 64.4H46.6" stroke="#fff8d0" strokeOpacity="0.75" strokeWidth="0.5"></path>
                                    </svg>
                                </button>
                            </div>
                            <div className="hand-lumi">
                                <img src={asset(v.lumi)} alt="" draggable="false" />
                                <span className="hand-jug"></span>
                                <span className="hand-jug"></span>
                                <span className="hand-jug"></span>
                                <span className="hand-jug"></span>
                                <span className="hand-jug"></span>
                                <span className="hand-jug"></span>
                            </div>
                            <div className="hand-says" aria-live="polite">
                                <strong>{v.say}</strong>
                                <span>{v.sub}</span>
                            </div>
                            {v.choosing && (
                                <>
                                    <div className="hand-topics">
                                        {v.topics.map((topic, i) => (
                                            <button key={i} type="button" className={topic.cls} onClick={topic.pick}>
                                                {topic.a && (
                                                    <svg viewBox="-2 -2 68 68" aria-hidden="true">
                                                        <g fill="none" stroke="#42273b" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                                                            <path d="M17 45h30l6 14H11Z" fill="#ff9470" />
                                                            <circle cx="32" cy="27" r="22" fill="#b9acf5" />
                                                            <path d="M16 23q2-8 9-11" stroke="#fff" strokeWidth="2.2" opacity=".85" />
                                                            <circle cx="26" cy="28" r="1.9" fill="#42273b" stroke="none" />
                                                            <circle cx="38" cy="28" r="1.9" fill="#42273b" stroke="none" />
                                                            <path d="M29.4 30.4q2.6 2.8 5.2 0" strokeWidth="1.8" />
                                                            <circle cx="22.4" cy="31.6" r="2.1" fill="#ff8fa6" stroke="none" opacity=".75" />
                                                            <circle cx="41.6" cy="31.6" r="2.1" fill="#ff8fa6" stroke="none" opacity=".75" />
                                                            <path
                                                                d="M0-10c.9 6 4 9.1 10 10c-6 .9-9.1 4-10 10c-.9-6-4-9.1-10-10c6-.9 9.1-4 10-10Z"
                                                                fill="#ffd45e"
                                                                strokeWidth="3.2"
                                                                transform="translate(50 12) scale(.8)"
                                                            />
                                                        </g>
                                                    </svg>
                                                )}
                                                {topic.b && (
                                                    <svg viewBox="-2 -2 68 68" aria-hidden="true">
                                                        <g fill="none" stroke="#42273b" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                                                            <path
                                                                d="M0 9C-10 2-10-8-4-8C-1.5-8 0-6 0-4.5C0-6 1.5-8 4-8C10-8 10 2 0 9Z"
                                                                fill="#ff9470"
                                                                strokeWidth="1.27"
                                                                transform="translate(24 36) scale(2.05)"
                                                            />
                                                            <path
                                                                d="M0 9C-10 2-10-8-4-8C-1.5-8 0-6 0-4.5C0-6 1.5-8 4-8C10-8 10 2 0 9Z"
                                                                fill="#b9acf5"
                                                                strokeWidth="1.79"
                                                                transform="translate(43 24) scale(1.45)"
                                                            />
                                                            <g transform="translate(24 34) scale(0.75)">
                                                                <circle cx="-6" cy="0" r="1.9" fill="#42273b" stroke="none" />
                                                                <circle cx="6" cy="0" r="1.9" fill="#42273b" stroke="none" />
                                                                <path d="M-2.6 2.4q2.6 2.8 5.2 0" fill="none" strokeWidth="1.8" />
                                                                <circle cx="-9.6" cy="3.6" r="2.1" fill="#ff8fa6" stroke="none" opacity=".75" />
                                                                <circle cx="9.6" cy="3.6" r="2.1" fill="#ff8fa6" stroke="none" opacity=".75" />
                                                            </g>
                                                            <path d="M13 28q0-5 4-6" fill="none" strokeWidth="2.2" stroke="#fff" opacity=".85" />
                                                        </g>
                                                    </svg>
                                                )}
                                                {topic.c && (
                                                    <svg viewBox="-2 -2 68 68" aria-hidden="true">
                                                        <g fill="none" stroke="#42273b" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                                                            <path d="M22 19v-5a6 6 0 0 1 6-6h8a6 6 0 0 1 6 6v5" />
                                                            <rect x="6" y="19" width="52" height="39" rx="9" fill="#7cc4ec" />
                                                            <path d="M6 28a9 9 0 0 1 9-9h34a9 9 0 0 1 9 9v4q-26 11-52 0Z" fill="#9ee493" />
                                                            <path d="M12 28q0-4 4-4" stroke="#fff" strokeWidth="2.2" opacity=".85" />
                                                            <rect x="27" y="32" width="10" height="9" rx="3" fill="#ffd45e" />
                                                            <circle cx="24" cy="47" r="1.9" fill="#42273b" stroke="none" />
                                                            <circle cx="40" cy="47" r="1.9" fill="#42273b" stroke="none" />
                                                            <path d="M29.4 48.6q2.6 2.8 5.2 0" strokeWidth="1.8" />
                                                            <circle cx="19.6" cy="50.6" r="2.1" fill="#ff8fa6" stroke="none" />
                                                            <circle cx="44.4" cy="50.6" r="2.1" fill="#ff8fa6" stroke="none" />
                                                        </g>
                                                    </svg>
                                                )}
                                                {topic.d && (
                                                    <svg viewBox="-2 -2 68 68" aria-hidden="true">
                                                        <g fill="none" stroke="#42273b" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                                                            <circle cx="39" cy="39" r="19" fill="#e5b81e" />
                                                            <circle cx="27" cy="27" r="21" fill="#ffd45e" />
                                                            <circle cx="27" cy="27" r="14.5" strokeWidth="1.6" opacity=".55" />
                                                            <path
                                                                d="M0-10c.9 6 4 9.1 10 10c-6 .9-9.1 4-10 10c-.9-6-4-9.1-10-10c6-.9 9.1-4 10-10Z"
                                                                fill="#fff7ea"
                                                                strokeWidth="2.4"
                                                                transform="translate(27 27)"
                                                            />
                                                        </g>
                                                    </svg>
                                                )}
                                                <span>{topic.name}</span>
                                            </button>
                                        ))}
                                    </div>
                                    <div className="hand-ask">
                                        <input type="text" maxLength="120" placeholder={w.question} aria-label={w.question} value={v.question} onChange={v.setQ} />
                                        <button type="button" className="btn btn-spring" onClick={v.start}>
                                            {w.draw}
                                        </button>
                                    </div>
                                </>
                            )}
                            {v.playing && (
                                <div className={v.placesCls}>
                                    {v.places.map((place, i) => (
                                        <button key={i} type="button" className={place.cls} aria-label={place.label} onClick={place.tap}>
                                            <span className="hand-slot">{place.name}</span>
                                            {place.laid && (
                                                <>
                                                    <span className={place.laidCls}>
                                                        <span className="hand-back"></span>
                                                        <span className="hand-face">
                                                            <img className={place.rev} src={asset(place.art)} alt="" draggable="false" />
                                                        </span>
                                                    </span>
                                                    <span className="hand-name">
                                                        <i>{place.name}</i>
                                                        {place.open && (
                                                            <>
                                                                <b>{place.card}</b>
                                                                {place.turned && <small>{w.reversed}</small>}
                                                            </>
                                                        )}
                                                    </span>
                                                </>
                                            )}
                                        </button>
                                    ))}
                                </div>
                            )}
                            <div className="hand-bar">
                                {v.drawing && (
                                    <>
                                        <button type="button" className="btn btn-ghost" disabled={v.shuffling} onClick={v.shuffle}>
                                            {w.shuffle}
                                        </button>
                                        <button type="button" className="btn btn-ghost" disabled={v.shuffling} onClick={v.random}>
                                            {w.mine}
                                        </button>
                                    </>
                                )}
                            </div>
                            <div className={v.fanCls} ref={v.fan} onPointerDown={v.down} onPointerMove={v.move} onPointerUp={v.lift} onPointerLeave={v.leave} aria-hidden="true">
                                {v.cards.map((card, i) => (
                                    <div key={i} className="hand-card"></div>
                                ))}
                            </div>
                            {v.turning && (
                                <div className="hand-bar">
                                    <button type="button" className="btn btn-spring is-big" onClick={v.all}>
                                        {w.turnAll}
                                    </button>
                                </div>
                            )}
                            {v.done && (
                                <div className="hand-bar">
                                    <button type="button" className="btn btn-spring is-big" onClick={v.read}>
                                        {w.read}
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                )}
                {v.telling && (
                    <div className="dk-read">
                        <div className={v.tcls} ref={v.tbox}>
                            <ol className="tale-steps">
                                {v.steps.map((step, i) => (
                                    <li key={i}>
                                        <button type="button" className={step.cls} onClick={step.go}>
                                            {step.name}
                                        </button>
                                    </li>
                                ))}
                            </ol>
                            <div className="tale-body">
                                <div className="tale-stage" onPointerDown={v.tdown} onPointerUp={v.tup}>
                                    <div className="tale-glow"></div>
                                    <div className="tale-rays"></div>
                                    {v.tcards.map((card, i) => (
                                        <button key={i} type="button" className={card.cls} style={card.style} aria-label={card.label} onClick={card.pick}>
                                            <img className={card.turn} src={asset(card.art)} alt="" draggable="false" />
                                        </button>
                                    ))}
                                    <svg className="tale-star" viewBox="-11 -11 22 22" aria-hidden="true">
                                        <path d="M0-10c.9 6 4 9.1 10 10c-6 .9-9.1 4-10 10c-.9-6-4-9.1-10-10c6-.9 9.1-4 10-10Z" fill="#ffd45e" stroke="#42273b" strokeWidth="1.2"></path>
                                    </svg>
                                    <svg className="tale-star" viewBox="-11 -11 22 22" aria-hidden="true">
                                        <path d="M0-10c.9 6 4 9.1 10 10c-6 .9-9.1 4-10 10c-.9-6-4-9.1-10-10c6-.9 9.1-4 10-10Z" fill="#9ee493" stroke="#42273b" strokeWidth="1.2"></path>
                                    </svg>
                                    <svg className="tale-star" viewBox="-11 -11 22 22" aria-hidden="true">
                                        <path d="M0-10c.9 6 4 9.1 10 10c-6 .9-9.1 4-10 10c-.9-6-4-9.1-10-10c6-.9 9.1-4 10-10Z" fill="#ff9470" stroke="#42273b" strokeWidth="1.2"></path>
                                    </svg>
                                    <svg className="tale-star" viewBox="-11 -11 22 22" aria-hidden="true">
                                        <path d="M0-10c.9 6 4 9.1 10 10c-6 .9-9.1 4-10 10c-.9-6-4-9.1-10-10c6-.9 9.1-4 10-10Z" fill="#b9acf5" stroke="#42273b" strokeWidth="1.2"></path>
                                    </svg>
                                    <svg className="tale-star" viewBox="-11 -11 22 22" aria-hidden="true">
                                        <path d="M0-10c.9 6 4 9.1 10 10c-6 .9-9.1 4-10 10c-.9-6-4-9.1-10-10c6-.9 9.1-4 10-10Z" fill="#ffd45e" stroke="#42273b" strokeWidth="1.2"></path>
                                    </svg>
                                    <svg className="tale-star" viewBox="-11 -11 22 22" aria-hidden="true">
                                        <path d="M0-10c.9 6 4 9.1 10 10c-6 .9-9.1 4-10 10c-.9-6-4-9.1-10-10c6-.9 9.1-4 10-10Z" fill="#9ee493" stroke="#42273b" strokeWidth="1.2"></path>
                                    </svg>
                                    <svg className="tale-star" viewBox="-11 -11 22 22" aria-hidden="true">
                                        <path d="M0-10c.9 6 4 9.1 10 10c-6 .9-9.1 4-10 10c-.9-6-4-9.1-10-10c6-.9 9.1-4 10-10Z" fill="#ff9470" stroke="#42273b" strokeWidth="1.2"></path>
                                    </svg>
                                    <svg className="tale-star" viewBox="-11 -11 22 22" aria-hidden="true">
                                        <path d="M0-10c.9 6 4 9.1 10 10c-6 .9-9.1 4-10 10c-.9-6-4-9.1-10-10c6-.9 9.1-4 10-10Z" fill="#b9acf5" stroke="#42273b" strokeWidth="1.2"></path>
                                    </svg>
                                    <svg className="tale-star" viewBox="-11 -11 22 22" aria-hidden="true">
                                        <path d="M0-10c.9 6 4 9.1 10 10c-6 .9-9.1 4-10 10c-.9-6-4-9.1-10-10c6-.9 9.1-4 10-10Z" fill="#ffd45e" stroke="#42273b" strokeWidth="1.2"></path>
                                    </svg>
                                    <svg className="tale-star" viewBox="-11 -11 22 22" aria-hidden="true">
                                        <path d="M0-10c.9 6 4 9.1 10 10c-6 .9-9.1 4-10 10c-.9-6-4-9.1-10-10c6-.9 9.1-4 10-10Z" fill="#9ee493" stroke="#42273b" strokeWidth="1.2"></path>
                                    </svg>
                                    <svg className="tale-star" viewBox="-11 -11 22 22" aria-hidden="true">
                                        <path d="M0-10c.9 6 4 9.1 10 10c-6 .9-9.1 4-10 10c-.9-6-4-9.1-10-10c6-.9 9.1-4 10-10Z" fill="#ff9470" stroke="#42273b" strokeWidth="1.2"></path>
                                    </svg>
                                    <svg className="tale-star" viewBox="-11 -11 22 22" aria-hidden="true">
                                        <path d="M0-10c.9 6 4 9.1 10 10c-6 .9-9.1 4-10 10c-.9-6-4-9.1-10-10c6-.9 9.1-4 10-10Z" fill="#b9acf5" stroke="#42273b" strokeWidth="1.2"></path>
                                    </svg>
                                    <svg className="tale-star" viewBox="-11 -11 22 22" aria-hidden="true">
                                        <path d="M0-10c.9 6 4 9.1 10 10c-6 .9-9.1 4-10 10c-.9-6-4-9.1-10-10c6-.9 9.1-4 10-10Z" fill="#ffd45e" stroke="#42273b" strokeWidth="1.2"></path>
                                    </svg>
                                    <svg className="tale-star" viewBox="-11 -11 22 22" aria-hidden="true">
                                        <path d="M0-10c.9 6 4 9.1 10 10c-6 .9-9.1 4-10 10c-.9-6-4-9.1-10-10c6-.9 9.1-4 10-10Z" fill="#9ee493" stroke="#42273b" strokeWidth="1.2"></path>
                                    </svg>
                                    <svg className="tale-star" viewBox="-11 -11 22 22" aria-hidden="true">
                                        <path d="M0-10c.9 6 4 9.1 10 10c-6 .9-9.1 4-10 10c-.9-6-4-9.1-10-10c6-.9 9.1-4 10-10Z" fill="#ff9470" stroke="#42273b" strokeWidth="1.2"></path>
                                    </svg>
                                    <svg className="tale-star" viewBox="-11 -11 22 22" aria-hidden="true">
                                        <path d="M0-10c.9 6 4 9.1 10 10c-6 .9-9.1 4-10 10c-.9-6-4-9.1-10-10c6-.9 9.1-4 10-10Z" fill="#b9acf5" stroke="#42273b" strokeWidth="1.2"></path>
                                    </svg>
                                </div>
                                <div className="tale-side">
                                    <div className="tale-ask">
                                        {v.asked && (
                                            <p>
                                                <small>{w.asked}</small>
                                                {v.question}
                                            </p>
                                        )}
                                    </div>
                                    <div style={{ position: 'relative' }}>
                                        <div className="tale-lumi">
                                            <img src={asset(v.tlumi)} alt="" draggable="false" />
                                        </div>
                                        <div className="tale-says" aria-live="polite">
                                            {v.card && (
                                                <>
                                                    <span className="tale-place">{v.place}</span>
                                                    <h3>
                                                        {v.name}
                                                        {v.rev && <span className="tale-turn">{v.rev}</span>}
                                                    </h3>
                                                    {v.hasKeys && (
                                                        <ul className="tale-words">
                                                            {v.keys.map((key, i) => (
                                                                <li key={i}>{key.k}</li>
                                                            ))}
                                                        </ul>
                                                    )}
                                                    <p className="tale-line">
                                                        {v.line.map((bit, i) => (
                                                            <Fragment key={i}>
                                                                <span className="phrase">{bit.w}</span>{' '}
                                                            </Fragment>
                                                        ))}
                                                    </p>
                                                    <div className="tale-go">
                                                        <button type="button" className="btn btn-spring" onClick={v.next}>
                                                            {v.nextLabel}
                                                        </button>
                                                        {v.skippable && (
                                                            <button type="button" className="tale-skip" onClick={v.skip}>
                                                                {w.skip}
                                                            </button>
                                                        )}
                                                    </div>
                                                </>
                                            )}
                                            {v.end && (
                                                <>
                                                    <span className="tale-place">{w.answer}</span>
                                                    <h3>
                                                        {v.sumT.map((bit, i) => (
                                                            <Fragment key={i}>
                                                                <span className="phrase">{bit.w}</span>{' '}
                                                            </Fragment>
                                                        ))}
                                                    </h3>
                                                    <p className="tale-line">
                                                        {v.sum.map((bit, i) => (
                                                            <Fragment key={i}>
                                                                <span className="phrase">{bit.w}</span>{' '}
                                                            </Fragment>
                                                        ))}
                                                    </p>
                                                    <div className="tale-go">
                                                        <button type="button" className="btn btn-spring" onClick={v.anew}>
                                                            {w.anew}
                                                        </button>
                                                        <button type="button" className="tale-skip" onClick={v.again}>
                                                            {w.again}
                                                        </button>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        );
    }
}
