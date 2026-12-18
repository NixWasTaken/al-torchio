# Reference teardown: Café Troebel (cafetroebel.estrela.studio)

Analysis only. Nothing in `/reference` ships. The source, images, video and copy
belong to Estrela Studio. Captured 18 Dec 2026 with Playwright (Chromium).

**What's in this folder**

| Path | What |
|---|---|
| `screens/full-{1440,1024,390}.png` | Full-page screenshots (static state; pinned and scroll-driven sections show their starting frame) |
| `screens/fold-*.png` | First viewport at each width |
| `motion/filmstrip-{1440,1024,390}/` | A viewport screenshot every half-screen of scroll. **The best record of the real rhythm.** |
| `motion/scroll-{1440,390}.webm` | Continuous scroll recordings for timing |
| `sections/{1440,1024,390}/` | Each section on its own at 2× (hero scroll stages, quote inked in, kitchen stack steps, space drift steps) |
| `states/1440/`, `states/390/`, `states/loader/` | Hovers, language switch, tabs mid-transition, cursor ripple, wine pop-up, toast, mobile menu opening, loader frames |
| `source/` | Raw HTML; `source/extracted/` has the inline CSS, JS and markup split out |
| `recon.json` | Computed type samples, section metrics, hosts, media list |
| `tools/` | The capture scripts |

---

## 1. How it's built

- **One hand-written HTML file** (135 KB): one inline `<style>` (38 KB) and
  two inline `<script>`s (69 KB + 2 KB). No framework, no build step.
- **No animation or scroll libraries.** No GSAP, ScrollTrigger, Lenis or
  Locomotive, and no smooth-scroll hijacking. Scrolling is **native**.
  `html { scroll-behavior: smooth }` handles anchor jumps only.
- Every effect uses one of four tools:
  1. **rAF-throttled `scroll` listeners** that map scroll position to a
     0→1 progress value and write `transform` / `filter` / `clip-path` inline
     (hero letters, quote ink-in, kitchen stack, space drift, curved tops).
  2. **IntersectionObserver** that adds an `.in` class, with CSS transitions
     doing the rest (title word-rise, eyebrow tracking, stat count-up,
     touch "in-view" shapes).
  3. **Web Animations API** for one-off choreography (tab filter, cursor
     ripple, wine pop-up, loader curtain).
  4. Plain **CSS transitions and keyframes** (hovers, mobile menu, toast,
     sound bars).
- Every effect checks `prefers-reduced-motion` and either drops out or
  lands on its final state.
- Self-hosted: everything comes from one origin. Fonts are self-hosted woff2
  files, so there are no Google requests.
- Hero video: a single `hero.mp4` (2.39 MB) with a JPEG poster (128 KB). No
  WebM. The second video, `bottles.mp4`, is 2.8 MB.
- 34 unique images, lazy-loaded JPEGs (no AVIF/WebP, no `srcset`).

## 2. Fonts: both free, nothing to license

| Role | Family | Weights / styles used | License | Source |
|---|---|---|---|---|
| Display / serif | **Instrument Serif** (Rodrigo Fuenzalida, Jordan Egstad) | 400 roman, 400 italic | SIL OFL 1.1 | Google Fonts |
| Text / UI | **Inter** (Rasmus Andersson) | 400, 500 (variable range `400 500`) | SIL OFL 1.1 | Google Fonts / rsms.me |

Both are open-source, so **there's nothing to buy**. The reference
self-hosts latin + latin-ext subsets and preloads the two latin files.

## 3. Type scale

CSS values first, then measured px at 1440 / 1024 / 390.

| Token | CSS | 1440 | 1024 | 390 |
|---|---|---|---|---|
| Hero wordmark (H1) | Instrument Serif 400, uppercase, `line-height .82`, `letter-spacing -.02em`; **size fitted by JS** so the letter ink spans the gutters exactly, capped at 34% of hero height | 274 px | 194 px | 113 px (2 lines) |
| Footer wordmark | serif 400, uppercase, `.9`, `-.03em`, fitted to full width by JS | 283 px | 200 px | 74 px |
| Display H2, "statement" | `clamp(44px, 12.5vw, 220px)/.92`, `-.02em` (house rules) | 180 | 128 | 49 |
| Display H2, pinned | `clamp(52px, 10vw, 180px)/1.02`, `-.02em` (the space) | 144 | 102 | 52 |
| Section H2 | `clamp(40px, 6vw, 88px)/.95`, `-.01em` | 86 | 61 | 40 |
| Owner quote | `clamp(40px, 6.2vw, 120px)/1.02`, `-.015em`, `text-wrap: balance`, centred | 89 | 63 | 40 |
| Stat numbers | `clamp(40px, 4.4vw, 80px)/1` | 63 | 45 | 40 |
| Card title H3 | serif 28/1.1 | 28 | 28 | 28 |
| Event date | serif 32/1 | 32 | | |
| Event title, visit "big" | serif 26/1.1–1.15 | 26 | | |
| List name (wine) | serif 24/1.1 | 24 | | |
| Dish name | serif 20/1.2 | 20 | | |
| Hero statement | Inter 400 `clamp(18px, 1.8vw, 24px)/1.25`, `max-width 30ch` | 24 | 18.4 | 18 |
| Body | Inter 400 14/1.45 | 14 | 14 | 14 |
| Nav | Inter 400 13/1.3 | 13 | 13 | 13 |
| Small / footer base | Inter 12/1.45 | 12 | | |
| Tabs / buttons | Inter 500 12–13 | 12 | | |
| Eyebrow / labels | Inter 500 11/1, uppercase, `letter-spacing .08em` (table head `.06em`, scroll cue `.14em`, loader name `.14em`) | 11 | 11 | 11 |

The type does two things at once. It's **all serif at display sizes**, with
tight negative tracking and line-height under 1. It's **tiny, quiet Inter**
for everything functional: 11–14 px, lots of uppercase micro-labels. The
contrast between the 274 px wordmark and the 11 px labels is the
"confident" feel. There's only one weight of serif and two of sans, and no bold anywhere.

## 4. Colour

| Token | Hex | Use |
|---|---|---|
| `--roast` (theme colour) | **#42251d** | Dark sections: hero, quote band, footer, loader, mobile menu, `meta theme-color`, `html` background (no white flash on overscroll) |
| `--butter` | **#f0e89f** | Text on roast; events section background |
| `--orange` | #fb4d00 | Defined as a theme, **not used** on the page |
| `--blue` | #d2e8ff | Defined as a theme, **not used** |
| `--bg` | #ffffff | Default section background |
| `--ink` | #1a1a1a | Text on white |
| `--muted` | #7a7a7a (white) · #c2a98a (roast) · #6e5140 (butter) | Secondary text |
| `--line` | #e4e4e2 (white) · rgba(240,232,159,.16) (roast) · rgba(66,37,29,.2) (butter) | Hairlines |
| `--ph` | #f0f0ee / #4d2d24 / #e6dc8c | Image placeholder fill |
| Hero shade | `linear-gradient(180deg, rgba(66,37,29,.6) 0%, .5 40%, .45 60%, .85 100%)` | Over the hero video |

Themes are just **custom-property swaps on a section class**
(`.theme-dark`, `.theme-butter`); every component reads `var(--bg)`,
`var(--ink)`, `var(--muted)`, `var(--line)`, `var(--accent)`.

Sequence down the page: roast → **white** → roast → white → white → white →
**butter** → roast. The dark/butter sections rise over the one before with a
curved top edge.

Contrast (WCAG):

| Pair | Ratio | |
|---|---|---|
| butter on roast | 11.06 | ✅ AAA |
| #c2a98a muted on roast | 6.17 | ✅ AA |
| #1a1a1a on white | 17.4 | ✅ |
| **#7a7a7a muted on white** | **4.29** | ❌ fails AA for 11–14 px text. **Darken for ours.** |
| #6e5140 on butter | 5.75 | ✅ AA |
| roast on orange #fb4d00 | 4.07 | ❌ for small text |

## 5. Grid, spacing, radii, images

- **Gutter:** `--gutter: clamp(16px, 2.5vw, 32px)`. Used for side padding *and*
  every grid gap.
- **Section padding:** `clamp(64px, 10vw, 140px)` top and bottom, gutter sides
  (140 / 102 / 64 px measured).
- **Section head:** grid `1fr 3fr` (label left, title right), bottom margin
  `clamp(40px, 6vw, 80px)`; some heads are `display:block` (label above a
  full-width title).
- **Grids** (all fractional, no 12-column system):
  - nav `2fr 1fr 2fr 2fr 1fr` → phone `1fr auto 1fr`
  - hero middle row `2fr 1fr 4fr 1fr`
  - house rules: 2 equal columns
  - wine row `3fr 2fr 2fr 1fr 1fr` → phone `1fr auto auto` (hides grape, region)
  - kitchen: photo column fitted to a 4:5 frame (`--photo-cols`), menu `1fr`
  - dish row `1fr auto 3.2em` (name · details · price aligned)
  - event row `1fr 3fr 2fr 1fr`
  - visit info 3 columns; footer `1fr 3fr` then a 3-column link grid
- **One breakpoint: 860px.** Plus `(hover: none)` and `(hover: hover) and
  (pointer: fine)` for touch vs. mouse behaviour.
- **Radii:** images are **square-cornered (0)** at rest. Pills are `999px`
  (tabs, buttons, sound button, quote pills). Hover rounds images into a circle (`50%`) or a
  pill fitted to the photo's aspect (`--rx / --ry`). Cursor-trail cards use
  `.2rem`, the toast `6px`.
- **Cropping:** always `object-fit: cover`, with `object-position` hand-tuned
  per photo (e.g. `50% 30%` to keep faces). House-rule cards are **1:1**,
  kitchen frame **4:5** (3:4 photos), gallery photos at natural aspect
  (mostly portrait). The quote pills are `2.1em × .82em`, sized in em so they
  scale with the type. The photography is all candid, warm, flash-lit, people
  and hands, never plated-food stock.

## 6. Section by section

### 0 · Loader (~3.7 s + 1.2 s lift)
- **Layout:** full-screen roast, centred line drawing (canal houses + a man
  with a glass, crayon-textured PNGs in SVG), letter-spaced name below.
- **Motion:** the three houses rise one after another behind an
  `feTurbulence` rough-edged mask (`easeOutCubic`, 1100 ms each, 220 ms
  stagger); the road sweeps in (900 ms); the man wobbles on a sine sway.
  Minimum 3.7 s (0.9 s with reduced motion), maximum 6 s wait for `load`.
- **Exit:** the curtain lifts with its **bottom edge bowed upwards**, flattening as
  it rises: 1200 ms, `easeInOutCubic`, bow 120 px desktop / 60 px phone.
  The drawing rides up and fades within about 0.3 s.
- Forces scroll to the top and strips any `#hash` on load.
- 📝 *For us:* 3.7 s is long for a pizzeria someone wants to call, and it
  hurts Lighthouse (LCP). See the Phase 2 plan.

### 1 · Hero (pinned 1 extra screen)
- **Layout:** `100vh` (`100svh` on phones), video full-bleed with a roast
  gradient shade. Nav row on top (see below). A middle row with a small two-line
  tag left ("Natural wine bar / in the Jordaan"), a 24 px statement in
  column 3 ("Low-intervention wines, small plates and long evenings…") and
  a "Wine list →" link at the right. **Giant uppercase serif wordmark** at
  `bottom: 12vh`, one line on desktop, two lines on phones. "SCROLL ↓" cue at
  the bottom centre with a 1.6 s nudge loop.
- **Nav:** name left, circled monogram ("ct" italic serif, 40 px circle, 1.5 px
  border), anchor links in two stacked groups, then `EN / NL` toggle,
  "Find us", "Menu" (phone only). 13 px Inter. Hover = `opacity .55`.
  Nav is **not sticky**: it scrolls away with the hero.
- **Motion:** `.hero-pin` is `100vh + 100vh` tall and the hero is
  `position: sticky`. Over 85% of a screen of scroll, **each letter of the
  wordmark falls out of the frame** with its own random delay (0–0.45),
  a gravity curve (`k²`), a random tip (±22°) and blur rising to 2.5 px.
  The video blurs to 6 px (4 px phones) like "sediment settling". The
  scroll cue fades out over the first 160 px.
- 📝 This is the signature moment. For Al Torchio the same mechanic could
  read as **flour settling** or **embers dropping**.

### 2 · House rules: "Come as you are" (white)
- **Layout:** small eyebrow, then a full-width 180 px serif title. Two equal
  cards: a 1:1 image or video, serif 28 px title, 14 px muted paragraph (48ch).
  Phone: one column. (The code and translations hold a third rule, "No
  dress code", that isn't in the markup: the live page shows **2 rules**.)
- **Copy tone:** short, warm, a bit cheeky. "Everything's for sharing" /
  "Pour decisions welcome".
- **Interactions:** hover softens the square into a **circle** (`border-radius 0 →
  50%`, 700 ms `cubic-bezier(.22,1,.36,1)`) while the photo zooms 1.06
  (800 ms). On touch screens the card turns circular while it crosses a thin
  band in the middle of the screen (`rootMargin -42% 0 -42% 0`).
- **Curved top:** a 60 px SVG dome (30 px on phones) that flattens to a straight
  edge as the section scrolls up (quadratic curve driven by scroll).

### 3 · Owner quote + stats (roast band, curved top)
- **Layout:** centred eyebrow `[ Prinsengracht 158 · Jordaan ]`, a huge
  centred serif quote (`text-wrap: balance`) with **3 photo "pills" set
  inline** in the sentence (2.1em × .82em, fully rounded), "The owner, Café
  Troebel" eyebrow, then a hairline and **3 stats** in a row (serif number +
  12–13 px two-line label). `min-height: 100vh`.
- **Motion:** scroll-linked **ink-in**. Words start at 14% opacity and darken
  one by one (3 words fade at once). Each pill opens from a centre slit
  (`clip-path: inset(0 50% 0 50% round 999px)` → `inset(0)`) while its photo
  scales 1.4 → 1. It runs from the quote's top at 85% of the viewport to its
  bottom at 55%. Stats slide up 16 px and fade (700 ms, 100 ms stagger),
  and **numbers count up** over 1400 ms with an ease-out cubic.
- Pill hover: photo zooms 1.12 (600 ms).

### 4 · Wine list (white)
- **Layout:** `1fr 3fr` head ("On the list this week" / "Pouring now"), pill
  **filter tabs** (All · Sparkling · White · Orange · Red), then a table
  with a 1 px ink top rule. Head row in 11 px uppercase muted
  (Wine / Grape / Region / Glass / Bottle). Rows: serif 24 px name,
  14 px details, tabular-nums prices right-aligned, 18 px vertical padding, hairline
  separators. Footer line: eyebrow note left, "Download full list (PDF) →" right.
- **Filter motion:**
  1. A single dark **pill glides** to the chosen tab (500 ms
     `cubic-bezier(.22,1,.36,1)` on transform, width and height). Tab text
     colour crossfades in 350 ms.
  2. Current rows fade out and lift 6 px (160 ms ease-in).
  3. After 170 ms the list's **height animates** from old to new (380 ms).
  4. New rows **rise 10 px and fade in, staggered 35 ms** (420 ms).
- **Cursor trail (desktop):** 7 bottle photos (15 × 20 rem portrait cards,
  .2rem radius) **spawn every 45 px of mouse travel**, scale in from 0 at a
  lagging point, then drift past the cursor and fade out (1600 ms total;
  `power1.out` then `power4.out`; image zooms 2 → 1 in 400 ms). When the
  mouse rests 140 ms, the last bottle glides under the cursor and stays.
- **Click / tap a row:** its bottle **pops up** with a little overshoot
  (`scale .72 → 1.05 → 1`, `rotate -3° → 1° → 0`, 520 ms). On phones it pops
  above the row.
- 📝 **About the brief's "strip of bottle photos":** the reference has **no
  visible strip**. The 7 bottle photos only appear as this cursor trail
  and the tap pop-up. See the Phase 2 question.

### 5 · Kitchen (white)
- **Layout:** two columns. Left: **one fixed 4:5 photo frame** that sticks at
  12vh. Right: sticky copy with eyebrow, H2 "Something to share", then a dish
  list (serif 20 px name · 13 px muted details right-aligned · tabular price),
  then a small eyebrow note ("Snacks until 21:00 · menu changes with the
  seasons"). On phones the copy comes **first**, photos after.
- **Motion:** a **scroll stack**. Each next photo slides up from below into the
  frame (`translateY 100% → 0`, smoothstep) over 70vh of scroll (62vh phones).
  The ones underneath scale down 5% per card on top and dim (brightness −12%,
  capped at 2 cards).

### 6 · The space: "On the corner, by the canal" (white, 540vh / 735vh phones)
- **Layout:** centred eyebrow, a 144 px serif title and a short caption,
  **pinned** in the middle of the screen (`position: sticky`) for about five screens.
- **Motion:** 14 photos are absolutely positioned (top in vh, left and width in vw;
  separate phone positions) and **drift up over the title at different
  speeds** (each `translateY(-scroll × speed)`, speed −0.08…+0.18, 0.4×
  on phones). The effect is parallax-collage. Hover rounds each photo into a pill
  fitted to its aspect, with a 1.06 zoom. On touch, the pill shape appears in
  the middle band.
- 📝 On phones the photos often sit over the title text, and it's long.

### 7 · Events: "Coming up" (butter, curved top)
- **Layout:** `1fr 3fr` head, then rows `1fr 3fr 2fr 1fr`: serif date
  (32 px, "14.10"), serif title (26 px), eyebrow type ("Tasting · 6 wines"),
  "Book →". The first row has an ink top rule.
- **Hover:** row slides right 12 px (padding-left, 200 ms).
- Click shows a **toast** ("Nothing to book (yet)…", the concept disclaimer):
  a white card bottom-right, slides in 24 px (600 ms), auto-hides after 7 s.

### 8 · Footer = Visit (roast, `min-height 100vh`)
- **Layout:** `1fr 3fr`: eyebrow "Visit us" + H2 "Come by", then 3 columns
  (Address · Contact · Opening hours as a dotted-line list). Hairline, then a
  3-column link grid (Menu / Follow / Language), then a **full-width giant
  wordmark** fitted to the width, then a base row (© · disclaimer · concept
  credit · "Drink slowly").
- No map embed, no live "open now" status. Hours are static.

### Global
- **Title reveals:** every H2 (and card H3) is split into words; each word
  **rises out of a mask** from `translateY(110%) rotate(5deg)` with a 6 px blur
  to 0. Transform 1000 ms `cubic-bezier(.22,1,.36,1)`, blur 900 ms, opacity
  600 ms, **60 ms stagger per word**. Triggered by IO (`threshold .2`,
  `rootMargin 0 0 -12% 0`).
- **Eyebrows:** fade in while `letter-spacing` tightens **.32em → .08em**
  (opacity 800 ms, tracking 1200 ms).
- **Mobile menu:** full-screen roast overlay, **clip-path wipe down**
  (`inset(0 0 100% 0)` → `inset(0)`, 450 ms). Links are serif
  `clamp(44px, 13vw, 64px)`, rising 18 px with a 50 ms stagger (600 ms). Top row
  has the name and "Close"; the bottom row has the address eyebrow and the language toggle.
  Escape closes it; focus moves to Close and back to Menu; body scroll is locked.
- **Language toggle:** the EN source is kept in `data-en`; NL strings come from a
  dictionary keyed by the English HTML. The choice persists in `localStorage`;
  `<html lang>` and `<title>` update. Underlined active state (`text-underline-offset 4px`).
- **Cursor:** a hand-drawn **wine-glass cursor** trails the pointer (lerp 0.2),
  tilts with velocity, the wine sloshes on a spring, it **splashes drops** when
  whipped, grows 1.45× over clickables, and recolours according to what's
  underneath (photo / roast / butter / white). Desktop only.
- **"Play the bar" sound button** (fixed, bottom right, roast pill with EQ
  bars): a Web Audio–synthesised Amsterdam street soundscape. **It starts on
  the first click anywhere on the page** unless the visitor turned it off.
- **Video handling:** autoplay muted, paused for reduced motion, kicked again on
  load, touch and visibility change.

## 7. Motion catalogue

| Name | Value |
|---|---|
| **Signature ease** | `cubic-bezier(.22, 1, .36, 1)` (an "expo/quint out": fast start, long soft landing). Used for nearly every transition. |
| Drift / settle | `cubic-bezier(.16, 1, .3, 1)` (≈ GSAP `power4.out`) |
| Light ease | `cubic-bezier(.25, .46, .45, .94)` (≈ `power1.out`) |
| Scroll-linked progress | smoothstep `t²(3−2t)`; gravity `k²`; count-up `1−(1−k)³` |
| Curtain | `easeInOutCubic`, 1200 ms |
| Title word rise | 1000 ms + 60 ms/word stagger; blur 900 ms; opacity 600 ms |
| Eyebrow tracking | 1200 ms (.32em → .08em) |
| Stat slide-in | 700 ms ease, +100 ms per item |
| Count-up | 1400 ms |
| Image hover (shape) | radius 700 ms; zoom 800 ms, scale 1.06 |
| Tab pill glide | 500 ms |
| List filter | out 160 ms ease-in → height 380 ms → in 420 ms, +35 ms per row |
| Mobile menu | wipe 450 ms; links 600 ms, +50 ms stagger |
| Pop-up | 520 ms with overshoot |
| Toast | 600 ms in; auto-hide 7 s |
| Nav hover | opacity .55, instant |
| Scroll cue nudge | 1.6 s ease-in-out loop, 5 px |
| Reduced motion | every effect off or at its end state; videos paused; loader 0.9 s fade |

## 8. Accessibility & performance notes

What it does well: reduced-motion everywhere, `aria-pressed` tabs, a
`focus-visible` ring on tabs, `role="group"` + label on the language toggle,
menu focus handling + Escape, real `<h1>`/`<h2>` structure, alt text on content
images, `aria-hidden` on decorative layers.

What we should do better:
- `#7a7a7a` body-muted on white fails AA (4.29:1). Use ≥ #6b6b6b, or warmer.
- No skip link; the mobile menu doesn't trap focus.
- Events are `<a href="#" role="button">`; ours should be real links or buttons.
- **Sound starts on any first click** (WCAG 1.4.2 risk). Don't copy that behaviour.
- The custom cursor and a 3.7 s loader hurt usability and LCP.
- JPEG only, no `srcset`, 2.4 MB MP4 only. We'll do AVIF/WebP + srcset, MP4 + WebM.

## 9. Design tokens (reference values → proposed Al Torchio mapping in the Phase 2 plan)

```css
/* fonts */
--serif: "Instrument Serif", Georgia, serif;   /* 400, 400 italic */
--sans:  "Inter", system-ui, sans-serif;       /* 400, 500 */

/* palette */
--roast:  #42251d;   --butter: #f0e89f;   --orange: #fb4d00;   --blue: #d2e8ff;
--bg: #ffffff;  --ink: #1a1a1a;  --muted: #7a7a7a;  --line: #e4e4e2;  --ph: #f0f0ee;
/* dark theme */  --bg: var(--roast); --ink: var(--butter); --muted: #c2a98a; --line: rgba(240,232,159,.16);
/* butter theme */ --bg: var(--butter); --ink: var(--roast); --muted: #6e5140; --line: rgba(66,37,29,.2);

/* space */
--gutter: clamp(16px, 2.5vw, 32px);
--section-pad: clamp(64px, 10vw, 140px);
--head-gap: clamp(40px, 6vw, 80px);
--breakpoint: 860px;

/* type */
--fs-wordmark: fitted to width (≈ 15–19vw), lh .82, ls -.02em, uppercase;
--fs-display: clamp(44px, 12.5vw, 220px) / .92, -.02em;
--fs-display-pinned: clamp(52px, 10vw, 180px) / 1.02, -.02em;
--fs-h2: clamp(40px, 6vw, 88px) / .95, -.01em;
--fs-quote: clamp(40px, 6.2vw, 120px) / 1.02, -.015em;
--fs-stat: clamp(40px, 4.4vw, 80px) / 1;
--fs-h3: 28px / 1.1;   --fs-list: 24px / 1.1;   --fs-dish: 20px / 1.2;
--fs-lede: clamp(18px, 1.8vw, 24px) / 1.25;
--fs-body: 14px / 1.45;   --fs-nav: 13px / 1.3;   --fs-small: 12px;
--fs-eyebrow: 500 11px / 1, uppercase, .08em;

/* shape */
--radius-img: 0;   --radius-pill: 999px;   --radius-card: .2rem;   --radius-toast: 6px;
--pill-inline: 2.1em × .82em;   --mark: 40px circle, 1.5px border;
--rule: 1px solid var(--line);   --rule-strong: 1px solid var(--ink);

/* motion */
--ease-out: cubic-bezier(.22, 1, .36, 1);
--ease-drift: cubic-bezier(.16, 1, .3, 1);
--ease-light: cubic-bezier(.25, .46, .45, .94);
--dur-xs: 160ms; --dur-s: 350ms; --dur-m: 500ms; --dur-l: 700ms; --dur-xl: 1000ms; --dur-xxl: 1400ms;
--stagger-word: 60ms; --stagger-row: 35ms; --stagger-link: 50ms; --stagger-stat: 100ms;
```
