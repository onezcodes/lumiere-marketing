import { asset } from '../../version';

/** One round of Star Catcher in `st`: about 20 seconds, or three meteors. Calls `onEnd` with the score; returns how to stop it early. */
export function playStarCatcher(st, onEnd) {
    const W = st.clientWidth,
        H = st.clientHeight,
        lumi = st.querySelector('.sc-me'),
        score = st.querySelector('.sc-score'),
        hearts = [...st.querySelectorAll('.sc-hearts i')],
        mult = st.querySelector('.sc-mult');
    let x = W / 2,
        pts = 0,
        hp = 3,
        combo = 0,
        left = 22,
        items = [],
        next = 0,
        prev = performance.now(),
        id;
    const move = (e) => {
            const r = st.getBoundingClientRect();
            x = Math.max(36, Math.min(W - 36, ((e.clientX - r.left) / r.width) * W));
        },
        key = (e) => {
            if (e.key === 'ArrowLeft') x = Math.max(36, x - 34);
            if (e.key === 'ArrowRight') x = Math.min(W - 36, x + 34);
        };
    st.onpointermove = move;
    st.onpointerdown = move;
    window.addEventListener('keydown', key);
    const stop = () => {
        cancelAnimationFrame(id);
        st.onpointermove = st.onpointerdown = null;
        window.removeEventListener('keydown', key);
        items.forEach((k) => k.el.remove());
    };
    const tick = (now) => {
        const dt = Math.min(0.05, (now - prev) / 1000);
        prev = now;
        left -= dt;
        next -= dt;
        if (next <= 0 && left > 1.5) {
            const roll = Math.random(),
                kind = roll < 0.58 ? 'star' : roll < 0.75 ? 'zodiac-5' : roll < 0.85 ? 'gold' : 'meteor-1',
                el = document.createElement('img');
            el.src = asset('/demo-art/sc-' + kind + '.webp');
            el.alt = '';
            el.className = 'sc-item';
            st.appendChild(el);
            items.push({ el, kind, x: 34 + Math.random() * (W - 68), y: -50, v: H * (0.34 + Math.random() * 0.14) });
            next = 0.52;
        }
        items = items.filter((k) => {
            k.y += k.v * dt;
            k.el.style.transform = 'translate(' + (k.x - 23) + 'px,' + k.y + 'px)';
            if (k.y > H - 128 && k.y < H - 66 && Math.abs(k.x - x) < 46) {
                if (k.kind === 'meteor-1') {
                    hp--;
                    combo = 0;
                } else {
                    combo++;
                    pts += (k.kind === 'gold' ? 30 : k.kind === 'star' ? 10 : 15) * Math.min(5, 1 + Math.floor(combo / 5));
                }
                k.el.remove();
                return false;
            }
            if (k.y > H) {
                if (k.kind === 'star') combo = 0;
                k.el.remove();
                return false;
            }
            return true;
        });
        lumi.style.transform = 'translateX(' + (x - 55) + 'px)';
        score.textContent = pts;
        mult.textContent = '×' + Math.min(5, 1 + Math.floor(combo / 5));
        hearts.forEach((h, i) => h.classList.toggle('is-off', i >= hp));
        if (left <= 0 || hp <= 0) {
            stop();
            onEnd(pts);
            return;
        }
        id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return stop;
}
