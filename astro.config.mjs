// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { appendFileSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const siteData = JSON.parse(readFileSync(new URL('./src/data/site.json', import.meta.url), 'utf8'));

// Before launch (site.json → indexing: false) every response carries X-Robots-Tag: noindex.
/** @type {import('astro').AstroIntegration} */
const noindexHeader = {
  name: 'noindex-header',
  hooks: {
    'astro:build:done': ({ dir }) => {
      if (siteData.indexing) return;
      appendFileSync(fileURLToPath(new URL('_headers', dir)), '/*\n  X-Robots-Tag: noindex, nofollow\n');
    },
  },
};

// Set SITE_URL in the hosting environment once the domain is known.
const SITE = process.env.SITE_URL || 'https://altorchio-strigno.netlify.app';

export default defineConfig({
  site: SITE,
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
  integrations: [
    noindexHeader,
    sitemap({
      i18n: { defaultLocale: 'it', locales: { it: 'it-IT', en: 'en-GB', de: 'de-DE' } },
      filter: (page) => !/\/(admin|404)\//.test(page),
    }),
  ],
});
