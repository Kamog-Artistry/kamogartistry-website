import { readFileSync } from 'node:fs';
const file = new URL('../assets/data/editorial-news.json', import.meta.url);
const SITE='https://kamogartistry.com';
const period=48*60*60*1000;
const escapeXML=text=>String(text).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');
function timestampOf(value){if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2}))?$/.test(value))return NaN;const d=new Date(value.slice(0,10)+'T00:00:00Z');if(!Number.isFinite(+d)||d.toISOString().slice(0,10)!==value.slice(0,10))return NaN;return Date.parse(value.length===10?value+'T00:00:00+03:00':value);}
function valid(item){if(!item||typeof item.title!=='string'||!item.title.trim()||!Number.isFinite(timestampOf(item.publishedAt)))return false;try{const u=new URL(item.url);return u.origin===SITE&&!u.hash&&!u.search&&/^\/blog\/[a-z0-9][a-z0-9-]*(?:\/[a-z0-9][a-z0-9-]*)*$/.test(u.pathname)&&!/(?:^|\/)(watch|drafts?|preview|staging|test|backup)(?:\/|$)/i.test(u.pathname);}catch{return false;}}
// No sitemap file is generated or modified. Serve the manually maintained registry,
// retaining the existing rolling 48-hour behavior required for news metadata.
export function newsSitemap(records,now=Date.now()){
 if(!Array.isArray(records))throw Error('Invalid manual news registry');
 const seen=new Set();const eligible=records.filter(valid).filter(item=>{const age=now-timestampOf(item.publishedAt);if(age<0||age>=period||seen.has(item.url))return false;seen.add(item.url);return true;}).sort((a,b)=>timestampOf(b.publishedAt)-timestampOf(a.publishedAt)).slice(0,1000);
 return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">\n'+eligible.map(item=>'  <url>\n    <loc>'+escapeXML(item.url)+'</loc>\n    <news:news>\n      <news:publication><news:name>Kamog Artistry (U) Ltd</news:name><news:language>en</news:language></news:publication>\n      <news:publication_date>'+escapeXML(item.publishedAt)+'</news:publication_date>\n      <news:title>'+escapeXML(item.title)+'</news:title>\n    </news:news>\n  </url>\n').join('')+'</urlset>\n';
}
export default function handler(req,res){
 if(req.method!=='GET'&&req.method!=='HEAD'){res.setHeader('Allow','GET, HEAD');return res.status(405).end();}
 res.setHeader('Content-Type','application/xml; charset=utf-8');res.setHeader('Cache-Control','no-store');
 try{const body=newsSitemap(JSON.parse(readFileSync(file,'utf8')));return req.method==='HEAD'?res.status(200).end():res.status(200).send(body);}catch(e){console.error('[news sitemap]',e);return res.status(503).end();}
}
