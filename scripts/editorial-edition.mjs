import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const site = 'https://kamogartistry.com';
const edition = '2026-12';
const recordPath = 'assets/data/editorial-release-' + edition + '.json';
const graphPattern = /(<script\b[^>]*type=["']application\/ld\+json["'][^>]*>)([\s\S]*?)(<\/script>)/gi;
const cleanText = value => value.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const pretty = value => JSON.stringify(value, null, 2) + '\n';

async function atomicText(filename, value) {
  const temporary = filename + '.' + process.pid + '.tmp';
  await fs.writeFile(temporary, value);
  await fs.rename(temporary, filename);
}

async function articles(root) {
  const result = [];
  async function visit(folder) {
    for (const entry of await fs.readdir(folder, { withFileTypes: true })) {
      const name = path.join(folder, entry.name);
      if (entry.isDirectory()) await visit(name);
      if (entry.isFile() && entry.name === 'index.html') result.push(name);
    }
  }
  await visit(path.join(root, 'blog'));
  return result.sort();
}

function instant(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T.*(?:Z|[+-]\d\d:\d\d)$/.test(value) || !Number.isFinite(Date.parse(value))) {
    throw new Error('An edition publication record requires a timestamp with a timezone.');
  }
  return value;
}

function kampalaTime(date) {
  return new Date(date.getTime() + 3 * 3600000).toISOString().slice(0, 19) + '+03:00';
}

function timestampOf(value) {
  return Date.parse(/^\d{4}-\d{2}-\d{2}$/.test(value) ? value + 'T00:00:00+03:00' : value);
}

function publicationValue(value) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const parsed = new Date(value + 'T00:00:00Z');
    if (Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value) return value;
  }
  return instant(value);
}

function latestModification(previous, publication) {
  return timestampOf(previous) > timestampOf(publication) ? previous : publication;
}

async function firstPublication(record, firstRelease, now, readPublic) {
  if (record.edition !== edition) throw new Error('Unexpected editorial edition.');
  if (record.publishedAt) return instant(record.publishedAt);
  if (firstRelease === 'manual') return kampalaTime(now);
  if (firstRelease !== 'production') return null;
  // A subsequent production build can start from the same pre-publication checkout.
  // Reuse the public, immutable first-release record even if source was never re-uploaded.
  const response = await readPublic(site + '/' + recordPath + '?edition=' + edition, {
    cache: 'no-store', signal: AbortSignal.timeout(10000), headers: { Accept: 'application/json' }
  });
  if (response.status === 404 || response.status === 410) return kampalaTime(now);
  if (!response.ok) throw new Error('Could not read the existing editorial release record (' + response.status + ').');
  const prior = await response.json();
  if (prior.edition !== edition) throw new Error('The public editorial edition does not match.');
  // A static review upload may have exposed the prepared, unpublished record.
  return prior.publishedAt === null ? kampalaTime(now) : instant(prior.publishedAt);
}

function setPublication(source, timestamp) {
  const date = new Date(timestamp);
  const label = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Kampala', day: 'numeric', month: 'long', year: 'numeric' }).format(date);
  let output = source.replace(/<time data-edition-date="2026-12"[^>]*>[^<]*<\/time>/g,
    '<time data-edition-date="2026-12" datetime="' + timestamp + '">' + label + '</time>');
  if (!output.includes('<meta name="kamog-edition" content="' + edition + '">')) return output;
  output = output.replace('<span data-edition-verb>Prepared</span>', '<span data-edition-verb>Published</span>');
  const first = !output.includes('property="article:published_time"');
  if (first) {
    output = output.replace(/<meta property="article:modified_time" content="([^"]+)">/, (tag, previous) =>
      '<meta property="article:published_time" content="' + timestamp + '">\n<meta property="article:modified_time" content="' + latestModification(previous, timestamp) + '">');
  }
  return output.replace(graphPattern, (whole, open, raw, close) => {
    const graph = JSON.parse(raw);
    let changed = false;
    for (const node of graph['@graph'] || [graph]) {
      if (!['NewsArticle', 'BlogPosting', 'Article'].includes(node['@type']) || node.datePublished) continue;
      node.datePublished = timestamp;
      node.dateModified = latestModification(node.dateModified, timestamp);
      changed = true;
    }
    return changed ? open + JSON.stringify(graph, null, 2).replace(/</g, '\\u003c') + close : whole;
  });
}

export async function prepareEdition({ root = process.cwd(), firstRelease = 'review', now = new Date(), readPublic = fetch } = {}) {
  const recordFile = path.join(root, recordPath);
  const record = JSON.parse(await fs.readFile(recordFile, 'utf8'));
  const timestamp = await firstPublication(record, firstRelease, now, readPublic);
  const news = [];
  const members = new Set([site + '/blog']);

  for (const file of await articles(root)) {
    const before = await fs.readFile(file, 'utf8');
    const source = timestamp ? setPublication(before, timestamp) : before;
    if (source !== before) await atomicText(file, source);
    const canonical = source.match(/<link rel="canonical" href="([^"]+)"/i)?.[1];
    if (!canonical || !canonical.startsWith(site + '/blog')) continue;
    if (source.includes('<meta name="kamog-edition" content="' + edition + '">')) members.add(canonical);
    for (const match of source.matchAll(graphPattern)) {
      const graph = JSON.parse(match[2]);
      for (const node of graph['@graph'] || [graph]) {
        if (node['@type'] !== 'NewsArticle' || !node.datePublished || !node.headline) continue;
        if (node.url && node.url !== canonical) continue;
        news.push({ url: canonical, title: node.headline, publishedAt: publicationValue(node.datePublished) });
      }
    }
  }
  if (timestamp) {
    const file = path.join(root, 'sitemap-blog.xml');
    const source = await fs.readFile(file, 'utf8');
    const date = kampalaTime(new Date(timestamp)).slice(0, 10);
    const sitemap = source.replace(/<url>[\s\S]*?<\/url>/g, block => {
      if (!members.has(block.match(/<loc>([^<]*)<\/loc>/)?.[1])) return block;
      return block.replace(/<lastmod>([^<]+)<\/lastmod>/, (tag, previous) =>
        previous < date ? '<lastmod>' + cleanText(date) + '</lastmod>' : tag);
    });
    if (sitemap !== source) await atomicText(file, sitemap);
  }

  const byURL = new Map(news.map(item => [item.url, item]));
  const ordered = Array.from(byURL.values()).sort((a, b) => timestampOf(b.publishedAt) - timestampOf(a.publishedAt));
  await atomicText(path.join(root, 'assets/data/editorial-news.json'), pretty(ordered));
  if (timestamp && !record.publishedAt) await atomicText(recordFile, pretty({ ...record, publishedAt: timestamp }));
  return { publishedAt: timestamp, recordedNewsArticles: ordered.length };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const mode = process.argv.includes('--publish') ? 'manual' : 'review';
  const result = await prepareEdition({ firstRelease: mode });
  console.log(result.publishedAt ? 'Edition published ' + result.publishedAt : 'Editorial review copy prepared.');
}

