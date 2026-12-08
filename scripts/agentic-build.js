
import {annotateContactForms,stripManagedFormAnnotations} from './agentic-forms.js';
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
const base='https://kamogartistry.com',root=process.cwd(), dataPath='assets/data/knowledge.json';
const read=p=>fs.readFileSync(p,'utf8'), write=(p,v)=>{fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,v)}, json=(p,v)=>write(p,JSON.stringify(v,null,2)+'\n');
const clean=s=>String(s??'').replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();
const attr=(tag,key)=>tag?.match(new RegExp('(?:^|\\s)'+key+'\\s*=\\s*(["\'])(.*?)\\1','i'))?.[2];
const tags=(s,t)=>[...s.matchAll(new RegExp('<'+t+'\\b[^>]*>','gi'))].map(m=>m[0]);
const meta=(s,key)=>clean(attr(tags(s,'meta').find(t=>attr(t,'name')===key),'content'));
const canonical=s=>attr(tags(s,'link').find(t=>attr(t,'rel')==='canonical'),'href');
function sitemapLocation(value) {
  const url = new URL(value);
  if (url.origin !== base) return value;
  url.pathname = url.pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '').replace(/\/+$/, '') || '/';
  return url.href;
}
// MANUAL SITEMAPS: editorial release and sitemap mutation disabled.
const files=[];function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){if(e.name.startsWith('.')||['node_modules','assets','api','scripts','dist','_agentic'].includes(e.name))continue;const f=path.join(d,e.name);if(e.isDirectory())walk(f);else if(e.name.endsWith('.html')&&e.name!=='404.html')files.push(f);}}walk(root);
const d=JSON.parse(read(dataPath));const services=new Map(d.services.map(r=>[r.url,r])), projects=new Map(d.projects.map(r=>[r.url,r]));
const sitemapFiles=fs.readdirSync(root).filter(f=>/^sitemap(?:-[\w-]+)?\.xml$/.test(f)).sort();
const sitemapPages=new Set(), pageRecords=new Map(),videoRecords=[];for(const f of sitemapFiles){for(const block of read(f).matchAll(/<url\b[^>]*>([\s\S]*?)<\/url>/g)){const body=block[1],u=clean(body.match(/<loc>(.*?)<\/loc>/s)?.[1]);if(!u.startsWith(base+'/'))continue;sitemapPages.add(u);const lastmod=clean(body.match(/<lastmod>(.*?)<\/lastmod>/s)?.[1]);if(!pageRecords.has(u))pageRecords.set(u,{url:u});if(lastmod)pageRecords.get(u).lastmod=lastmod;for(const v of body.matchAll(/<video:video>([\s\S]*?)<\/video:video>/g)){const val=k=>clean(v[1].match(new RegExp('<video:'+k+'>([\\s\\S]*?)</video:'+k+'>'))?.[1]);videoRecords.push({url:u,name:val('title'),description:val('description'),thumbnail:val('thumbnail_loc'),contentUrl:val('content_loc'),...(val('duration')?{durationSeconds:Number(val('duration'))}:{}),...(val('publication_date')?{uploadDate:val('publication_date')}:{})});}}}
const snapshots=[];const hubListed=new Set();const excluded=new Set();let forms=0;const pageSitemap=new Set();for(const f of sitemapFiles.filter(x=>!['sitemap-images.xml','sitemap-videos.xml'].includes(x))){for(const m of read(f).matchAll(/<loc>(.*?)<\/loc>/gs))pageSitemap.add(clean(m[1]));}const additions=new Map();const marker='<!-- kamog-agentic:start -->';
for(const f of files){let s=read(f);if(!/<\/head>/i.test(s))continue;const original=s;const u=canonical(s);const beforeTitle=s.match(/<title>[\s\S]*?<\/title>/i)?.[0];const beforeBody=s.match(/<body\b[\s\S]*$/i)?.[0];if(u?.startsWith(base+'/')&&!/noindex/i.test(meta(s,'robots'))){const record={url:u,name:clean(s.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]||s.match(/<title>([\s\S]*?)<\/title>/i)?.[1]),description:meta(s,'description')};if(record.name){const publicUrl=sitemapLocation(u);if(!pageSitemap.has(publicUrl)&&!new URL(publicUrl).pathname.includes('/watch/')&&!sitemapPages.has(publicUrl)){const route=new URL(publicUrl).pathname;const target=route.startsWith('/portfolio/')&&sitemapFiles.includes('sitemap-portfolio.xml')?'sitemap-portfolio.xml':route.startsWith('/blog/')&&sitemapFiles.includes('sitemap-blog.xml')?'sitemap-blog.xml':'sitemap.xml';if(!additions.has(target))additions.set(target,new Set());additions.get(target).add(publicUrl);}pageRecords.set(u,{...pageRecords.get(u),...record});const p=new URL(u).pathname;if(p.startsWith('/services/')||p.startsWith('/campaigns')||p.startsWith('/marketplace/products/'))services.set(u,{...services.get(u),...record,category:p.startsWith('/campaigns')?'campaigns':p.startsWith('/marketplace/products/')?'marketplace':p.split('/')[2]});if(p.startsWith('/portfolio/')&&!p.includes('/watch/'))projects.set(u,{...projects.get(u),...record});}}
 if(/noindex/i.test(meta(s,'robots'))){if(u)excluded.add(u);continue;}
 // Use the services hub's published ItemList, including newly listed services not yet in a sitemap.
 if(u===base+'/services'){for(const m of s.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)){try{const scan=o=>{if(!o||typeof o!=='object')return;if(o['@type']==='ItemList'&&Array.isArray(o.itemListElement)){for(const x of o.itemListElement){if(typeof x.url!=='string'||!x.url.startsWith(base+'/services/')||!x.name)continue;hubListed.add(x.url);const prev=services.get(x.url)||{};services.set(x.url,{...prev,url:x.url,name:prev.name||x.name,category:new URL(x.url).pathname.split('/')[2],sourceUrl:u});}}for(const v of Object.values(o))scan(v);};scan(JSON.parse(m[1]));}catch{}}}
 // Rebuild only our managed head block. Existing JSON-LD is left byte-for-byte intact.
 s=s.replace(/<!-- kamog-agentic:start -->[\s\S]*?<!-- kamog-agentic:end -->\n?/g,'');
 const definitions=new Set(),types=new Set();for(const match of s.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)){try{const scan=o=>{if(!o||typeof o!=='object')return;if(o['@id']&&o['@type'])definitions.add(o['@id']);if(o['@type']&&o.name===d.company.name){for(const t of [].concat(o['@type']))types.add(t);}for(const v of Object.values(o))scan(v);};scan(JSON.parse(match[1]));}catch{ /* Existing markup is preserved for manual review. */ }}
 const graph=[];if(!definitions.has(base+'/#organization')&&!['Organization','LocalBusiness','ProfessionalService'].some(t=>types.has(t)))graph.push({'@type':'Organization','@id':base+'/#organization',name:d.company.name,url:base+'/',email:d.company.email,telephone:d.company.telephone,areaServed:{'@type':'Country',name:'Uganda'}});if(!definitions.has(base+'/#website')&&!types.has('WebSite'))graph.push({'@type':'WebSite','@id':base+'/#website',name:d.company.name,url:base+'/',publisher:{'@id':base+'/#organization'}});
 const graphTag=graph.length?'<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@graph':graph}).replace(/</g,'\\u003c')+'</script>\n':'';
 s=s.replace(/<\/head>/i,`${marker}\n<link rel="ard" href="/.well-known/ard.json">\n<script type="module" src="/assets/js/agentic-tools.js"></script>\n${graphTag}<!-- kamog-agentic:end -->\n</head>`);
 // Annotate only real, existing contact forms. No autosubmit; user completes submission.
 const annotated=annotateContactForms(s,u);s=annotated.html;forms+=annotated.count;
 if(canonical(s)!==u||s.match(/<title>[\s\S]*?<\/title>/i)?.[0]!==beforeTitle)throw Error('SEO regression: '+f);const afterBody=s.match(/<body\b[\s\S]*$/i)?.[0];const stripAnnotations=stripManagedFormAnnotations;if(stripAnnotations(beforeBody)!==stripAnnotations(afterBody))throw Error('Body regression: '+f);if(s!==original)write(f,s);snapshots.push({file:path.relative(root,f),canonical:u||null,hash:crypto.createHash('sha256').update(s).digest('hex')});
}
// Include the canonical watch pages present in the published HTML, even when the video sitemap snapshot lags behind the release.
const knownVideos=new Set(videoRecords.map(r=>r.url));
for(const f of files){const s=read(f),u=canonical(s);if(!u||!u.startsWith(base+'/')||!/\/watch\//.test(u)||/noindex/i.test(meta(s,'robots'))||knownVideos.has(u))continue;for(const m of s.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)){try{const scan=o=>{if(!o||typeof o!=='object')return;if([].concat(o['@type']||[]).includes('VideoObject')&&o.name&&o.description&&o.contentUrl&&o.thumbnailUrl&&!knownVideos.has(u)){const thumb=Array.isArray(o.thumbnailUrl)?o.thumbnailUrl[0]:o.thumbnailUrl;if(typeof thumb==='string'&&typeof o.contentUrl==='string'){videoRecords.push({url:u,name:o.name,description:o.description,thumbnail:thumb,contentUrl:o.contentUrl,...(o.uploadDate?{uploadDate:o.uploadDate}:{})});knownVideos.add(u);}}for(const v of Object.values(o))scan(v);};scan(JSON.parse(m[1]));}catch{}}}
// Retain only canonical catalogue URLs present in the supplied sitemap or actual HTML; exclude known unconditional redirects.
const config=JSON.parse(read('vercel.json'));const redirects=new Set((config.redirects||[]).filter(r=>!r.has&&!r.missing&&!r.source.includes(':')).map(r=>base+r.source));
// Manual sitemap mode: discovered URLs are not written to XML.
const keep=r=>(sitemapPages.has(r.url)||pageRecords.has(r.url)||hubListed.has(r.url))&&!redirects.has(r.url)&&!excluded.has(r.url);d.services=[...services.values()].filter(keep);d.projects=[...projects.values()].filter(keep);d.pages=[...pageRecords.values()].filter(keep);if(videoRecords.length)d.videos=videoRecords.filter(keep);d.materials=d.services.filter(r=>/material|finish|sticker|packaging|paper|vinyl|laminat|print-ready|ppe|crate|drinkware/i.test(r.name+' '+r.description));json(dataPath,d);
const sections=[['Services',d.services],['Portfolio',d.projects],['Production videos',d.videos],['Company and compliance',[{name:'About',url:base+'/about'},{name:'Corporate profile',url:d.company.corporateProfileUrl},{name:'Compliance',url:d.company.complianceUrl},{name:'Contact',url:d.company.contactUrl},{name:'Request a quotation',url:d.company.rfqUrl}]]];
const lines=['# '+d.company.name,'','> '+d.company.description,''];for(const [title,rows] of sections){lines.push('## '+title,'');for(const r of rows)lines.push(`- [${clean(r.name).replace(/[\[\]]/g,'')}](${r.url})${r.description?': '+clean(r.description):''}`);lines.push('');}write('llms.txt',lines.join('\n'));write('llms-full.txt',lines.join('\n')+'\n## Contact\n\n'+d.company.email+' · '+d.company.telephone+'\n\n## Source catalogue\n\n'+base+'/assets/data/knowledge.json\n');
// Manual robots.txt mode: keep existing sitemap declarations unchanged.
json('scripts/build-report.json',{pages:snapshots,formsAnnotated:forms,services:d.services.length,projects:d.projects.length,videos:d.videos.length,sitemapFiles,scope:'Local build only; live HTTP, browser and accessibility tests required.'});console.log(`Agentic build: ${snapshots.length} pages, ${forms} forms, ${d.services.length} services, ${d.projects.length} projects, ${d.videos.length} videos`);

// Assistant-only corpus: published canonical HTML, never private routes or hidden form values.
const assistantPages=[];
const blockedAssistantPath=/^\/(?:admin|api|clients|checkout|cart|track-order|account|login|private|internal)(?:\/|$)/i;
const stripContent=html=>clean(html.replace(/<!--[\s\S]*?-->/g,'').replace(/<(script|style|noscript|template|form|nav|footer|header|svg|dialog)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,' ').replace(/<[^>]*\b(?:hidden|aria-hidden=["']true["'])[^>]*>[\s\S]*?<\/[^>]+>/gi,' '));
for(const f of files){
 const html=read(f),u=canonical(html);if(!u||!u.startsWith(base+'/')||!pageSitemap.has(u)&&!d.pages.some(r=>r.url===u)||redirects.has(u)||excluded.has(u)||/noindex/i.test(meta(html,'robots')))continue;
 const parsed=new URL(u);if(parsed.origin!==base||parsed.search||parsed.hash||blockedAssistantPath.test(parsed.pathname)||/\b(?:draft|preview|test|staging|backup)\b/i.test(parsed.pathname))continue;
 const main=html.match(/<main\b[^>]*>([\s\S]*?)<\/main\s*>/i)?.[1]||html.match(/<body\b[^>]*>([\s\S]*?)<\/body\s*>/i)?.[1]||'';
 const text=stripContent(main).slice(0,24000);if(!text)continue;
 const name=clean(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]||html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]);
 assistantPages.push({url:u,name,description:meta(html,'description'),text});
}
d.assistantPages=[...new Map(assistantPages.map(r=>[r.url,r])).values()];json(dataPath,d);
console.log(`K Assistant public knowledge: ${d.assistantPages.length} canonical pages`);
