# Asset credits

Every image, video, map and font on the site, with source, author and licence.
Nothing ships without a row here. The public version is the "Crediti" page
(`/crediti/`, `/en/credits/`, `/de/credits/`).

Status: `in use` = in the build · `needs permission` = customer-owned, ask first ·
`rejected` = previewed, not suitable · `placeholder` = slot waiting for a real photo

---

## A. Real photos and video of Al Torchio

None yet. Instagram blocks automated visits (HTTP 429), Facebook shows a login
wall, and Google/Tripadvisor galleries were not viewable from the build machine.
**Drop the owner's photos into `assets/source/`**, and they replace the 16
marked placeholders (see section E).

## B. Customer photos: ask before use

| What | Source URL | Owner | Status |
|---|---|---|---|
| Photo titled "menu" (to read the menu, not for the site) | https://www.tripadvisor.com/LocationPhotoDirectLink-g2292116-d5813951-i432704568-Ristorante_Pizzeria_Al_Torchio-Strigno_Province_of_Trento_Trentino_Alto.html | Tripadvisor user | needs permission; not viewed |
| Google Maps / Tripadvisor galleries | listing pages | various | not viewable here; pick favourites in a browser and I'll list them |

## C. Stock in use: Pexels

Pexels License (https://www.pexels.com/license/): free for commercial use, no
attribution required (credited anyway). Used only for ingredients, hands at work
and details, never for the room, the dishes or the pizzas.

| File in repo | Used for | Source URL | Author | Status |
|---|---|---|---|---|
| `public/video/hero-1280.{mp4,webm}`, `hero-540x960.{mp4,webm}`, `src/assets/img/hero-poster*.jpg` | Hero video (10.2 s loop, cut 18–29 s, warm grade) | https://www.pexels.com/video/close-up-of-a-person-kneading-a-dough-8190079/ | Roman Odintsov | in use |
| `public/video/hands-720.{mp4,webm}`, `src/assets/img/hands-poster.jpg` | House rule "Le mani sono ammesse" (square crop) | https://www.pexels.com/video/a-baker-kneading-the-dough-8190714/ | Roman Odintsov (same series; confirm on the page) | in use |
| `src/assets/img/tomatoes.jpg` | Strip, quote pill, menu trail | https://www.pexels.com/photo/tomatoes-on-black-background-17176613/ | Karyna Panchenko | in use |
| `src/assets/img/basil.jpg` | Strip, menu trail | https://www.pexels.com/photo/close-up-of-fresh-basil-leaves-in-garden-35494628/ | **to verify** on the page | in use |
| `src/assets/img/dough-balls.jpg` | Strip, quote pill, menu trail | https://www.pexels.com/photo/fresh-bread-dough-rising-on-baking-racks-36131750/ | VIVO Ken | in use |
| `src/assets/img/olive-oil.jpg` | Strip, menu trail | https://www.pexels.com/photo/person-pouring-olive-oil-5737579/ | Ana Karotkaya (EXIF) | in use |
| `src/assets/img/flour-dust.jpg` | Strip, menu trail | https://www.pexels.com/photo/close-up-of-person-hand-kneading-a-dough-5403020/ | Ricardo Rojas (EXIF) | in use |
| `src/assets/img/flour-dark.jpg` | Menu trail | https://www.pexels.com/photo/dramatic-flour-dusting-in-dark-kitchen-setting-36244833/ | Onur Kaya | in use |
| `src/assets/img/hands-shaping.jpg` | Quote pill, menu trail | https://www.pexels.com/photo/close-up-of-hands-shaping-pizza-dough-in-kitchen-34413653/ | Anhelina Vasylyk | in use |
| `src/assets/img/boots.jpg` | House rule "Scarponi benvenuti" | https://www.pexels.com/photo/close-up-of-hiking-boots-10433248/ | Ron Lach | in use |

Previewed and **rejected**: rolling-pin dough (15735171, video 7172187; misrepresents
pizza stretching), dough outdoors with palm trees (video 3779896), raw stock pizza
(7531434; would pass as theirs), messy kneading (video 4122559), Dolomites hiking
photos (they would misrepresent the Lagorai, which is a different range).
**Not used on purpose:** any stock flames or wood-fired oven, until the oven is confirmed.

## D. Map and fonts

| File | What | Source | Licence |
|---|---|---|---|
| `public/map/strigno.svg`, `src/data/map.json` | Street map of Strigno, rendered by `tools/make-map.py` | © OpenStreetMap contributors, via Overture Maps Foundation release 2026-12-16.0 | ODbL 1.0, attribution shown on the map |
| `public/fonts/instrument-serif-*.woff2` | Display type | Instrument Serif, Rodrigo Fuenzalida & Jordan Egstad (Google Fonts / @fontsource) | SIL OFL 1.1 (`public/fonts/OFL-InstrumentSerif.txt`) |
| `public/fonts/inter-*.woff2` | Text type | Inter, Rasmus Andersson (@fontsource) | SIL OFL 1.1 (`public/fonts/OFL-Inter.txt`) |
| `public/favicon.svg`, `favicon-32.png`, `apple-touch-icon.png`, `public/og/og-*.jpg` | Icons and share cards, made by `tools/make-icons.mjs` from the fonts and hero poster | this project | — |
| Loader press drawing (`src/components/Loader.astro`) | Line drawing of a screw press | drawn for this site | — |

## E. Placeholders waiting for real photos (16)

| Where | Slot |
|---|---|
| House rules | La sala la sera, tavoli apparecchiati |
| Strip (2 of 7) | Pizza Margherita · La pizza della casa |
| La cucina (scroll stack) | Tortelli del giorno · Spaghetti alla pescatora · Fritto misto · Tagliata all’aceto balsamico · Tiramisù |
| Il locale (8) | La sala la sera · I tavoli all’aperto · Il forno · L’ingresso su Via Marconi · Il pizzaiolo al lavoro · Una tavolata · Il bancone · Via Marconi, la sera |
