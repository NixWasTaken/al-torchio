// Opens the Google Maps place page once and expands the opening-hours table. Research only.
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'it-IT', timezoneId: 'Europe/Rome' });
  const page = await ctx.newPage();
  await page.goto('https://www.google.com/maps/search/?api=1&query=Ristorante+Pizzeria+Al+Torchio+Via+Marconi+11+Strigno', { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(6000);
  const hoursBtn = page.locator('[aria-label*="orari" i], [data-item-id="oh"], button:has-text("Visualizza altri orari"), [jsaction*="openhours"]').first();
  if (await hoursBtn.count()) { await hoursBtn.click().catch(() => {}); await page.waitForTimeout(2500); }
  const out = await page.evaluate(() => {
    const t = [...document.querySelectorAll('table')].map(x => x.innerText).join('\n---\n');
    const labels = [...document.querySelectorAll('[aria-label]')].map(e => e.getAttribute('aria-label')).filter(l => /lunedì|martedì|mercoledì|giovedì|venerdì|sabato|domenica|orari|Chiuso|Aperto/i.test(l));
    return { tables: t, labels: [...new Set(labels)].slice(0, 40), text: document.body.innerText.slice(0, 3000) };
  });
  fs.writeFileSync('/home/user/research/raw/google-maps-hours.txt', JSON.stringify(out, null, 1));
  await page.screenshot({ path: '/home/user/research/raw/google-maps-hours.png' });
  console.log(JSON.stringify(out, null, 1).slice(0, 3500));
  await browser.close();
})();
