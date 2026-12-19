# Al Torchio · website

Ristorante Pizzeria Al Torchio, Via G. Marconi 11, Strigno (Castel Ivano, TN).
Static site built with [Astro](https://astro.build), in Italian (`/`), English (`/en/`) and German (`/de/`).

## Run it

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # → dist/
npm test           # opening-hours logic
```

QA tools (need the Playwright that ships with the dev container):

```bash
node tools/serve.cjs 4322                          # dist/ with brotli + cache headers, like Netlify
node tools/qa.cjs http://127.0.0.1:4322 .tmp/qa    # links, filters, languages, open/closed, menu, a11y
node tools/shoot.cjs http://127.0.0.1:4322/ .tmp/shots 1440,390
```

## Where things live

| What | File |
|---|---|
| Pizzas, kitchen dishes, prices | `src/data/menu.json` |
| Opening hours, lunch, holiday closures | `src/data/hours.json` |
| Takeaway steps and notes | `src/data/asporto.json` |
| Phone, WhatsApp, Instagram, company data (P.IVA), stats, owner quote approval | `src/data/site.json` |
| Interface copy in 3 languages | `src/i18n/ui.ts` |
| Sections | `src/components/*.astro` |
| Motion (scroll, reveals, filter, hero logo fall…) | `src/scripts/*.ts` |
| Styles and design tokens (palette below) | `src/styles/global.css` |
| Logo, motto, brand olive (vectors from the menu cover) | `src/data/brand.json`, `public/brand/` |
| Photos (optimised to AVIF/WebP at build) | `src/assets/img/` |
| Hero and card videos | `public/video/` |
| Asset sources and licences | `assets/CREDITS.md` |
| Design reference analysis (never deployed) | `reference/NOTES.md` |
| Research on the restaurant | `research/PIZZERIA.md` |

### Brand

The look follows the restaurant's own menu: the handwritten **alTorchio** logo with
**good food | good mood**, its olive and the contour lines on the cover. The logo is
vector path data (`src/data/brand.json`), drawn once per page by `BrandSprite.astro`
and reused by `Logo.astro`; it scales and takes the text colour.

| Token | Hex | Use |
|---|---|---|
| `--oliva` | `#998d66` | the menu's olive: intro, share cards, icons |
| `--polenta` | `#efd57c` | the takeaway band's yellow (kept from the first design), dark olive text |
| `--scuro` | `#322e20` | deep olive for dark bands, the footer and the bars |
| `--oliva-chiara` | `#cdbf8c` | highlights on dark (map street and pin, text selection) |
| `--farina` | `#f6efdc` | cream text on dark |
| `--pomodoro` | `#c23b22` | [DA CONFERMARE] markers only |

White on the olive is 3.3:1, so it is only used for the logo; text on olive is `#1f1c12`.
The menu's own typefaces (a script and a geometric sans) aren't free to self-host, so the
site keeps Instrument Serif and Inter. If the logo changes, export the new menu cover and
rerun the commands below (the contour images in `public/brand/` are fixed crops):

```bash
pdftocairo -svg -f 1 -l 1 menu.pdf cover.svg
python3 -I tools/make-brand.py cover.svg   # → src/data/brand.json (logo + motto)
node tools/make-og.mjs                     # → public/og/og-{it,en,de}.jpg
```

### [DA CONFERMARE]

Every fact in the data files has `"confirmed": false|true`. While it's false, the
site shows a small **[DA CONFERMARE]** marker next to it. Set it to true (or
switch "Confermato" on in the editor) once the restaurant has confirmed it.
Photo slots that must be real show a marked placeholder until a photo is added.

### Replacing a placeholder with a real photo

1. Put the photo in `src/assets/img/` (e.g. `sala-sera.jpg`, long side about 2000 px).
2. In the component, swap `<Ph … label="…" />` for
   `<Photo name="sala-sera" alt="Descrizione in italiano" sizes="…" />`.
3. Add a row to `assets/CREDITS.md`.

## Editing without code (owner)

`/admin` runs [Decap CMS](https://decapcms.org) in Italian, with forms for the
menu, hours and closures, takeaway, contacts, P.IVA and the stats. Saving
commits to the repository, and Netlify rebuilds the site in about a minute.
The downloadable menu is the restaurant's own PDF (`public/menu/menu-al-torchio.pdf`,
compressed from 9.7 MB to 2 MB with Ghostscript). When the menu changes, upload the
new PDF in `/admin` → Menu, and update prices there too: the web menu reads `menu.json`.

Setup on Netlify (once): connect the Git repository, enable **Identity** with
registration "Invite only", enable **Git Gateway**, then invite the owner's e-mail.
If Netlify Identity isn't available on the account, switch `backend` in
`public/admin/config.yml` to `github` (the owner then signs in with a GitHub account).

## Deploy

Netlify reads `netlify.toml` (build `npm run build`, publish `dist`). Set the
environment variable `SITE_URL` to the final domain (e.g.
`https://www.altorchio.it`), which canonical URLs, hreflang, the sitemap and
JSON-LD use. Until then they point to `https://altorchio-strigno.netlify.app`.

## Privacy by design

No cookies, no analytics, no embeds, no third-party requests: fonts, images,
video and the map are all served by the site. The map is a static SVG drawn
from OpenStreetMap data and links to Google Maps. The only browser storage is
a `sessionStorage` flag so the intro plays once per visit. The privacy and
cookie pages describe exactly this.
