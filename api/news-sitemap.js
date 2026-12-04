import { readFileSync } from 'node:fs';

const file = new URL('../assets/data/editorial-news.json', import.meta.url);
const period = 48 * 60 * 60 * 1000;
const escapeXML = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const timestampOf = value => Date.parse(/^\d{4}-\d{2}-\d{2}$/.test(value) ? value + 'T00:00:00+03:00' : value);

export function newsSitemap(records, now = Date.now()) {
  const eligible = records.filter(item => {
    const age = now - timestampOf(item.publishedAt);
    return age >= 0 && age < period;
  }).sort((a, b) => timestampOf(b.publishedAt) - timestampOf(a.publishedAt)).slice(0, 1000);
  const entries = eligible.map(item =>
    '  <url>\n    <loc>' + escapeXML(item.url) + '</loc>\n    <news:news>\n' +
    '      <news:publication><news:name>Kamog Artistry (U) Ltd</news:name><news:language>en</news:language></news:publication>\n' +
    '      <news:publication_date>' + escapeXML(item.publishedAt) + '</news:publication_date>\n' +
    '      <news:title>' + escapeXML(item.title) + '</news:title>\n    </news:news>\n  </url>\n');
  return '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">\n' +
    entries.join('') + '</urlset>\n';
}

export default function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).end();
  }
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'HEAD') return res.status(200).end();
  return res.status(200).send(newsSitemap(JSON.parse(readFileSync(file, 'utf8'))));
}
