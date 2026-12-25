import { useEffect, useRef } from 'react';

const TAU = Math.PI * 2;
/** `#rrggbb` with an opacity. */
const tint = (hex, alpha) =>
    `${hex}${Math.round(alpha * 255)
        .toString(16)
        .padStart(2, '0')}`;

/**
 * The velvet curtain and gold bead strings behind the desk, ported from the app's
 * `TarotRoomBackdrop`, in the look's colours and lit by `light` (`roomLight`). `lamps` (0…1) is how much of the wall lamps' light is on. Cheap like
 * Starfield: capped pixel ratio, ~30fps, nothing in a hidden tab, one still frame for reduced motion.
 */
export default function DeskRoom({ look, light, lamps }) {
    const canvasRef = useRef(null);
    const sceneRef = useRef({ look, light, lamps });
    const redrawRef = useRef(null);
    const { day, golden } = light;

    useEffect(() => {
        sceneRef.current = { look, light: { day, golden }, lamps };
        redrawRef.current?.();
    }, [look, day, golden, lamps]);

    useEffect(() => {
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');
        const still = window.matchMedia('(prefers-reduced-motion: reduce)');
        let frame = 0;
        let last = 0;
        let width = 0;
        let height = 0;

        const fill = (style) => {
            context.fillStyle = style;
            context.fillRect(0, 0, width, height);
        };

        const draw = (time) => {
            const moving = !still.matches;
            const scene = sceneRef.current;
            const { night, cloth, rim, rimLight } = scene.look;
            const lit = 0.5 + 0.25 * scene.light.day;
            context.globalAlpha = 1;
            fill(night);

            // Nine folds on a phone; more on a wide screen, so they stay folds.
            const folds = Math.max(9, Math.round(width / 70));
            const fold = width / folds;
            for (let index = 0; index < folds; index += 1) {
                const x = index * fold;
                const sway = moving ? Math.sin(time * 0.35 + index * 1.3) * 0.04 : 0;
                const gradient = context.createLinearGradient(x, 0, x + fold, 0);
                gradient.addColorStop(0, tint(cloth, 0));
                gradient.addColorStop(0.45 + sway, tint(cloth, lit));
                gradient.addColorStop(1, tint(cloth, 0));
                context.fillStyle = gradient;
                context.fillRect(x, 0, fold + 1, height);
            }
            // The rod it hangs from, and the floor it falls into, so the controls read well.
            context.fillStyle = tint(rim, 0.55);
            context.fillRect(0, 0, width, 3);
            const floor = context.createLinearGradient(0, height * 0.5, 0, height);
            floor.addColorStop(0, tint(night, 0));
            floor.addColorStop(0.5, tint(night, 0.85));
            floor.addColorStop(1, night);
            fill(floor);

            context.fillStyle = rimLight;
            for (let side = 0; side < 2; side += 1) {
                for (let string = 0; string < 4; string += 1) {
                    const inset = 6 + string * 11;
                    const x = side === 0 ? inset : width - inset;
                    const length = height * (0.5 + 0.06 * (string % 3));
                    const phase = string * 0.9 + side * 2.1;
                    for (let bead = 0, y = 4; y < length; bead += 1, y += 7) {
                        const reach = (y / length) ** 1.3;
                        const dx = moving ? Math.sin(time * 0.8 + phase) * 2.5 * reach : 0;
                        const twinkle = moving ? Math.max(0, Math.sin(time * 1.7 + phase + bead * 0.37)) ** 12 : 0;
                        context.globalAlpha = (0.4 + 0.6 * twinkle) * (1 - 0.4 * reach);
                        context.beginPath();
                        context.arc(x + dx, y, bead % 4 === 0 ? 1.6 : 1, 0, TAU);
                        context.fill();
                    }
                }
            }
            context.globalAlpha = 1;

            // The time of day: daylight lifts the room, dawn and dusk warm it.
            const wash = (color, alpha, end) => {
                const gradient = context.createLinearGradient(0, 0, 0, height * end);
                gradient.addColorStop(0, tint(color, alpha));
                gradient.addColorStop(1, tint(color, 0));
                fill(gradient);
            };
            if (scene.light.day > 0) {
                wash('#ffffff', 0.16 * scene.light.day, 0.7);
            }
            if (scene.light.golden > 0) {
                wash('#ffb15c', 0.3 * scene.light.golden, 0.75);
            }
            // Night darkens the corners, more with the lamps off.
            const cx = width / 2;
            const cy = height * 0.42;
            const dark = context.createRadialGradient(cx, cy, Math.min(width * 0.35, height * 0.5), cx, cy, Math.max(height * 0.75, width * 0.6));
            dark.addColorStop(0, 'rgba(0, 0, 0, 0)');
            dark.addColorStop(1, `rgba(0, 0, 0, ${(0.4 + 0.3 * (1 - scene.lamps)) * (1 - scene.light.day)})`);
            fill(dark);
        };

        const redraw = () => draw(performance.now() / 1000);
        redrawRef.current = redraw;
        const loop = (now) => {
            frame = requestAnimationFrame(loop);
            if (still.matches || document.hidden || now - last < 33) {
                return;
            }
            last = now;
            draw(now / 1000);
        };

        const observer = new ResizeObserver(() => {
            const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
            width = canvas.clientWidth;
            height = canvas.clientHeight;
            canvas.width = width * ratio;
            canvas.height = height * ratio;
            context.setTransform(ratio, 0, 0, ratio, 0, 0);
            redraw();
        });
        observer.observe(canvas);
        frame = requestAnimationFrame(loop);

        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
        };
    }, []);

    return <canvas ref={canvasRef} className="desk-room" aria-hidden="true" />;
}
