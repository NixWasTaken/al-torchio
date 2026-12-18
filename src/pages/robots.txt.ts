import type { APIRoute } from 'astro';
import site from '../data/site.json';

// While site.json says indexing: false, crawlers may still fetch pages (they must, to read the
// noindex on each one), but no sitemap is advertised.
export const GET: APIRoute = ({ site: base }) => {
  const body = site.indexing
    ? `User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: ${new URL('/sitemap-index.xml', base).href}\n`
    : `# Not indexed yet: every page answers with noindex until launch.\nUser-agent: *\nAllow: /\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
