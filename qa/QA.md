# QA report · 18 Dec 2026

Build: Astro 7.5.2 static output, served locally with brotli and the cache
headers from `netlify.toml` (`tools/serve.cjs`). Not yet tested on the live host.

## Lighthouse 13.9 (mobile, default simulated throttling)

| Page | Performance | Accessibility | Best practices | SEO | FCP | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|---|
| `/` | **100** | **100** | **100** | **100** | 0.9 s | 0.9 s | 0.036 | 30 ms |
| `/en/` | **100** | **100** | **100** | **100** | 0.7 s | 0.7 s | 0.036 | 90 ms |
| `/de/` | **100** | **100** | **100** | **100** | 0.9 s | 0.9 s | 0.036 | 0 ms |
| `/privacy/` | **100** | **100** | **100** | **100** | 0.7 s | 0.7 s | 0 | 0 ms |
| `/en/cookies/` | **100** | **100** | **100** | **100** | 0.7 s | 0.7 s | 0 | 0 ms |

First run before fixes: Performance 80 (CLS 0.44 from the wordmark resizing
after font load) and Accessibility 96 (dimmed quote words; two link names). All fixed.

## Functional checks (`tools/qa.cjs`): 214 / 214 passed

- All 12 pages return 200 with **no console errors**, correct `<html lang>`,
  one `<h1>`, `alt` on every image, and hreflang it/en/de/x-default.
- Every internal link and every `#anchor` resolves. Sitemap, robots.txt, the 3
  menu PDFs, map, videos, `/admin/`, OG images and icons are all served.
- Pizza **filter tabs**: each tab shows the right number of rows (all 10 ·
  classiche 5 · speciali 3 · bianche 2 · senza glutine 4), exactly one tab
  pressed, the pill aligned, and the count announced to screen readers.
- **Open/closed** with the visitor's clock in New York, computed for Rome:
  Fri 13:04 → "Chiuso · apre alle 17:00" (matches Google on 18 Dec),
  Fri 19:30 → "Aperto ora · chiude alle 23:00", Sun 23:30 → "apre martedì",
  Mon noon → "apre domani", July (summer time) handled; today's row highlighted.
  EN and DE wording checked.
- **Language switcher**: IT → DE → EN, and privacy EN → `/de/datenschutz/`.
- **Mobile menu**: opens, `aria-expanded`, focus moves to Close, focus is
  trapped, Escape closes, a link closes it and scrolls to the section.
- **Keyboard**: first Tab hits the skip link; the hidden top bar is `inert`
  and appears on scroll-up.
- **Reduced motion**: no intro, no pinning or letter fall, no video, no
  animated titles.
- Unit tests for the hours logic: 10 / 10. `astro check`: 0 errors.

## Side by side with the reference

`qa/compare-1440-a/b/c.png` and `qa/compare-390-a/b.png` (reference left/top,
Al Torchio right/bottom), plus `qa/state-*.png` for the cursor trail, the
filter mid-transition, the scroll-up bar and the mobile menu. These images
contain reference screenshots, so they're kept out of git.

## Known gaps

- The CMS login (Netlify Identity + Git Gateway) can only be set up once
  the site is on Netlify with a Git repository.
- External links (Instagram, Google Maps, Pexels) were format-checked, not
  opened. Those hosts block automated visits.
