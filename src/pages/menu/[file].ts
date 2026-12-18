// "Scarica il menu (PDF)": built from src/data/menu.json at every deploy, so it can't go stale.
import type { APIRoute } from 'astro';
import PDFDocument from 'pdfkit';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import menu from '../../data/menu.json';
import site from '../../data/site.json';
import hours from '../../data/hours.json';
import { LANGS, t, type Lang } from '../../i18n/ui';
import { price } from '../../lib/contact';

export function getStaticPaths() {
  return LANGS.map((lang) => ({ params: { file: `al-torchio-menu-${lang}.pdf` }, props: { lang } }));
}

const font = (f: string) => readFileSync(resolve(process.cwd(), 'src/assets/fonts-pdf', f));
const MOSTO = '#3b1f1a', MUTED = '#675d56', LINE = '#e6e1da', TOMATO = '#c23b22';

export const GET: APIRoute = async ({ props }) => {
  const lang = (props as { lang: Lang }).lang;
  const doc = new PDFDocument({ size: 'A4', margin: 52, bufferPages: true, info: { Title: `${site.name} · Menu`, Author: site.name } });
  doc.registerFont('serif', font('instrument-serif-latin-400-normal.woff'));
  doc.registerFont('sans', font('inter-latin-400-normal.woff'));
  doc.registerFont('sans-m', font('inter-latin-500-normal.woff'));
  const chunks: Buffer[] = [];
  doc.on('data', (c: Buffer) => chunks.push(c));
  const done = new Promise<Buffer>((r) => doc.on('end', () => r(Buffer.concat(chunks))));

  const W = doc.page.width, L = 52, R = W - 52;
  const ensure = (h: number) => { if (doc.y + h > doc.page.height - 70) doc.addPage(); };
  const eyebrow = (s: string, color = MUTED) => doc.font('sans-m').fontSize(7.5).fillColor(color).text(s.toUpperCase(), { characterSpacing: 0.8 });

  doc.font('serif').fontSize(58).fillColor(MOSTO).text('AL TORCHIO', L, 48, { characterSpacing: -1 });
  doc.moveDown(0.1);
  eyebrow(`${t(lang, 'hero.tag').replace('<br>', ' ')} · ${site.address.streetShort} · ${site.address.locality} · ${site.phone.display}`);
  if (!menu.confirmed) { doc.moveDown(0.6); eyebrow(`[${t(lang, 'tbc')}] ${menu.note[lang]}`, TOMATO); }
  doc.moveDown(1.2);

  const row = (name: string, detail: string, p: number | null, tbc = false) => {
    ensure(40);
    const y = doc.y;
    doc.font('serif').fontSize(15).fillColor(MOSTO).text(name + (tbc ? '' : ''), L, y, { width: R - L - 80 });
    const nameBottom = doc.y;
    doc.font('sans').fontSize(10).fillColor(p === null ? MUTED : MOSTO).text(price(p, lang), R - 80, y + 3, { width: 80, align: 'right' });
    doc.font('sans').fontSize(8.5).fillColor(MUTED).text(detail + (tbc ? `  [${t(lang, 'tbc')}]` : ''), L, nameBottom + 1, { width: R - L - 80 });
    doc.moveDown(0.5);
    doc.moveTo(L, doc.y).lineTo(R, doc.y).lineWidth(0.5).strokeColor(LINE).stroke();
    doc.moveDown(0.6);
  };
  const heading = (s: string) => {
    ensure(70);
    doc.moveDown(0.6);
    doc.font('serif').fontSize(26).fillColor(MOSTO).text(s, L);
    doc.moveDown(0.2);
    doc.moveTo(L, doc.y).lineTo(R, doc.y).lineWidth(0.8).strokeColor(MOSTO).stroke();
    doc.moveDown(0.7);
  };

  for (const cat of menu.categories) {
    heading(cat.label[lang]);
    menu.pizzas.filter((p) => p.category === cat.id).forEach((p) =>
      row(p.name + (p.glutenFree ? `  · ${t(lang, 'menu.gfBadge')}` : ''), p.ingredients[lang], p.price, !p.confirmed));
  }
  doc.moveDown(0.2);
  eyebrow(`${t(lang, 'menu.gfBadge')} = ${menu.glutenFreeNote[lang]}${menu.glutenFreeNote.confirmed ? '' : ` [${t(lang, 'tbc')}]`}`);

  heading(t(lang, 'kitchen.title'));
  menu.kitchen.forEach((d) => row(d.name[lang], d.detail[lang], d.price, !d.confirmed));
  doc.moveDown(0.4);
  eyebrow(hours.lunch.text[lang] + (hours.lunch.confirmed ? '' : ` [${t(lang, 'tbc')}]`));

  const days = t(lang, 'days') as readonly string[];
  const open = hours.days.map((d, i) => `${days[i]}: ${d.closed ? t(lang, 'visit.closed') : d.slots.map((s) => `${s.from}–${s.to}`).join(', ')}`).join('  ·  ');
  // hours and address on every page, inside the bottom margin
  const foot = `${open}${hours.confirmed ? '' : `  [${t(lang, 'tbc')}]`}`;
  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);
    doc.page.margins.bottom = 0;
    doc.font('sans').fontSize(6.5).fillColor(MUTED).text(foot, L, doc.page.height - 44, { width: R - L, align: 'center', lineBreak: true });
    doc.text(`${site.name} · ${site.address.street} · ${site.address.postalCode} ${site.address.locality} (${site.address.province}) · ${site.phone.display} · @${site.instagram.handle}`, L, doc.page.height - 30, { width: R - L, align: 'center' });
  }
  doc.end();
  const pdf = await done;
  return new Response(new Uint8Array(pdf), { headers: { 'Content-Type': 'application/pdf' } });
};
