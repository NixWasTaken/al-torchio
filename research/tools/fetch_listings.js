// One visit per listing page; saves visible text + a screenshot for research. Nothing here ships.
// Usage: node fetch_listings.js /home/user/research/raw
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const OUT = process.argv[2];
fs.mkdirSync(OUT, { recursive: true });

const PAGES = [
  ['instagram', 'https://www.instagram.com/al.torchio/'],
  ['tripadvisor-it', 'https://www.tripadvisor.it/Restaurant_Review-g2292116-d5813951-Reviews-Ristorante_Pizzeria_Al_Torchio-Strigno_Province_of_Trento_Trentino_Alto_Adige.html'],
  ['sluurpy-reviews', 'https://www.sluurpy.it/strigno/pizzeria/87354/ristorante-pizzeria-al-torchio/recensioni'],
  ['sluurpy', 'https://www.sluurpy.it/strigno/ristorante/87354/ristorante-pizzeria-al-torchio'],
  ['outdooractive', 'https://www.outdooractive.com/it/gastro/valsugana-e-lagorai/ristorante-pizzeria-al-torchio/807678585/'],
  ['paginegialle', 'https://www.paginegialle.it/strigno-tn/ristoranti/ristorante-pizzeria-torchio'],
  ['restaurantguru', 'https://restaurantguru.com/Ristorante-Pizzeria-Al-Torchio-Strigno'],
  ['misterimprese', 'https://www.misterimprese.it/trentino-alto-adige/trento/castel-ivano/ristoranti/673555.html'],
  ['google-maps', 'https://www.google.com/maps/search/?api=1&query=Ristorante+Pizzeria+Al+Torchio+Via+Marconi+11+Strigno'],
  ['facebook-search', 'https://www.facebook.com/public/?query=Al%20Torchio%20Strigno'],
];

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'it-IT', timezoneId: 'Europe/Rome' });
  const only = process.argv[3];
  for (const [name, url] of PAGES) {
    if (only && !only.split(',').includes(name)) continue;
    const page = await ctx.newPage();
    const blocked = new Set();
    page.on('requestfailed', (r) => { if ((r.failure() || {}).errorText !== 'net::ERR_ABORTED') blocked.add(new URL(r.url()).hostname); });
    try {
      const res = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
      await page.waitForTimeout(5000);
      // cookie walls: click an obvious accept/reject if present (no login, nothing else)
      for (const label of ['Rifiuta tutto', 'Rifiuta', 'Accetta tutto', 'Accetta', 'Consenti tutti i cookie', 'Rifiuta cookie facoltativi', 'Allow all cookies', 'Decline optional cookies', 'Accept all', 'Reject all']) {
        const b = page.getByRole('button', { name: label, exact: true });
        if (await b.count().catch(() => 0)) { await b.first().click().catch(() => {}); await page.waitForTimeout(2500); break; }
      }
      const data = await page.evaluate(() => {
        const meta = {};
        document.querySelectorAll('meta[name], meta[property]').forEach((m) => { const k = m.getAttribute('name') || m.getAttribute('property'); if (/description|title|og:|twitter:/.test(k)) meta[k] = m.getAttribute('content'); });
        const ld = [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent).join('\n');
        return { title: document.title, url: location.href, meta, ld, text: document.body ? document.body.innerText : '' };
      });
      fs.writeFileSync(path.join(OUT, `${name}.txt`), `URL: ${data.url}\nSTATUS: ${res && res.status()}\nTITLE: ${data.title}\nMETA: ${JSON.stringify(data.meta, null, 1)}\nLD+JSON: ${data.ld.slice(0, 20000)}\nBLOCKED HOSTS: ${[...blocked].join(', ')}\n\n----- TEXT -----\n${data.text}`);
      await page.screenshot({ path: path.join(OUT, `${name}.png`) });
      console.log(name, res && res.status(), data.title.slice(0, 80), '| text', data.text.length, '| blocked', [...blocked].length);
    } catch (e) { console.log(name, 'ERR', e.message.split('\n')[0]); }
    await page.close();
  }
  await browser.close();
})();
