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
| `public/favicon.svg`, `favicon-32.png`, `apple-touch-icon.png` | Icons, made by `tools/make-icons.mjs` from the restaurant's logo in `brand.json` ("alT" on olive for the tab, the whole logo for phones) | the restaurant's logo, arranged by this project | — |
| `src/data/brand.json`, `public/brand/contour-*.webp` | Al Torchio's handwritten "alTorchio" logo, the motto "good food \| good mood", the olive `#998d66` and the contour-line corners, extracted as vectors from the cover of the official menu PDF by `tools/make-brand.py` | the restaurant's own branding, from its official QR-code menu PDF (received 18/12/2026) | the restaurant's own; used for its site only |
| `public/og/og-*.jpg` | Share cards in the menu-cover look, made by `tools/make-og.mjs` from `brand.json` | this project, with the restaurant's logo | — |

## E. Stand-ins in the 16 slots that must become real photos

Added 18 Dec 2026 at the owner's request ("don't leave things blank"). Each one is a
Pexels stock photo shown with a visible **"Foto provvisoria"** tag, and its alt
text says it's a temporary stock photo, not the restaurant. Replace each one with
Al Torchio's own photo (see README → "Replacing a placeholder"). The "Il forno" slot
became "Il banco della pizza": no oven is shown until the wood-fired oven is confirmed.
The first pick for "Una tavolata" (6605273) was dropped because its file metadata says
"All rights reserved".

| File in repo | Slot | Source URL | Author | Status |
|---|---|---|---|---|
| `src/assets/img/provv-sala-tovaglie.jpg` | Regola "Prenota, se puoi" | https://www.pexels.com/photo/cozy-restaurant-interior-with-warm-rustic-lighting-34787904/ | (da verificare) | in use (stand-in) |
| `src/assets/img/provv-pizza-margherita.jpg` | Strip: Margherita | https://www.pexels.com/photo/pizza-on-a-wooden-table-16890470/ | Rene Strgar (EXIF) | in use (stand-in) |
| `src/assets/img/provv-pizza-crudo-rucola.jpg` | Strip: Torchio, a sorpresa | https://www.pexels.com/photo/delicious-italian-pizza-with-prosciutto-and-arugula-29807155/ | Valeria Boltneva | in use (stand-in) |
| `src/assets/img/provv-cozze.jpg` | Cucina: cozze e gamberoni alla marinara | https://www.pexels.com/photo/bowl-of-mussels-in-rich-tomato-sauce-39022513/ | (da verificare) | in use (stand-in; replaced the tortelli photo, as tortelli aren't on the official menu) |
| `src/assets/img/provv-pescatora.jpg` | Cucina: spaghetti alla pescatora | https://www.pexels.com/photo/close-up-shot-of-a-seafood-pasta-13322666/ | (da verificare) | in use (stand-in) |
| `src/assets/img/provv-fritto.jpg` | Cucina: fritto misto | https://www.pexels.com/photo/tasty-fried-calamari-on-plate-27565825/ | (da verificare) | in use (stand-in) |
| `src/assets/img/provv-tagliata.jpg` | Cucina: tagliata | https://www.pexels.com/photo/delicious-grilled-steak-with-fresh-salad-34170688/ | (da verificare) | in use (stand-in) |
| `src/assets/img/provv-tiramisu.jpg` | Cucina: tiramisù | https://www.pexels.com/photo/a-piece-of-tiramisu-on-a-plate-27305272/ | Valeria Boltneva | in use (stand-in) |
| `src/assets/img/provv-sala-sera.jpg` | Il locale: la sala la sera | https://www.pexels.com/photo/elegant-restaurant-table-setting-with-warm-lighting-32738698/ | (da verificare) | in use (stand-in) |
| `src/assets/img/provv-tavoli-aperto.jpg` | Il locale: tavoli all’aperto | https://www.pexels.com/photo/tables-on-restaurant-terrace-18823960/ | (da verificare) | in use (stand-in) |
| `src/assets/img/provv-banco-pizza.jpg` | Il locale: il banco della pizza | https://www.pexels.com/photo/a-person-sprinkling-flour-on-the-pizza-dough-6937410/ | (da verificare) | in use (stand-in) |
| `src/assets/img/provv-ingresso.jpg` | Il locale: l’ingresso | https://www.pexels.com/photo/cozy-evening-dining-in-italian-restaurant-35133248/ | Çağla Sara Çalışal (EXIF) | in use (stand-in) |
| `src/assets/img/provv-pizzaiolo.jpg` | Il locale: il pizzaiolo | https://www.pexels.com/photo/chef-preparing-dough-for-pizza-20483146/ | Cansu Hangul (EXIF) | in use (stand-in) |
| `src/assets/img/provv-tavolata.jpg` | Il locale: una tavolata | https://www.pexels.com/photo/people-sharing-a-pizza-9543813/ | Mikhail Nilov | in use (stand-in) |
| `src/assets/img/provv-bancone.jpg` | Il locale: il bancone | https://www.pexels.com/photo/bottles-and-containers-on-the-bar-14076428/ | Necip Duman (EXIF) | in use (stand-in) |
| `src/assets/img/provv-via-sera.jpg` | Il locale: Via Marconi la sera | https://www.pexels.com/photo/charming-snowy-village-street-in-winter-night-35636923/ | (da verificare) | in use (stand-in) |
