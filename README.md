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
| Motion (scroll, reveals, filter, cursor trail…) | `src/scripts/*.ts` |
| Styles and design tokens | `src/styles/global.css` |
| Photos (optimised to AVIF/WebP at build) | `src/assets/img/` |
| Hero and card videos | `public/video/` |
| Asset sources and licences | `assets/CREDITS.md` |
| Design reference analysis (never deployed) | `reference/NOTES.md` |
| Research on the restaurant | `research/PIZZERIA.md` |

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
