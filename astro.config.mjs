// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Set SITE_URL in the hosting environment once the domain is known.
const SITE = process.env.SITE_URL || 'https://altorchio-strigno.netlify.app';

export default defineConfig({
  site: SITE,
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
  integrations: [
    sitemap({
      i18n: { defaultLocale: 'it', locales: { it: 'it-IT', en: 'en-GB', de: 'de-DE' } },
      filter: (page) => !/\/(admin|404)\//.test(page),
    }),
  ],
});
