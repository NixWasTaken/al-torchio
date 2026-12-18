import site from '../data/site.json';
import hours from '../data/hours.json';
import menu from '../data/menu.json';
import { toSchema, type Hours } from './hours';
import { PAGES, t, type Lang } from '../i18n/ui';

/** schema.org Restaurant for the home page of each language. */
export function restaurantLd(lang: Lang, base: URL) {
  const url = new URL(PAGES.home[lang], base).href;
  return {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    '@id': new URL('/#restaurant', base).href,
    name: site.name,
    alternateName: site.shortName,
    description: t(lang, 'meta.description'),
    url,
    inLanguage: lang,
    image: [new URL(`/og/og-${lang}.jpg`, base).href],
    logo: new URL('/apple-touch-icon.png', base).href,
    telephone: site.phone.e164,
    priceRange: '€€',
    servesCuisine: ['Pizza', 'Italian', 'Trentino'],
    acceptsReservations: true,
    hasMenu: new URL(menu.pdf, base).href,
    address: {
      '@type': 'PostalAddress',
      streetAddress: site.address.street,
      postalCode: site.address.postalCode,
      addressLocality: `${site.address.locality}, ${site.address.municipality}`,
      addressRegion: 'TN',
      addressCountry: 'IT',
    },
    geo: { '@type': 'GeoCoordinates', latitude: site.geo.lat, longitude: site.geo.lng },
    hasMap: site.mapsUrl,
    openingHoursSpecification: toSchema(hours as Hours),
    sameAs: [site.instagram.url],
    areaServed: ['Strigno', 'Castel Ivano', 'Valsugana'],
  };
}
