/**
 * Add published gallery albums to K Assistant's existing project-search records.
 * Runs AFTER scripts/agentic-build.js. This preserves the existing assistant,
 * site copy, existing knowledge records and API route without modifications.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const base = 'https://kamogartistry.com';
const knowledgePath = path.join(root, 'assets/data/knowledge.json');
const galleryDir = path.join(root, 'gallery');

const decode = s => String(s || '')
  .replace(/&amp;/gi, '&').replace(/&quot;/gi, '"')
  .replace(/&#(?:39|x27);|&apos;/gi, "'")
  .replace(/&nbsp;/gi, ' ').replace(/&lt;/gi, '<').replace(/&gt;/gi, '>')
  .replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const attr = (tag, key) => tag?.match(new RegExp('(?:^|\\s)' + key + '\\s*=\s*(["\\\'])(.*?)\\1', 'i'))?.[2] || '';
const tags = (html, name) => [...html.matchAll(new RegExp('<' + name + '\\b[^>]*>', 'gi'))].map(m => m[0]);
const meta = (html, field, key='name') => {
  const tag = tags(html, 'meta').find(t => attr(t,key).toLowerCase() === field.toLowerCase());
  return decode(attr(tag, 'content'));
};
const canonical = html => attr(tags(html, 'link').find(t => attr(t, 'rel') === 'canonical'), 'href');
const strip = text => decode(String(text || '').replace(/<(script|style|noscript|template|nav|header|footer|form|dialog|svg)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, ' '));
const getText = (html, regex) => strip(html.match(regex)?.[1] || '');

function collect(dir) {
  if (!fs.existsSync(dir)) return [];
  const paths = [];
  for (const entry of fs.readdirSync(dir, {withFileTypes:true})) {
    if (entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) paths.push(...collect(full));
    else if (entry.name === 'index.html') paths.push(full);
  }
  return paths.sort();
}
function record(file) {
  const html = fs.readFileSync(file, 'utf8');
  const url = canonical(html);
  if (!url || !url.startsWith(base + '/gallery') || /noindex/i.test(meta(html,'robots'))) return null;
  const parsed = new URL(url);
  if (parsed.origin !== base || parsed.search || parsed.hash || !/^\/gallery(?:\/[a-z0-9-]+)?\/?$/.test(parsed.pathname)) return null;
  // Only published canonical files in the gallery directory; no draft aliases.
  const rel = path.relative(galleryDir, file).replaceAll(path.sep, '/');
  const expected = rel === 'index.html' ? '/gallery' : '/gallery/' + rel.replace(/\/index\.html$/, '');
  if (parsed.pathname.replace(/\/$/, '') !== expected) return null;
  const title = getText(html, /<h1\b[^>]*>([\s\S]*?)<\/h1>/i)
    || getText(html, /<title>([\s\S]*?)<\/title>/i);
  const description = meta(html, 'description');
  if (!title || !description) return null;
  const image = meta(html, 'og:image', 'property');
  const images = image.startsWith(base + '/assets/img/') ? [image] : [];
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] || '';
  const captions = [...main.matchAll(/<(?:figcaption|h2|h3)\b[^>]*>([\s\S]*?)<\/(?:figcaption|h2|h3)>/gi)]
    .map(m => strip(m[1])).filter(Boolean);
  const unique = [...new Set(captions)].slice(0, 32).join('; ').slice(0, 1600);
  const name = expected === '/gallery' ? 'Gallery — finished work and project photographs' : 'Photo gallery: ' + title;
  return {
    url:base + expected,
    name,
    description: [description, 'View photos and pictures of completed work in the Kamog Artistry gallery.', unique].filter(Boolean).join(' ').slice(0, 2300),
    category:'gallery',
    ...(images.length ? {images} : {})
  };
}

if (!fs.existsSync(knowledgePath)) throw Error('Run scripts/agentic-build.js before the gallery index step.');
const data = JSON.parse(fs.readFileSync(knowledgePath, 'utf8'));
if (!Array.isArray(data.projects) || !Array.isArray(data.assistantPages)) {
  throw Error('Unexpected K Assistant knowledge format; existing data left unchanged.');
}
const gallery = collect(galleryDir).map(record).filter(Boolean);
const existing = data.projects.filter(x => x.category !== 'gallery');
// Keep all previously approved service, portfolio, business and assistant-page data unchanged.
data.projects = [...existing, ...gallery];
fs.writeFileSync(knowledgePath, JSON.stringify(data, null, 2) + '\n');
console.log(`K Assistant: ${gallery.length} published gallery pages searchable; ${existing.length} original project records preserved.`);
