# Lumière landing page

The brand site for the Lumière iPhone app: highlights, every feature, plans, an app guide with screenshots, a section for readers, and an FAQ — in English and Burmese.

A standalone React 18 + Vite app. Plain CSS, no UI library; a small Cloudflare Worker (`src/index.js`) for the launch list and visit counts. `npm run build` gives static files for any host (Vercel, Netlify, Cloudflare Pages).

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # dist/
```

## Where things live

| What | File |
|---|---|
| App Store link, TestFlight link, support email, privacy/terms links | `src/content/site.js` (`site`) |
| TestFlight install page `/beta/` (noindex, not in the sitemap) | `src/beta-page.js`, copy in `beta` of `en.js` / `my.js` |
| Prices and credit numbers (one place only) | `src/content/site.js` (`pricing`) |
| English copy | `src/content/en.js` |
| Burmese copy (standard Unicode, not Zawgyi) | `src/content/my.js` |
| App versions shown in the demo: change them with each store release | `src/content/site.js` (`site.appVersions`) |
| App demo copy | `src/content/demo/en.js`, `src/content/demo/my.js` |
| Brand colours and fonts | `src/styles/tokens.css` |
| Sections | `src/components/` |

Both copy files have the same shape: add a feature or guide step to both. Until `site.appStoreUrl` is set, the buttons say “Coming soon”.

## Launch

Lumière opened on 1 January 2027. The hero leads with `LaunchPanel.jsx`, which has the download buttons. The store buttons do not change by themselves: set `appStoreUrl` (and `playStoreUrl`) in `src/content/site.js` and deploy, or the page says Lumière is live over a “Coming soon to” list of stores (`ComingSoonStores.jsx`). The APKPure button joins them once `apkPureUrl` is set. While there is no `appStoreUrl`, a “Try it on iPhone” button goes to `/beta/` for TestFlight (`testFlightUrl`).

## Mascots

Lumi and the twelve zodiac mascots (`src/components/Mascot.jsx`) are decoration: no alt text, and still for `prefers-reduced-motion`. Where each stands, its size and how it moves are in `src/styles/mascots.css`; the beta and legal pages use `src/mascot-html.js`. The glow and ground shadow under each take their colour and foot line from `src/mascot-look.js`. The art is `public/lumi/` (the app's poses) and `public/zodiac/<sign>.webp` at 400px, with `<sign>-96.webp` for the hero's sign strip. After changing a picture, give it a new name: Cloudflare and browsers keep them for a week. The Tarot Desk has only its own Lumi.

On the home page there is one Lumi, who flies from section to section as the visitor scrolls (`src/components/TravellingLumi.jsx`). The Lumi in each section is hidden and marks where she lands, her size and her pose, so to give her a new stop, put a `<Mascot name="wave" …>` there. With `prefers-reduced-motion` she doesn't travel and each section shows its own.

The Features, Wallpapers and Trust cards have pictures in the same style: one `<symbol>` each in `src/assets/feature-stickers.svg`, named by `sticker` in `src/content/en.js` and `my.js`.

## Live demos

- **Tarot Desk**, a page of its own at `/tarot-desk/` and `/my/tarot-desk/` (`tarot-desk/index.html`, `src/desk.jsx`, `src/components/TarotDesk.jsx`; the room, table, geometry and reading in `src/components/desk/`). The hero links to it. It keeps the rules of the app's desk but has its own look: brass wall lanterns that switch, Lumi saying each step, topic stickers, a large table on a laptop, and a Desk settings popup (`desk/DeskSettings.jsx`) for the number of cards (1, 3, 5 or 7), shape, table and room light, kept in `localStorage`. It offers only what is free in the app. The sounds (`public/sounds/`, played by `desk/deskSound.js`) are the app's own; they load on the first tap, and a button in the header turns them off. The default (`DEFAULT_STYLE` in `desk/deskStyle.js`) is the square desk in Night velvet, at night. The cards (three by default) are drawn from a 78-card fan, turned and read. The spec is `docs/tarot-desk.md`. `public/tarot/deck.json` is the app's deck (names, verdicts, keywords), `public/tarot/desk.json` its Burmese meanings, and `public/tarot/*.webp` its public-domain Rider–Waite–Smith art at 280px. To refresh the meanings, run `php scripts/export-desk-texts.php ../lumiere > public/tarot/desk.json` and raise `DESK_TEXTS_VERSION` in `TarotDesk.jsx`. The home page loads none of it; a card's art only once every place is filled. The reading is the prepared one, worked out in the browser, unless the AI is on (next section). Each browser gets one reading a day (`HAS_DAILY_LIMIT` in `desk/deskDaily.js`); after it the draw gives way to the iPhone and Android buttons: the stores once their links are set in `site.js`, the home page until then.
- **App demo**, a page of its own at `/demo/` and `/my/demo/`, linked from the menu and the hero (`TryApp.jsx`) (`demo/index.html`, `src/demo.jsx`, `src/components/demo/`, `src/styles/demo.css`). A working copy of the app in a phone: 16 features to try, with Lumi guiding from outside it. `demo-model.js` holds everything it knows and does, `DemoApp.jsx` the page around the phone, `AppScreen.jsx` the app's bars, and `screens/` one file for each screen. The birth chart (`sky.js`), Destiny Matrix, matches and lucky numbers are worked out in the browser with the app's own sums. The posts, the reader Mira, her replies and the tarot readings are samples; nothing typed is sent anywhere. `DemoDesk.jsx` is a small tarot desk for the demo: always three cards, no AI and no daily limit. The looks come from the app's SwiftUI code, so when the app changes its design, change the demo too. The page loads its own small stylesheet, not `global.css`, and the app's full typeface (`public/fonts/walone-app-*.woff2`). Its pictures are in `public/demo-art/`.
- **Telegram bot** (`src/components/TelegramBot.jsx`, after the plans on the home page): how to buy credits and Plus from the bot (`telegramBotUrl` in `site.js`), with an example chat to tap through. Its wording is the site's own (`telegram` in `en.js` / `my.js`), not the bot's, and its prices come from `pricing.mmkPerCredit`. Nothing is sent or paid.
- **What were you born under?** (`src/components/SignFinder.jsx`): birthday → sign (the app's seeded ranges) and Mahabote birth day with animal, direction, friend and enemy day (the app's `MahaboteMatch` table). Computed in the browser. Beside it is a prize-style zodiac wheel (`src/components/SpinWheel.jsx`): tap Lumi to spin it, drag or flick it, or tap a mascot. A birthday spins it to that sign, then the cards fill in.

Both are code-split and mount only near the viewport (`LazySection`), so they cost nothing for people who don't scroll to them.

## AI tarot readings

Off until `turnstileSiteKey` is set in `src/content/site.js`. Pressing Read my cards then asks the Worker's `/api/tarot/reading` (`src/tarot-worker.js`), which checks with Cloudflare Turnstile that a person is asking and passes the topic, cards and question, signed, to the Lumiere server. The page (`desk/deskAi.js`) waits with a button to skip, and shows the prepared reading when the AI is off, used up or slow. Limits (one reading a day per internet connection, 200 calls a day in all) are in the server's admin: Settings › Tarot Desk. Rules: the `lumiere` repo, `docs/product/tarot-draw.md` §8.

To switch it on: add a Turnstile widget in Cloudflare (Managed, hostname `lumiere.onezcodes.com`), `npx wrangler secret put TURNSTILE_SECRET` with its secret key, then put its site key in `site.js` and deploy. To switch it off without a deploy: Settings › Tarot Desk › AI readings on the website.

## Visits

Each page reports itself once (`src/visits.js`) to the Worker's `/api/visit` (`src/visit-worker.js`), which skips bots and passes a signed count to the Lumiere server. The numbers are in its admin: Insights › Website. No cookies, and no address is kept. What is counted and kept is in the `lumiere` repo, `docs/product/website-visits.md`. It needs two Worker secrets (`wrangler.toml`); without them, on the dev server and on preview addresses nothing is counted. A new page needs its name in both files and in the server's `WebsiteVisitRecorder`. The app demo has none there yet, so it is counted under “other” (`VISIT_NAMES` in `src/i18n.jsx`).

## Speed

Built for slow connections: an inline night-sky splash paints before the script; Figtree loads with `display=swap`; Burmese is set in the app's own face, Z06-Walone, from `public/fonts` (16KB a weight, cut to the Myanmar letters); screenshots are WebP at 360 and 720px picked by `srcset`; the starfield caps pixel ratio, draws at ~30fps and stops off screen; motion stops for `prefers-reduced-motion`. On emulated slow 3G with a 4× slower CPU, a phone paints in ~2s and loads ~230KB up front.

## Versions and caching

Every build gets a new version by itself, the time in UTC (`2026.12.27.0247`), so there is nothing to raise by hand. See the live one at `/version.json`, or in a page's `<meta name="version">`.

- Pages are never used from the cache without asking the server, and JS and CSS change name when they change.
- Everything else in `public` gets `?v=<version>`, so a deploy makes browsers fetch it again. In code, write its address with `asset('/lumi/wave.webp')` from `src/version.js`. The build stamps plain addresses in HTML and CSS.
- A page left open checks `/version.json` when someone comes back to it after a minute or more, and reloads if there is a newer one (`src/stay-fresh.js`). Not in the middle of a reading, nor with something typed.
- Share images (`/og`) keep their address, since Facebook and Viber hold their own copies. Refresh those with Facebook's Sharing Debugger.

## Search and sharing

`npm run build` prerenders the page into real HTML (`scripts/prerender.mjs`): English at `/`, Burmese at `/my/`, so search engines and link previews (Facebook, Viber, Telegram) see the content without running JavaScript. Each page gets its own title, description, canonical link, `hreflang` alternates (`en`, `my-MM`, `x-default`), share image (`public/og/share-{en,my}.jpg`, 1200×630) and structured data (organization, website, webpage, iOS app, FAQ). `robots.txt`, `sitemap.xml` and `llms.txt` are written alongside.

All absolute URLs come from `siteUrl` in `src/content/site.js` (`https://lumiere.onezcodes.com`). Change it there and rebuild if the domain moves. The language toggle is a real link to `/` or `/my/` (so crawlers can follow it) and still switches in place; someone who chose Burmese before is moved to `/my/`.

Components render in Node at build time, so read `window`, `document` or `localStorage` only inside effects, and start with what the prerendered HTML shows (see `useNarrow` in `AppGuide.jsx` and `hydrated` in `theme.jsx`).

## Light and dark

Like the app's Appearance setting, the site follows the device until someone chooses: the ☀/☾ button in the header switches and remembers it, and the footer's Light / Dark / Auto goes back to the device (`src/theme.jsx`). An inline script in `index.html` applies the theme before first paint, so there is no white flash. Light sections use theme tokens (`--bg`, `--text`, `--muted`, `--card`, `--line`… in `src/styles/tokens.css`) with the app's own dark colours; the night sections are dark in both.

## Screenshots

Real screens from the iOS app, in `public/screens/<name>-360.webp` and `-720.webp`, inside a CSS iPhone frame (a branded placeholder shows if one is missing).

Capture with the app on its **sample data**: build without `ios/Config/Lumiere.local.xcconfig` (empty `API_BASE_URL`), so no real account or server is involved.

1. Run the Lumiere scheme on an iPhone simulator (light appearance).
2. Open a screen, then `npm run screen -- <name>`: clean 9:41 status bar, saved to `screens-raw/<name>.png` (git-ignored).
3. `npm run screens` turns everything in `screens-raw/` into the two WebP sizes (needs `cwebp`: `brew install webp`).
4. Dark mode: set the simulator to dark (`xcrun simctl ui booted appearance dark`), capture the same screens into `screens-raw/dark/`, run `npm run screens`, and list them in `src/data/screens.js`. A screen without a dark capture falls back to its light one.

| Name | Screen |
|---|---|
| `onboarding` | Register: birthday step |
| `confirm-sign` | This is your sign |
| `welcome-plus` | 7 days of Plus, free |
| `home` | Home |
| `my-reading` | Today's Lumiere post for a sign (Libra) |
| `lumiere-element` | Today's Lumiere post for an element (Fire), behind `my-reading` in Highlights |
| `tarot` | A reader's pick-a-card spread on Home |
| `birth-chart` | You › Your birth chart |
| `timing` | You › Birth chart › Timing › Today (behind `birth-chart` in Highlights) |
| `matrix` | Birth chart › Matrix |
| `match` | Home › Check your match: the overview |
| `match-mahabote` | The same match › မဟာဘုတ် tab |
| `match-matrix` | The same match › Matrix tab (behind `match` in Highlights) |
| `games` | Home › Play: a Who am I? table |
| `readers` | Search › readers |
| `reader-profile` | A reader's profile |
| `personal-reading` | Confirm a personal reading |
| `booking` | Reader › See times |
| `messages` | A message thread |
| `credits` | You › Credits |
