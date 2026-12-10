import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const SITE = 'https://kamogartistry.com';
export const PUBLISHER = 'Kamog Artistry (U) Ltd';
export const PUBLICATION = 'Kamog Artistry Insights';
const PUBLICATION_DESCRIPTION = "News and features from Uganda’s creative industry, published by Kamog Artistry (U) Ltd.";
const RSS = SITE + '/blog/feed.xml', ATOM = SITE + '/blog/atom.xml';
const ARTICLE_TYPES = new Set(['NewsArticle','ReportageNewsArticle','AnalysisNewsArticle','OpinionNewsArticle','ReviewNewsArticle','BackgroundNewsArticle','AskPublicNewsArticle']);
const MAX_FEED = 100;
export function xml(value) { return String(value ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;'); }
function decode(value='') { return String(value).replace(/&(#x[\da-f]+|#\d+|amp|quot|apos|lt|gt|nbsp|rsquo|lsquo|rdquo|ldquo|ndash|mdash);/gi,(all,key)=>{ if(key[0]==='#'){ const n=key[1].toLowerCase()==='x'?parseInt(key.slice(2),16):parseInt(key.slice(1),10); return n>0&&n<=0x10ffff&&!(n>=0xd800&&n<=0xdfff)?String.fromCodePoint(n):all; } return ({amp:'&',quot:'"',apos:"'",lt:'<',gt:'>',nbsp:' ',rsquo:'\u2019',lsquo:'\u2018',rdquo:'\u201d',ldquo:'\u201c',ndash:'\u2013',mdash:'\u2014'})[key.toLowerCase()]??all; }); }
function plain(s='') { return decode(String(s).replace(/<[^>]*>/g,' ')).replace(/\s+/g,' ').trim(); }
function attributes(tag) { const a={}; for(const m of tag.matchAll(/\s+([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) a[m[1].toLowerCase()]=decode(m[2]??m[3]??m[4]); return a; }
function elements(html,tag) { return [...html.matchAll(new RegExp('<'+tag+'\\b[^>]*>','gi'))].map(m=>attributes(m[0])); }
function meta(html,key) { return elements(html,'meta').find(a=>(a.name||a.property||'').toLowerCase()===key.toLowerCase())?.content; }
export function timestamp(value) {
  if(typeof value!=='string')return NaN;
  const m=value.match(/^(\d{4}-\d{2}-\d{2})(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2}))?$/);
  if(!m)return NaN;
  const d=new Date(m[1]+'T00:00:00Z'); if(!Number.isFinite(+d)||d.toISOString().slice(0,10)!==m[1])return NaN;
  // Date-only source values are legitimate. Midnight EAT is used only for
  // rolling-window calculations and RSS/Atom formats that require a time.
  return Date.parse(value.length===10?value+'T00:00:00+03:00':value);
}
function localDay(value) { return new Date(timestamp(value)+3*3600000).toISOString().slice(0,10); }
function sameDate(a,b) { if(!Number.isFinite(timestamp(a))||!Number.isFinite(timestamp(b)))return false; return a.length===10||b.length===10?localDay(a)===localDay(b):timestamp(a)===timestamp(b); }
function typeIs(n,types) { return [].concat(n?.['@type']??[]).some(t=>types.has(String(t).replace(/^https?:\/\/schema.org\//,''))); }
function graphNodes(value,out=[]) { if(Array.isArray(value)) { for(const n of value)graphNodes(n,out); } else if(value&&typeof value==='object') { out.push(value); if(value['@graph'])graphNodes(value['@graph'],out); if(value.mainEntity&&typeof value.mainEntity==='object')graphNodes(value.mainEntity,out); } return out; }
function urlOf(v) { return typeof v==='string'?v:v?.['@id']||v?.url; }
function safeCanonical(v) { try{const u=new URL(v);return u.origin===SITE&&!u.hash&&!u.search&&/^\/blog\/[a-z0-9][a-z0-9-]*(?:\/[a-z0-9][a-z0-9-]*)*$/.test(u.pathname)&&!/(?:^|\/)(?:watch|draft|drafts|preview|test|staging|backup)(?:\/|$)/i.test(u.pathname)?u.href:null;}catch{return null;} }
function expectedUrl(root,file) {return SITE+'/'+path.relative(root,file).split(path.sep).join('/').replace(/\/index\.html$/,'').replace(/\.html$/,'');}
function getAuthor(author,nodes) {return [].concat(author??[]).map(a=>{if(typeof a==='string')return a;const actual=nodes.find(n=>n['@id']===a?.['@id']&&n.name)||a;return actual?.name;}).filter(Boolean);}
async function htmlFiles(folder) { const out=[];for(const entry of await fs.readdir(folder,{withFileTypes:true})) {if(entry.name.startsWith('.')||/^(drafts?|preview|staging|backup|test)$/i.test(entry.name))continue;const f=path.join(folder,entry.name);if(entry.isDirectory())out.push(...await htmlFiles(f));else if(entry.isFile()&&entry.name.endsWith('.html')&&entry.name!=='404.html')out.push(f);}return out.sort(); }
export function inspectArticle(html,{root,file,now=Date.now(),redirects=new Set()}={}) {
  const warnings=[], errors=[];const head=html.match(/<head\b[^>]*>[\s\S]*?<\/head>/i)?.[0]||html;
  const nodes=[];for(const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){if((attributes('<script'+match[1]+'>').type||'').toLowerCase()!=='application/ld+json')continue;try{graphNodes(JSON.parse(match[2]),nodes);}catch(e){warnings.push('Invalid JSON-LD: '+e.message);}}
  const news=nodes.filter(n=>typeIs(n,ARTICLE_TYPES));if(!news.length)return {record:null,warnings:[],errors:[]};
  const canonicals=elements(head,'link').filter(a=>(a.rel||'').toLowerCase().split(/\s+/).includes('canonical')).map(a=>a.href);
  const canon=safeCanonical(canonicals[0]);
  if(elements(head,'meta').some(a=>/^(robots|googlebot|googlebot-news)$/i.test(a.name||'')&&/\b(?:noindex|none)\b/i.test(a.content||'')))return {record:null,warnings:['News markup on a noindex page; excluded.'],errors:[]};
  if(canonicals.length!==1||!canon||canon!==expectedUrl(root,file)||redirects.has(new URL(canon||SITE).pathname))return {record:null,warnings,errors:['Missing, duplicate, mismatched, excluded or redirected canonical URL.']};
  const candidates=news.filter(n=>!n.url||urlOf(n.url)===canon);if(candidates.length!==1)return {record:null,warnings,errors:['Expected one primary NewsArticle matching canonical URL.']};
  const n=candidates[0],publishedAt=n.datePublished,modifiedAt=n.dateModified||publishedAt,title=plain(n.headline);
  if(!title||!Number.isFinite(timestamp(publishedAt))||!Number.isFinite(timestamp(modifiedAt))||timestamp(modifiedAt)<timestamp(publishedAt))return {record:null,warnings,errors:['Missing headline or invalid original publication/modification date.']};
  if(timestamp(publishedAt)>now||timestamp(modifiedAt)>now)return {record:null,warnings:['Future publication/modification date; excluded until valid.'],errors:[]};
  if(n.mainEntityOfPage&&urlOf(n.mainEntityOfPage)?.split('#')[0]!==canon)errors.push('mainEntityOfPage differs from canonical URL.');
  const h1=plain(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]);if(h1!==title)errors.push('Visible H1 differs from NewsArticle headline.');
  for(const [field,value] of [['article:published_time',publishedAt],['article:modified_time',modifiedAt]]){const actual=meta(head,field);if(!actual)warnings.push('Missing '+field+'.');else if(!sameDate(actual,value))errors.push(field+' differs from schema.');}
  const main=html.match(/<main\b[^>]*>[\s\S]*?<\/main>/i)?.[0]||html;
  // Only the first machine-readable date in the byline is the publication
  // date. A matching event date elsewhere does not establish publication.
  const byline=main.match(/<div\b[^>]*class=["'][^"']*\bed-byline\b[^"']*["'][^>]*>([\s\S]*?)<\/div>/i)?.[1];
  const dates=elements(byline||main,'time').map(a=>a.datetime).filter(v=>Number.isFinite(timestamp(v)));
  if(!dates.length)errors.push('Missing machine-readable visible publication date.');
  else if(!sameDate(dates[0],publishedAt))errors.push('Visible publication date differs from schema.');
  if(byline&&!/\b(?:by|author)\b/i.test(plain(byline)))warnings.push('Verify visible author byline.');
  const authors=getAuthor(n.author,nodes);if(!authors.length)errors.push('Missing named or organizational author.');
  if(!getAuthor(n.publisher,nodes).length)errors.push('Missing identified publisher.');
  if(!n.image&&!meta(head,'og:image'))errors.push('Missing article image.');
  return {record:errors.length?null:{url:canon,title,publishedAt,modifiedAt,description:plain(n.description||meta(head,'description')||meta(head,'og:description')||''),authors,section:plain(n.articleSection||''),language:'en'},warnings,errors};
}
export async function scan(root,now=Date.now()) {
  const config=JSON.parse(await fs.readFile(path.join(root,'vercel.json'),'utf8'));
  const redirects=new Set((config.redirects||[]).filter(r=>!r.has&&!r.missing&&!r.source.includes(':')).map(r=>r.source));
  const records=[], warnings=[], errors=[];const seen=new Set();
  for(const file of await htmlFiles(path.join(root,'blog'))){const result=inspectArticle(await fs.readFile(file,'utf8'),{root,file,now,redirects});const rel=path.relative(root,file);warnings.push(...result.warnings.map(x=>rel+': '+x));errors.push(...result.errors.map(x=>rel+': '+x));if(result.record){if(seen.has(result.record.url))errors.push(rel+': duplicate canonical');else{seen.add(result.record.url);records.push(result.record);}}}
  records.sort((a,b)=>timestamp(b.publishedAt)-timestamp(a.publishedAt)||a.url.localeCompare(b.url));return {records,warnings,errors};
}
export function makeFeeds(records) {
  const items=records.slice(0,MAX_FEED);const latest=items.reduce((n,r)=>Math.max(n,timestamp(r.modifiedAt)),0);const rssDate=d=>new Date(timestamp(d)).toUTCString(),iso=d=>new Date(timestamp(d)).toISOString();
  const rss=`<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">\n<channel><title>${xml(PUBLICATION)}</title><link>${SITE}/blog</link><description>${xml(PUBLICATION_DESCRIPTION)}</description><language>en</language><atom:link href="${RSS}" rel="self" type="application/rss+xml"/>${items.length?`<lastBuildDate>${new Date(latest).toUTCString()}</lastBuildDate>`:''}\n${items.map(r=>`<item><title>${xml(r.title)}</title><link>${xml(r.url)}</link><guid isPermaLink="true">${xml(r.url)}</guid><pubDate>${rssDate(r.publishedAt)}</pubDate><description>${xml(r.description)}</description>${r.authors.map(a=>`<dc:creator>${xml(a)}</dc:creator>`).join('')}${r.section?`<category>${xml(r.section)}</category>`:''}</item>`).join('\n')}\n</channel></rss>\n`;
  const atom=`<?xml version="1.0" encoding="UTF-8"?>\n<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="en"><title>${xml(PUBLICATION)}</title><subtitle>${xml(PUBLICATION_DESCRIPTION)}</subtitle><id>${ATOM}</id><link href="${SITE}/blog"/><link rel="self" type="application/atom+xml" href="${ATOM}"/><updated>${new Date(latest).toISOString()}</updated><author><name>${xml(PUBLISHER)}</name><uri>${SITE}/about</uri></author>\n${items.map(r=>`<entry><title>${xml(r.title)}</title><id>${xml(r.url)}</id><link href="${xml(r.url)}"/><published>${iso(r.publishedAt)}</published><updated>${iso(r.modifiedAt)}</updated><summary type="text">${xml(r.description)}</summary>${r.authors.map(a=>`<author><name>${xml(a)}</name></author>`).join('')}${r.section?`<category term="${xml(r.section)}"/>`:''}</entry>`).join('\n')}\n</feed>\n`;
  return {rss,atom};
}
async function reconcile(root,records) {
  const warnings=[], approved=[];
  const registry=JSON.parse(await fs.readFile(path.join(root,'assets/data/editorial-news.json'),'utf8'));
  if(!Array.isArray(registry))throw Error('Manual editorial-news.json must contain an array.');
  const seen=new Set(),byUrl=new Map(records.map(r=>[r.url,r]));
  const blogSitemap=await fs.readFile(path.join(root,'sitemap-blog.xml'),'utf8');
  const locs=new Set([...blogSitemap.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map(m=>decode(m[1])));
  for(const r of registry){
    if(!safeCanonical(r?.url)||!plain(r?.title)||!Number.isFinite(timestamp(r?.publishedAt))){warnings.push('Invalid manual registry record: '+JSON.stringify(r));continue;}
    if(seen.has(r.url)){warnings.push('Duplicate registry URL: '+r.url);continue;}seen.add(r.url);
    const actual=byUrl.get(r.url);
    if(!actual){warnings.push('Registry URL has no eligible NewsArticle: '+r.url);continue;}
    if(actual.title!==plain(r.title)||actual.publishedAt!==r.publishedAt){warnings.push('Registry title/date differs from article: '+r.url);continue;}
    if(!locs.has(r.url)){warnings.push('Add to manual sitemap-blog.xml: '+r.url);continue;}
    approved.push(actual);
  }
  for(const r of records)if(!seen.has(r.url))warnings.push('Review before adding genuine news to manual editorial-news.json: '+r.url);
  approved.sort((a,b)=>timestamp(b.publishedAt)-timestamp(a.publishedAt)||a.url.localeCompare(b.url));
  return {warnings,approved};
}
export async function validateManual(root,records){return (await reconcile(root,records)).warnings;}
export async function run({root=process.cwd(),now=Date.now(),check=false,strict=false}={}){
  const result=await scan(root,now);const review=await reconcile(root,result.records);result.warnings.push(...review.warnings);result.approved=review.approved;
  for(const w of result.warnings)console.warn('[news warning]',w);for(const e of result.errors)console.error('[news error]',e);
  if(strict&&(result.warnings.length||result.errors.length))throw Error('News discovery validation requires editorial review.');
  if(!check){const {rss,atom}=makeFeeds(result.approved);await fs.writeFile(path.join(root,'blog/feed.xml'),rss);await fs.writeFile(path.join(root,'blog/atom.xml'),atom);}
  console.log(`[news] ${result.approved.length} approved news records; ${result.warnings.length} warnings, ${result.errors.length} excluded article errors. ${check?'Read-only check.':'Feeds generated.'} No registry, sitemap or HTML writes.`);return result;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))await run({check:process.argv.includes('--check'),strict:process.argv.includes('--strict')});
