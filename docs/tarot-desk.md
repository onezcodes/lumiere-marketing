# Tarot Desk on the landing page

How to build the app's Tarot Desk as a live demo on this site. Taken from the app's code (`lumiere` repo, commit `0a7e053c`, 24 December 2026), so you should not need to open that repo except to copy the files listed in [Assets](#assets).

**What it is:** a visitor sits at a velvet table in a small reading room. A 78-card deck is fanned along the far side. They draw three cards toward them, turn them over, and read what the cards say together.

## Decisions this doc assumes

Not confirmed yet. Change them here first if any is wrong.

| Decision | Assumed | Why |
|---|---|---|
| Where it goes | Its own page, `/tarot-desk/` and `/my/tarot-desk/`, not part of the main page. The menu and hero link to it. | Decided 24 December 2026. Not `/tarot/`: files there are cached for a week |
| Spread | 1, 3, 5 or 7 cards, chosen in Desk settings; three (Past, Present, Future) by default. The places are the app's, in `deskLayout.js`. The code samples below show the three-card version. | Changed 24 December 2026 |
| Look | Square table, Night velvet, Lumiere card back, night room. Visitors change the shape (Oval, Square), table (Night velvet, Green felt) and room light in a Desk settings popup, kept in their browser. The app's Plus looks are left out. | Decided 24 December 2026. The page's numbers are in `deskLayout.js` and `deskStyle.js` |
| Reading | The app's prepared (written) reading, worked out in the browser | Free, and always there. Changed 26 December 2026: the AI's reading replaces it when `turnstileSiteKey` is set (`desk/deskAi.js`), and then the page says so before the draw |
| Limits | None for now. One free reading a day per browser is built but off (`HAS_DAILY_LIMIT` in `deskDaily.js`). No sign-in or credits. | Changed 24 December 2026. The site's own rule: not linked to the app's Tarot Desk settings |
| Sound | On, with a button in the header that turns it off (kept in the browser). Browsers allow no sound before the first tap, so the opening is silent and every sound answers something the visitor did | Decided 24 December 2026: it should feel like the app |

## What the visitor does

| Stage | On screen | Moves on when |
|---|---|---|
| `intro` | The table lights up, the deck lands and riffles | 2.9 s pass, or a tap skips it |
| `choose` | Topic chips, optional question, **Draw 3 cards** | They press Draw |
| `drawing` | The deck fans out. Moving along the fan slides out the card under the pointer; letting go draws it to the next empty place. **Shuffle** is under the table. | Three cards are down and they press **Turn the cards** |
| `turning` | Cards turn over one by one. Tapping a turned card shows it large. | They press **Read my cards** |
| `speaking` | Cards glow in turn, a gold line joins them, they circle a light | 3.6 s pass |
| `reading` | Headline, pattern chips and lines, then each card with its meaning | **Draw again** goes back to `choose` |

Rules to keep from the app:

- Until the cards are turned, tapping a laid card puts it back in the fan and frees its place. The next card drawn fills the first empty place.
- Shuffle leaves cards already on the table where they are.
- About one card in four is reversed. It shows upside down and uses its reversed meaning.
- Nothing about a card shows before the turn, including in `aria-label`s and preloaded image names.
- With the AI off, the question stays in the browser and is only repeated above the reading. With it on, the question is sent to write the reading, and a line under the question says so.

## Files

| File | Change |
|---|---|
| `src/components/TarotDesk.jsx` | New: the stages and the controls. Loaded with `lazy()`, as `Tarot` is now. |
| `src/components/desk/deskLayout.js` | New: geometry ([code below](#geometry)) |
| `src/components/desk/deskReading.js` | New: the reading ([code below](#the-reading)) |
| `src/components/desk/DeskRoom.jsx` | New: canvas with the curtain, bead strings and light; the lamps |
| `src/components/desk/deskSound.js` | New: the sounds |
| `src/styles/desk.css` | New: import it in `TarotDesk.jsx`, so it loads with the demo |
| `public/tarot/desk.json` | New: Burmese texts ([export below](#burmese-texts)) |
| `public/lumi/`, `public/sounds/` | New: see [Assets](#assets) |
| `src/App.jsx` | Swap `Tarot` for `TarotDesk`; set the `LazySection` `minHeight` to the finished section's height |
| `src/content/en.js`, `my.js`, `site.js` | See [Copy](#copy) |
| `src/components/Tarot.jsx`, `.tarot-*` in `sections.css` | Remove once nothing uses them. Keep `art/CardBack.jsx` only if it is used elsewhere. |
| `public/_headers` | Add `/lumi/*` and `/sounds/*` with the same one-week cache as `/tarot/*` |
| `scripts/prerender.mjs` | Add the Tarot Desk to the `llms.txt` description |
| `README.md` | Update "Live demos" |

## Geometry

The oval table was drawn at **360 × 500** design points. Every position is on that flat cloth; multiply by `scale`. This is a port of the app's `TarotTableLayout`.

```js
// The Tarot Desk's geometry: the oval table, ported from the app's TarotTableLayout (iOS).
// Everything is in design points on a flat 360 × 500 cloth; multiply by `scale` to draw.
export const TABLE = { width: 360, height: 500 };
export const CARD = { width: 74, height: 127 };
export const FAN_CARD = { width: 30, height: 52 };
export const DECK_COUNT = 78;
export const DECK = { x: 180, y: 130 }; // the squared deck before it fans
export const CENTER = { x: 180, y: 290 }; // the light the cards circle
export const SLOTS = [
    { x: 90, y: 250 }, // past
    { x: 180, y: 250 }, // present
    { x: 270, y: 250 }, // future
];
export const FAN_LIFT = 16;
export const RING_RADIUS = 100;

const FAN = { x: 180, y: -56.5, radius: 160, spread: 35.5 };
const RAD = Math.PI / 180;

/** Degrees from straight below the pivot: negative left, positive right. */
export const fanAngle = (index) => -FAN.spread + (2 * FAN.spread * index) / (DECK_COUNT - 1);

/** The middle of a fanned card's top edge. Draw it with `transform-origin: 50% 0` and `rotate(-fanAngle)`. */
export function fanTop(index, lift = 0) {
    const angle = fanAngle(index) * RAD;
    const reach = FAN.radius - FAN_CARD.height / 2 + lift;
    return { x: FAN.x + reach * Math.sin(angle), y: FAN.y + reach * Math.cos(angle) };
}

/** Whether a point on the flat cloth is on the fan. */
export function isOnFan({ x, y }) {
    const distance = Math.hypot(x - FAN.x, y - FAN.y);
    const angle = Math.atan2(x - FAN.x, y - FAN.y) / RAD;
    return distance <= FAN.radius + FAN_CARD.height / 2 + 20 && Math.abs(angle) <= FAN.spread + 6;
}

/** The nearest card still in the fan to a point on the flat cloth, or null. */
export function fanIndexAt({ x, y }, drawn) {
    const angle = Math.atan2(x - FAN.x, Math.max(1, y - FAN.y)) / RAD;
    const guess = Math.round(((angle + FAN.spread) / (2 * FAN.spread)) * (DECK_COUNT - 1));
    const start = Math.min(Math.max(guess, 0), DECK_COUNT - 1);
    for (let distance = 0; distance < DECK_COUNT; distance += 1) {
        for (const index of [start - distance, start + distance]) {
            if (index >= 0 && index < DECK_COUNT && !drawn.has(index)) {
                return index;
            }
        }
    }
    return null;
}

// The lean: 25° away from the visitor about the table's near edge.
export const TILT = 25;
export const LEAN_ZOOM = 1.16;
export const EYE = TABLE.height / 1.2; // the CSS perspective, in design points
const SIN = Math.sin(TILT * RAD);
const COS = Math.cos(TILT * RAD);

/** Where a point on the flat cloth shows once the table leans. */
export function leaned({ x, y }) {
    const fromFoot = y - TABLE.height;
    const k = (EYE / (EYE - fromFoot * SIN)) * LEAN_ZOOM;
    return { x: TABLE.width / 2 + (x - TABLE.width / 2) * k, y: TABLE.height + fromFoot * COS * k };
}

/** `leaned` undone: from a pointer over the leaned table to the spot on the flat cloth. */
export function unleaned({ x, y }) {
    const ys = (y - TABLE.height) / LEAN_ZOOM;
    const flat = (ys * EYE) / (EYE * COS + ys * SIN);
    const k = (EYE / (EYE - flat * SIN)) * LEAN_ZOOM;
    return { x: TABLE.width / 2 + (x - TABLE.width / 2) / k, y: TABLE.height + flat };
}

/** A card's place on the ring while the cards speak, `turn` degrees in. */
export function ring(index, count, turn) {
    const angle = (-90 + (index * 360) / count + turn) * RAD;
    return { x: CENTER.x + RING_RADIUS * Math.cos(angle), y: CENTER.y + RING_RADIUS * Math.sin(angle) };
}
```

### The stage

- The stage is **360 × 510** design points. The table's 360 × 500 box sits 5 points from its top and bottom. Once leaned, its far edge shows at y = 156 on the stage, which leaves room above for the lamps, Lumi and the logo.
- `scale = stage width / 360`. Set it with a `ResizeObserver` as `--s` on the stage and size everything as `calc(var(--s) * 30px)`. Cap the stage at 540px wide (`scale` 1.5).
- Below 900px the stage goes between the heading and the reading, as the current demo does.

### The lean

One transform on the table does it; its children stay flat on the cloth:

```css
.desk-table {
    transform-origin: 50% 100%;
    /* LEAN_ZOOM, EYE and TILT from deskLayout.js */
    transform: scale(1.16) perspective(calc(var(--s) * 416.667px)) rotateX(25deg);
}
```

This was checked in Chrome: elements inside the leaned table land exactly where `leaned()` says.

### Pointer input

- Put a transparent layer over the stage, outside the leaned table. Turn a pointer position into stage points, subtract the 5-point top gap, then use `unleaned()`. Don't use `offsetX`/`offsetY` on leaned elements, since browsers disagree about them in 3D.
- `pointerdown` counts only if `isOnFan()`. On `pointermove`, `fanIndexAt()` gives the card to slide out. `pointerup` draws it. `pointercancel` draws nothing.
- With a mouse, also slide the card out on hover.
- Set **`touch-action: pan-y`** on that layer. Moving along the fan is sideways, so this keeps the page scrolling when someone swipes up over the table. `touch-action: none` would trap them.
- Use `setPointerCapture`, so a finger that leaves the fan keeps its card.

### Drawing the fan

- 78 cards are on screen, so give fanned cards a **plain back** (gradient, border, one small mark) in CSS or one shared image. Don't put the full card-back SVG in each one.
- Position each with `fanTop(index)`, `transform-origin: 50% 0`, `rotate(-fanAngle(index)deg)`.
- Slide out the card under the pointer with `fanTop(index, FAN_LIFT)` and give it a gold glow.
- On a phone neighbouring cards are only about 2px apart. That is fine: the card that slides out shows which one will be drawn.

## Timing

Progress in the app eases out as `1 - (1 - x)³`. The curves for springs are close matches, so tune them by eye.

**Intro** (seconds from the start). Start it when half the stage is on screen. Play it in full once a day (`localStorage`); after that, start at 1.0.

| From–to | What |
|---|---|
| 0–0.8 | Lamp glow grows from 30% to full size |
| 0.35–1.05 | Table grows from 55% to full size |
| 0.2–1.2 | Logo and lamps fade in |
| 0.7–1.8 | Gold rim draws itself (inner line 0.9–2.0) |
| 1.05–1.6 | Deck drops 300 points onto the cloth, scaling from 1.3 to 1, then a 6-point bounce until 1.85 |
| 1.05–1.55 | Lumi comes up behind the table |
| 1.75–2.65 | Deck riffles: two halves slide 44 points out, turn 9°, and return |
| 2.35–2.85 | Controls slide up 48px |
| 2.9 | `choose` |

**The rest**

| Moment | Timing |
|---|---|
| Fan opens | Starts 450 ms after Draw. 700 ms a card, each 6 ms after the last. `cubic-bezier(0.3, 1.25, 0.5, 1)` |
| Card slides out under the pointer | 120 ms ease-out |
| Card flies to its place | 600 ms, `cubic-bezier(0.3, 1.35, 0.5, 1)`. Set-down sound at 360 ms. |
| Card put back | 500 ms. Its place is free after 480 ms. |
| Shuffle | Fan gathers 650 ms, two riffles of 240 ms out and 240 ms back (26 points, 8°), fans out 700 ms |
| Cards turn | Starts after 200 ms. 550 ms each, 160 ms apart. The card grows 20% halfway. |
| **Read my cards** appears | 3 × 160 + 550 ms after turning starts |
| Cards speak: glow | Each card 1.1 s, 200 ms apart |
| Cards speak: gold line | 0.2–1.6 s |
| Cards speak: circling | From 1.6 s, 0.8 s to reach the ring, then 40° a second, cards at 74% size (`ring()`) |
| Status line under the table | Changes every 1.5 s |
| Reading opens | At 3.6 s, 350 ms fade |

**Reduced motion** (`prefers-reduced-motion`): skip the intro, move cards with a 200 ms ease and no spring, turn them without spinning, speak for 1.2 s without the line or circling, and stop all swaying. `global.css` already turns off CSS animations, but transitions and canvas loops need their own check.

## The look

Night velvet:

| Part | Colour |
|---|---|
| Room | `#150D13` |
| Cloth, centre to edge | `#6A3D5E` → `#3A2034` → `#221220`, radial, centred at 50% 40%, radius 62% of the table's height |
| Rim, bright rim | `#E5B81E`, `#F5D547` |
| Card back, centre to edge | `#5A3350` → `#2D1729` |
| Text, quieter text | `#F2E9EF`, `#C9B8C3` |
| Main button | `--mint` with `#150D13` text |
| Lamp light, lit glass, unlit glass | `#FFB347`, `#F2D9A6`, `#8A7458` |

- **Rim:** 2.5-point gold line 2 points in, then a 1-point line at 35% opacity 12 points in. Soft dark shade inside the edge, and a shadow under the table (`0 18px 24px`, black at 60%).
- **Cards:** 74 × 127 points, 6-point corners, 1-point gold border, and a faint inner border 8% in. The card back shows the Lumiere mark in the middle.
- **Empty places:** dashed gold outline at 40% opacity.
- The section is dark in both site themes, like the current one.

### The room

Back to front:

1. **Curtain:** nine vertical folds, each a sideways gradient `#150D13` → cloth colour → `#150D13`, swaying slightly. It fades to the room colour in the lower half so the controls stay readable.
2. **Bead strings:** four a side, gold dots every 7px, now and then one twinkles. Leave them out below 400px if they crowd the lamps.
3. **Logo:** 190 × 44 points, gold gradient, 129 points above the table's far edge. Use `public/brand/lumiere-L-wordmark-on-dark.svg` as a CSS `mask`.
4. **Two wall lamps:** 54 × 92 points, 4 points in from each side, centred 18 points above the far edge. Each is a real `<button>` that switches its lamp. Draw them as one SVG, mirrored for the right side; the path is `WallLamp` in the app's `ios/Lumiere/Features/Home/TarotRoom.swift`.
5. **Lumi:** see below. It sits behind the table.
6. **The table**, then the pointer layer.

**Light:** keep the demo at night with both lamps on. The app also changes the light for day and dusk; that can come later. A lit lamp throws a warm pool (`#FFB347` at 30%) on the table's far corner on its side (centred at 12% or 88% across, 6% down, fading out over half the table's width). With both lamps off, the cloth darkens from 18% to 32% black.

Draw the curtain and beads on one canvas, following `art/Starfield.jsx`: pixel ratio capped at 1.5, about 30fps, stopped off screen and in hidden tabs, one still frame for reduced motion.

### Lumi

168 × 168 points, centred, its middle 34 points above the far edge, so the table hides its lower part.

| Stage | Picture |
|---|---|
| `intro`, `choose` | Wave |
| Riffle or shuffle | Calm, with six small cards flying from hand to hand |
| `drawing` | Holding, leaning up to 7° toward the card under the pointer. After 9 s without a touch: Asleep, until the next touch. |
| `turning` | Gasp, the same for every card |
| `speaking` | Calm |
| `reading` | Gone |

Lumi must never seem to call a card good or bad, or point at one. It is decoration: `alt=""`.

## The reading

Same rules as the app's server. This port gave the same result as the server's code on 20,000 random three-card draws.

```js
// The app's prepared summary (TarotDraws::summary), for a spread of three or more.
const TONES = { yes: 'bright', maybe: 'mixed', no: 'hard' };

const suitOf = (card) => card.image.split('-')[0]; // major, wands, cups, swords, pentacles
const rankOf = (card) => Number(card.image.split('-')[1]); // 1 = ace, 11–14 = court

/** `drawn`: [{ card, reversed }] in place order; `texts`: desk.json. */
export function readDesk(topic, drawn, texts) {
    const last = drawn[drawn.length - 1];
    let tone = TONES[last.card.verdict];
    if (last.reversed) {
        tone = tone === 'bright' ? 'mixed' : 'hard';
    }

    const minors = drawn.filter(({ card }) => suitOf(card) !== 'major');
    const majors = drawn.length - minors.length;
    const reversed = drawn.filter((item) => item.reversed).length;
    const courts = minors.filter(({ card }) => rankOf(card) >= 11).length;
    const aces = minors.filter(({ card }) => rankOf(card) === 1).length;

    const patterns = [];
    const add = (key) => patterns.push({ key, ...texts.patterns[key] });

    const counts = Object.keys(texts.suits).map((suit) => [suit, minors.filter(({ card }) => suitOf(card) === suit).length]);
    const most = Math.max(...counts.map(([, count]) => count));
    const leading = counts.filter(([, count]) => count === most);
    if (most >= 2 && leading.length === 1) {
        const [suit] = leading[0];
        patterns.push({ key: suit, chip: `${suit[0].toUpperCase()}${suit.slice(1)} · ${most}`, line: texts.suits[suit][topic] });
    }
    if (majors * 2 >= drawn.length) add('majors');
    if (reversed === 0) add('all_upright');
    if (reversed * 2 >= drawn.length) add('reversed');
    if (courts >= 2) add('courts');
    if (aces >= 2) add('aces');

    return {
        tone,
        headline: texts.headlines[topic][tone],
        patterns,
        cards: drawn.map(({ card, reversed: isReversed }) => texts[isReversed ? 'reversed' : 'upright'][card.id]),
    };
}
```

Show, in order:

1. The question, if there was one.
2. The headline.
3. Pattern chips, then their lines. There may be none.
4. For each card: its place, name ("The Star · reversed"), small picture and meaning.
5. The entertainment disclaimer.
6. The download buttons and the "In the app" line. **Draw again** shows only once a new day has started.

Shuffle with `crypto.getRandomValues`, not `Math.random`. Settle the order and which cards are reversed when Draw is pressed.

### Burmese texts

The meanings exist **only in Burmese**. On the English page, show the card's name and its English `keywords` from `deck.json`, then the Burmese under the existing `answerNote` line, as the current demo does.

Save this outside the site's `public/` folder (for example `scripts/export-desk-texts.php`) and run it from this repo:

```bash
php scripts/export-desk-texts.php ../lumiere > public/tarot/desk.json
```

```php
<?php
// Usage: php export-desk-texts.php <lumiere repo> > public/tarot/desk.json
$services = $argv[1].'/web/app/Modules/Content/Services/';
require $services.'TarotMeanings.php';
require $services.'TarotDraws.php';
use App\Modules\Content\Services\TarotDraws as D;
use App\Modules\Content\Services\TarotMeanings as T;

$topics = array_flip(['general', 'love', 'career', 'money']);
echo json_encode([
    'upright' => array_values(T::UPRIGHT),
    'reversed' => array_values(T::REVERSED),
    'headlines' => array_intersect_key(T::HEADLINES, $topics),
    'suits' => array_map(fn (array $lines) => array_intersect_key($lines, $topics), T::SUIT_LINES),
    'patterns' => T::PATTERNS,
    'topics' => array_map(fn (string $key) => ['key' => $key, 'en' => D::TOPIC_NAMES[$key], 'my' => D::TOPIC_NAMES_MY[$key]], array_keys($topics)),
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
```

It writes 60 KB (10.5 KB gzipped): 78 upright and 78 reversed meanings, plus headlines and lines for four topics.

- `desk.json` lines up with the existing `public/tarot/deck.json` by card `id`. The names, verdicts and keywords there still match the app. Its `answer` texts are older than the app's, but the desk doesn't use them.
- The export takes the texts written in the code. Staff can reword them in Admin › Tarot texts, so check there for edits before launch.
- **The app's docs say a native speaker had not yet reviewed these texts.** Have them read before they go on a public page.
- `/tarot/*` is cached for a week. Add a version to the URL (`/tarot/desk.json?v=1`) and raise it when you export again.

## Copy

Add to `tarot` in both content files. Lines marked † are the app's own; the other Burmese is a **draft for a native speaker to check**. Replace `{n}` in the component.

| Key | English | Burmese |
|---|---|---|
| `eyebrow` | Tarot Desk | Tarot Desk |
| `title` | Take a seat at the Tarot Desk | Tarot Desk မှာ ကတ်ဆွဲကြည့်ပါ |
| `intro` | Pick a topic, draw three cards and read what they say together. | အကြောင်းအရာ ရွေးပြီး ကတ် ၃ ချပ် ဆွဲပါ။ ကတ်တွေ အတူတူ ဘာပြောနေလဲ ဖတ်ကြည့်ပါ။ |
| `draw` | Draw 3 cards | ကတ် ၃ ချပ် ဆွဲမယ် |
| `hint` | Point at a card and let go · {n} to go † | ကတ်တစ်ချပ်ကို ထိပြီး လွှတ်လိုက်ပါ · {n} ချပ် ကျန်သေးတယ် |
| `putBackHint` | Tap a card you don't like to put it back † | မကြိုက်တဲ့ကတ်ကို နှိပ်ပြီး ပြန်ထည့်လို့ရပါတယ် † |
| `shuffle` | Shuffle † | ကတ်မွှေမယ် |
| `turn` | Turn the cards † | ကတ်တွေ လှန်မယ် |
| `liftHint` | Tap a card to see it up close † | ကတ်ကို နှိပ်ပြီး အနီးကပ် ကြည့်လို့ရပါတယ် † |
| `closeHint` | Tap anywhere to put it down † | ဘယ်နေရာနှိပ်နှိပ် ပြန်ချပါမယ် † |
| `read` | Read my cards † | ကတ်တွေကို ဖတ်မယ် |
| `status` | Reading your cards… / Joining the meanings… / Looking ahead… † | ကတ်တွေကို ဖတ်နေပါတယ်… / အဓိပ္ပာယ်တွေကို ဆက်စပ်နေပါတယ်… / ရှေ့ကို ကြည့်နေပါတယ်… |
| `eachCard` | What each card is telling you † | ကတ်တစ်ချပ်ချင်းစီ ပြောနေတာ |
| `reversed` | reversed † | ပြောင်းပြန် |
| `places` | Past, Present, Future † | အတိတ်၊ ပစ္စုပ္ပန်၊ အနာဂတ် † |
| `again` | Draw again † | ထပ်ဆွဲမယ် |
| `sound` | Sound | အသံ |
| `lamps` | Left wall lamp, Right wall lamp † | ဘယ်ဘက် နံရံမီးအိမ်၊ ညာဘက် နံရံမီးအိမ် |
| `more` | In the app: draw up to 7 cards, ask your own question and get an AI reading, and style your own desk. | အက်ပ်ထဲမှာ — ကတ် ၇ ချပ်အထိ ဆွဲနိုင်၊ ကိုယ့်မေးခွန်းအတွက် AI ဟောချက် ရနိုင်ပြီး ကိုယ့် Desk ကို ကိုယ့်စတိုင် ပြင်နိုင်ပါတယ်။ |

- Topic names are in `desk.json` (`topics`). `placeholder`, `loading`, `failed`, `retry`, `answerNote` and `youAsked` stay.
- Disclaimer: reuse the text of the "For entertainment" item in `trust.items`, already in both languages.
- Remove `choose`, `verdicts`, `leans` and `card` with the old demo.

**Elsewhere on the page**

- `nav.tarot`: "Tarot Desk". The Hero button uses `tarot.title`, so check the longer title fits.
- `hero.floats.tarot` says "Yes · The Star"; change it to "Past · The Star" or similar.
- `features`: add a **Tarot Desk** item (`cards` icon) next to Ask the cards: "Draw 1, 3, 5 or 7 cards at your own reading table and read what they say together." No session or credit numbers.
- Optional: an app guide step with a new `tarot-desk` screenshot, captured as the README describes.

## Assets

Paths on the left are in the `lumiere` repo. Card faces are already here, in `public/tarot/`.

| From | To | Size |
|---|---|---|
| `ios/Lumiere/Resources/Assets.xcassets/Lumi/Lumi{Wave,Calm,Holding,Gasp,Asleep}.imageset/*@3x.png` | `public/lumi/*.webp`, 320px | about 10 KB each |
| `android/app/src/main/res/raw/desk_*.wav` (10 files) | `public/sounds/*.m4a` | 75 KB in all |

```bash
A=../lumiere/ios/Lumiere/Resources/Assets.xcassets/Lumi
mkdir -p public/lumi public/sounds
for p in Wave Calm Holding Gasp Asleep; do
    cwebp -q 82 -resize 320 0 "$A/Lumi$p.imageset/Lumi$p@3x.png" -o "public/lumi/$(echo $p | tr A-Z a-z).webp"
done
for f in ../lumiere/android/app/src/main/res/raw/desk_*.wav; do
    ffmpeg -i "$f" -c:a aac -b:a 64k "public/sounds/$(basename "$f" .wav | sed s/desk_//).m4a"
done
```

The sounds were generated by a script in the `lumiere` repo, so there is nothing to license.

| Sound | When | Volume |
|---|---|---|
| `desk_thud` | Deck lands (1.55 s) | 0.9 |
| `desk_riffle` | Deck riffles (1.75 s), shuffle | 0.8 |
| `desk_swish` | Fan opens | 0.7 |
| `desk_tick` | Pointer moves to another card, at most every 40 ms | 0.5 |
| `desk_slide` | Card drawn / put back / shown large | 0.75 / 0.55 / 0.45 |
| `desk_tap` | Card set down | 0.85 |
| `desk_flip` | Each card turns | 0.85 |
| `desk_switch` | Lamp switched | 0.8 |
| `desk_shimmer` | Cards speak; fade out over 0.4 s when the reading opens | 0.7 |
| `desk_chime` | Reading opens | 0.75 |

Use Web Audio (decoded buffers), since several sounds overlap. Create the `AudioContext` and fetch the files on the first tap or key press, and remember the choice in `localStorage`.

## Speed

This site is built for slow connections, so:

- Nothing for the desk loads until `LazySection` mounts it. Then only the two JSON files (about 18 KB gzipped) and Lumi's Wave picture.
- Load the other Lumi pictures after the intro, and sounds only when sound is on.
- Load the three card faces (about 25 KB each) when the **third card is down**, so they are ready for the turn. Wait for them to decode before turning, up to 2 seconds.
- Animate only `transform` and `opacity`. Don't set React state on every frame or pointer move: write to refs or CSS variables.
- Put `will-change` on the leaned table only while the fan is moving.

## Accessibility

- The fan is one focusable button, "Draw a card", which draws a random card from the fan. Hide the 78 cards from screen readers.
- Laid cards are real buttons: "Put back: Past" while drawing, then "Look closer: Past, The Star, reversed". Place them on the flat layer using `leaned()`, so their focus rings line up.
- The large card view is a `<dialog>`: it takes focus, closes on Esc or a tap, and returns focus to its card.
- Announce the stage hint and the headline in an `aria-live="polite"` region.
- When the reading opens on a phone, scroll to it as the current demo does, without smooth scrolling under reduced motion.
- Put `lang="my"` on Burmese text on the English page.
- The component is not prerendered, but still read `window` and `localStorage` only in effects.

## Build order

1. **Desk and reading:** geometry, fan, draw, put back, shuffle, turn, reading, both languages. This alone can replace the old demo.
2. **Room:** intro, curtain, lamps, Lumi, the cards speaking.
3. **Sound** and the large card view.
4. **Later, if wanted:** let visitors try other tables. The app also has Green felt (free), and Burmese lacquer, Midnight sky and Rose quartz (Plus); colours are in `TarotTableTheme.swift`.

## Done when

- [ ] The full flow works with mouse, touch and keyboard, in English and Burmese
- [ ] Swiping up over the table scrolls the page on iPhone Safari and Android Chrome
- [ ] The card that slides out is the one drawn, at 360px, 768px and 1280px wide
- [ ] Put back and Shuffle keep the other laid cards in place
- [ ] No card repeats in a draw, and reversed cards show upside down with their reversed meaning
- [ ] Card names appear nowhere in the page before the turn
- [ ] Reduced motion works through every stage
- [ ] A failed load shows the retry message
- [ ] Nothing for the desk loads before the visitor scrolls near it; no sound files load before the first tap, or while sound is off
- [ ] The Burmese texts and copy have been read by a native speaker
- [ ] `npm run lint` and `npm run build` pass
