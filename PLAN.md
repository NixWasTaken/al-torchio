# Al Torchio: build plan (Phase 2, awaiting approval)

Decisions already made (18 Dec 2026):
- Updates: **owner edits via a web editor** (Decap-style CMS at `/admin`)
- Booking: **phone + WhatsApp**
- The reference's events slot becomes **Asporto**
- Photos: **placeholders for now**, real photos later

## Stack
- **Astro** (static output) + TypeScript, no UI framework. Motion in small
  vanilla modules, the same way the reference does it: rAF scroll progress,
  IntersectionObserver, Web Animations, CSS. **No GSAP, no Lenis, native scroll**
  (the reference uses neither).
- **i18n:** `/` Italian (default), `/en/`, `/de/` as real pages, with `hreflang`,
  per-language `<title>`, meta, OG and JSON-LD.
- **Data:** `src/data/menu.json`, `hours.json` (weekly hours + closures),
  `asporto.json`, `site.json` (phone, WhatsApp, address, P.IVA), editable through
  the CMS. The menu PDF is generated from `menu.json` at build time.
- **Media:** `astro:assets`/sharp → AVIF + WebP + `srcset`, lazy loading. Hero
  video via ffmpeg → H.264 MP4 + VP9 WebM, < 3 MB, AVIF/JPEG poster.
- **Fonts:** self-hosted woff2 (latin + latin-ext), preloaded.
- **Map:** custom SVG line-drawing of Strigno from OpenStreetMap data (ODbL
  credit), linking to Google Maps. No embed, no third-party requests, no tracking.
- **SEO:** Restaurant JSON-LD, sitemap, robots, local keywords.
- **Open/closed:** computed in the browser for Europe/Rome from `hours.json`,
  with a static fallback.
- **Hosting:** Netlify (static + CMS). `/reference` and `/research` are never deployed.
- **QA:** Playwright side-by-side vs. reference at 1440/390, link check, unit
  tests for the hours logic, Lighthouse mobile ≥ 90 in every category.

## Section map
| # | Section | Notes |
|---|---|---|
| 0 | Loader | ≤ 1.2 s, once per session: line drawing of an old *torchio*, curved curtain lift |
| 1 | Hero | video, "Pizzeria e ristorante a Strigno", huge "AL TORCHIO" (2 lines on phones), letters fall like flour on scroll, "Scorri", "Via G. Marconi 11 · Strigno". Nav: Pizze · Cucina · Il locale · Asporto · Dove siamo · IT/EN/DE · Chiama · Prenota |
| 2 | Regole della casa | 3 short rules, photo/video cards, square → circle |
| 3 | Owner quote + stats | mosto band, 3 inline photo pills, ink-in on scroll, count-up stats |
| 4 | Strip | 7 pizza/ingredient shots, slow drift, swipe on phones (also used as the cursor trail over the menu) |
| 5 | Pizze | tabs Classiche · Speciali · Bianche · Senza glutine; Pizza / Ingredienti / Prezzo; gliding pill + animated filter; "Scarica il menu (PDF)" |
| 6 | La cucina | scroll-stack photos + list (tortelli del giorno, pescatora, fritto misto, tagliata, dolci), lunch note |
| 7 | Il locale | pinned title, drifting real photos (shorter than the reference) |
| 8 | Asporto | polenta band: how to order, pick-up times, notes |
| 9 | Dove siamo + footer | address + map, phone, WhatsApp, Instagram, hours with today highlighted, live status, P.IVA, privacy, cookie, credits, giant wordmark |

## Fonts & palette
- **Instrument Serif** (display) + **Inter** (UI): the reference's own fonts, both SIL OFL, free.
- Mosto `#3b1f1a` (theme) · Farina `#f6efdc` · Polenta `#efd57c` · Pomodoro `#c23b22`
  (accent only) · Ink `#1c1714` · Muted `#675d56` · White. All text pairs pass AA
  (farina/mosto 13.1, muted/white 6.4, mosto/polenta 10.4, pomodoro/white 5.3).

## Assets
- **Real:** none yet (Instagram 429; Google/Tripadvisor galleries not viewable here).
- **Stock (Pexels, previewed):** kneading videos 8190079, 8190714, 5694294; flour
  photos 5403020, 36244833; hands shaping 34413653; flames 5659688 *only if a
  wood-fired oven is confirmed*. Landscape: Lagorai panorama (Wikimedia, CC BY-SA).
- **Missing → placeholders:** logo, exterior, dining room ×4–6, outdoor tables ×2,
  oven, 7 pizzas, tortelli, tagliata, seafood, dessert, 3 quote pills, menu.

## Deliberate differences from the reference
1. Loader ≤ 1.2 s, once per session (reference: 3.7–5 s), for LCP and hungry people.
2. No sound button and no audio that starts on first click (WCAG 1.4.2).
3. Native cursor; the reference's wine-glass cursor goes, the photo trail stays.
4. A compact header with "Chiama" appears on scroll-up after the hero.
5. A visible photo strip (the reference only has the hover trail).
6. Three languages as separate URLs (SEO), not a JavaScript text swap.
7. Muted text darkened to pass AA.
8. "Il locale" is shorter, and photos never cover the title on phones.
9. AVIF/WebP + srcset, MP4 + WebM (the reference ships JPEG + MP4 only).
