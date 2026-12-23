import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import App from './App';
import { clinic, isDemo, siteUrl } from './config/clinic';
import { faqs, topics, treatments } from './data/topics';
import { notFound, pages, type Page } from './routes';

const base = import.meta.env.BASE_URL;
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const id = `${siteUrl}/#clinic`, doctorId = `${siteUrl}/dr-nitika/#doctor`;

// The Google rating is deliberately left out: it is Google's data, not reviews collected here.
const dentist = {
  '@type': 'Dentist', '@id': id, name: clinic.name, url: `${siteUrl}/`, image: `${siteUrl}/og.jpg`, telephone: clinic.phone,
  address: { '@type': 'PostalAddress', streetAddress: clinic.address.street, addressLocality: `${clinic.address.area}, ${clinic.address.city}`, addressRegion: clinic.address.region, postalCode: clinic.address.postcode, addressCountry: 'IN' },
  geo: { '@type': 'GeoCoordinates', latitude: clinic.geo.lat, longitude: clinic.geo.lng },
  openingHoursSpecification: clinic.hours.map((h) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: h.days, opens: h.open, closes: h.close })),
  hasMap: clinic.mapsUrl, sameAs: [clinic.mapsUrl], areaServed: ['Balewadi', 'Baner', 'Pune'], employee: { '@id': doctorId },
  hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Treatments', itemListElement: treatments.map((t) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: t.name, description: t.line } })) },
};
const doctor = { '@type': 'Person', '@id': doctorId, name: clinic.doctor, jobTitle: 'Dentist', worksFor: { '@id': id }, url: `${siteUrl}/dr-nitika/` };
const question = (q: string, a: string) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } });

function graph(p: Page) {
  const g: object[] = [dentist, doctor], t = topics.find((x) => `/${x.slug}/` === p.path);
  if (p.path !== '/') g.push({ '@type': 'BreadcrumbList', itemListElement: [['Home', '/'], [p.title.split(' | ')[0], p.path]].map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: siteUrl + path })) });
  if (t) g.push({ '@type': 'WebPage', '@id': siteUrl + p.path, name: t.h1, description: t.answer, about: { '@id': id } });
  if (p.path === '/faq/') g.push({ '@type': 'FAQPage', mainEntity: faqs.map((f) => question(f.q, f.a)) });
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': g }).replace(/</g, '\\u003c');
}

const render = (p: Page, location: string, index: boolean) => ({
  html: renderToString(<StaticRouter basename={base} location={base + location.slice(1)}><App /></StaticRouter>),
  head: [
    `<title>${esc(p.title)}</title>`,
    `<meta name="description" content="${esc(p.description)}" />`,
    index ? `<link rel="canonical" href="${siteUrl}${p.path}" />` : '',
    isDemo || !index ? '<meta name="robots" content="noindex" />' : '',
    '<meta property="og:type" content="website" />',
    `<meta property="og:site_name" content="${esc(clinic.name)}" />`,
    `<meta property="og:title" content="${esc(p.title)}" />`,
    `<meta property="og:description" content="${esc(p.description)}" />`,
    `<meta property="og:url" content="${siteUrl}${index ? p.path : '/'}" />`,
    `<meta property="og:image" content="${siteUrl}/og.jpg" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    index ? `<script type="application/ld+json">${graph(p)}</script>` : '',
  ].filter(Boolean).join('\n    '),
});

/** Every file the build writes, keyed by its path in dist. */
export function renderAll() {
  const bots = ['Googlebot', 'Bingbot', 'OAI-SearchBot', 'ChatGPT-User', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot'];
  return {
    pages: [...pages.map((p) => ({ file: `${p.path.slice(1)}index.html`, ...render(p, p.path, true) })), { file: '404.html', ...render(notFound, '/404', false) }],
    files: {
      'robots.txt': `${bots.map((b) => `User-agent: ${b}`).join('\n')}\nAllow: /\n\nUser-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
      'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `  <url><loc>${siteUrl}${p.path}</loc></url>`).join('\n')}\n</urlset>\n`,
      'llms.txt': `# ${clinic.name}\n\n> Family dental clinic in Balewadi, near Baner, Pune, India. Dentist: ${clinic.doctor}.\n\n- Address: ${clinic.address.street}, ${clinic.address.area}, ${clinic.address.city} ${clinic.address.postcode}\n- Phone: ${clinic.phoneDisplay}\n- Hours: Monday to Saturday 9:30 am to 8:30 pm; Sunday 11:30 am to 12:30 pm and 5:30 pm to 6:30 pm\n\n## Pages\n\n${pages.map((p) => `- [${p.title.split(' | ')[0]}](${siteUrl}${p.path}): ${p.description}`).join('\n')}\n`,
    } as Record<string, string>,
  };
}
