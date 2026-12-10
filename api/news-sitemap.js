import { readFileSync } from 'node:fs';

const file = new URL('../assets/data/editorial-news.json', import.meta.url);
const PUBLICATION = 'Kamog Artistry Insights';
const SITE = 'https://kamogartistry.com';
const period = 48 * 60 * 60 * 1000;
const MAX_NEWS = 1000;
const escapeXML = text => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

function timestampOf(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2}))?$/.test(value)) return NaN;
  const d = new Date(value.slice(0, 10) + 'T00:00:00Z');
  if (!Number.isFinite(+d) || d.toISOString().slice(0, 10) !== value.slice(0, 10)) return NaN;
  return Date.parse(value.length === 10 ? value + 'T00:00:00+03:00' : value);
}

function valid(item) {
  if (!item || typeof item.title !== 'string' || !item.title.trim() || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(item.title) || !Number.isFinite(timestampOf(item.publishedAt))) return false;
  try {
    const u = new URL(item.url);
    return u.origin === SITE && !u.hash && !u.search && /^\/blog\/[a-z0-9][a-z0-9-]*(?:\/[a-z0-9][a-z0-9-]*)*$/.test(u.pathname)
      && !/(?:^|\/)(watch|drafts?|preview|staging|test|backup)(?:\/|$)/i.test(u.pathname);
  } catch { return false; }
}

// The manual registry and original publication dates are authoritative.
// Google allows older article URLs to remain in a News sitemap if their
// <news:news> extension is removed. Keep one such article as a plain sitemap
// URL when there are no fresh articles, avoiding a zero-<url> XML error.
export function newsSitemap(records, now = Date.now()) {
  if (!Array.isArray(records)) throw Error('Invalid manual news registry');
  const seen = new Set();
  const accepted = records.filter(valid).filter(item => timestampOf(item.publishedAt) <= now).sort((a, b) => timestampOf(b.publishedAt) - timestampOf(a.publishedAt)).filter(item => {
    if (seen.has(item.url)) return false;
    seen.add(item.url);
    return true;
  });

  const fresh = accepted.filter(item => now - timestampOf(item.publishedAt) < period).slice(0, MAX_NEWS);
  const older = fresh.length ? [] : accepted.filter(item => now - timestampOf(item.publishedAt) >= period).slice(0, 1);
  const rows = [...fresh, ...older];
  return '<?xml version="1.0" encoding="UTF-8"?>\n'
    + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">\n'
    + rows.map(item => '  <url>\n    <loc>' + escapeXML(item.url) + '</loc>\n'
      + (fresh.includes(item) ? '    <news:news>\n'
        + '      <news:publication><news:name>' + escapeXML(PUBLICATION) + '</news:name><news:language>en</news:language></news:publication>\n'
        + '      <news:publication_date>' + escapeXML(item.publishedAt) + '</news:publication_date>\n'
        + '      <news:title>' + escapeXML(item.title) + '</news:title>\n'
        + '    </news:news>\n' : '')
      + '  </url>\n').join('')
    + '</urlset>\n';
}

export default function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).end();
  }
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  try {
    const body = newsSitemap(JSON.parse(readFileSync(file, 'utf8')));
    return req.method === 'HEAD' ? res.status(200).end() : res.status(200).send(body);
  } catch (e) {
    console.error('[news sitemap]', e);
    return res.status(503).end();
  }
}
