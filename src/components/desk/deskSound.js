import { asset } from '../../version';

// The Tarot Desk's sounds and vibration, ported from the app's DeskFeedback (iOS). The files are the app's
// own. Browsers only allow sound after a tap or a key press, so nothing loads or plays before the first one.
const VOLUMES = { thud: 0.9, riffle: 0.8, swish: 0.7, tick: 0.5, slide: 0.75, tap: 0.85, flip: 0.85, switch: 0.8, shimmer: 0.7, chime: 0.75 };
const BUZZES = { riffle: [8, 40, 8, 40, 8, 40, 8, 40, 14], tick: 4, tap: 14, flip: 10, switch: 8, chime: [12, 60, 18] };
const STORAGE_KEY = 'lumiere-tarot-sound';
const LATE = 500; // a sound still loading this long after its moment is skipped

let on = true;
let context = null;
let buffers = {}; // name → a promise of its decoded sound
let playing = new Set();
let lastTick = 0;

export function savedSound() {
    try {
        on = window.localStorage.getItem(STORAGE_KEY) !== 'off';
    } catch {
        // Blocked storage: sound stays as it is until the page closes.
    }
    return on;
}

/** Call from a tap or key press: starts the browser's audio, and fetches the sounds the first time. */
function wake() {
    const Context = window.AudioContext ?? window.webkitAudioContext;
    if (!on || !Context) {
        return;
    }
    if (!context) {
        context = new Context();
        buffers = Object.fromEntries(
            Object.keys(VOLUMES).map((name) => [
                name,
                fetch(asset(`/sounds/${name}.m4a`))
                    .then((response) => (response.ok ? response.arrayBuffer() : Promise.reject(new Error(String(response.status)))))
                    .then((bytes) => context.decodeAudioData(bytes))
                    .catch(() => null), // the desk works without it
            ]),
        );
    }
    // Also after a phone call or a locked screen paused it.
    if (context.state !== 'running') {
        context.resume().catch(() => {});
    }
}

/** Wakes the sound on every tap or key press. Returns the clean-up. */
export function listenForTaps() {
    const events = ['pointerup', 'click', 'keydown'];
    events.forEach((name) => window.addEventListener(name, wake, true));

    return () => events.forEach((name) => window.removeEventListener(name, wake, true));
}

export async function play(name, volume = VOLUMES[name]) {
    if (!on) {
        return;
    }
    const asked = performance.now();
    if (name === 'tick') {
        // A patter, not a buzz, when the pointer races along the fan.
        if (asked - lastTick < 40) {
            return;
        }
        lastTick = asked;
    }
    if (BUZZES[name] && navigator.userActivation?.hasBeenActive) {
        navigator.vibrate?.(BUZZES[name]);
    }
    const buffer = await buffers[name];
    if (!buffer || !on || performance.now() - asked > LATE) {
        return;
    }
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = buffer;
    gain.gain.value = volume;
    source.connect(gain).connect(context.destination);
    const voice = { name, source, gain };
    playing.add(voice);
    source.onended = () => playing.delete(voice);
    source.start();
}

export function fadeOut(name) {
    playing.forEach((voice) => {
        if (voice.name === name) {
            const now = context.currentTime;
            voice.gain.gain.setValueAtTime(voice.gain.gain.value, now);
            voice.gain.gain.linearRampToValueAtTime(0, now + 0.4);
            voice.source.stop(now + 0.45);
        }
    });
}

export function stopAll() {
    playing.forEach(({ source }) => source.stop());
    playing = new Set();
    navigator.vibrate?.(0);
}

export function setSound(next) {
    on = next;
    try {
        window.localStorage.setItem(STORAGE_KEY, next ? 'on' : 'off');
    } catch {
        // Kept until the page closes.
    }
    if (next) {
        wake();
        play('tap');
    } else {
        stopAll();
    }
}
