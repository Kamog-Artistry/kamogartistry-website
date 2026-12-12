import fs from 'node:fs';
import path from 'node:path';
const BASE='https://kamogartistry.com';
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pagePath=p=>typeof p==='string'&&/^\/marketplace\/(?:products\/[a-z0-9-]+\/[a-z0-9-]+|category\/[a-z0-9-]+)$/.test(p);
const imagePath=p=>typeof p==='string'&&/^\/assets\/img\/marketplace\/(?:products|categories)\/[a-z0-9/-]+\.(?:webp|jpg)$/.test(p)&&!p.includes('//');
const core=['/marketplace','/marketplace/products','/marketplace/categories','/marketplace/delivery','/marketplace/payment-terms','/marketplace/terms'];
export const sitemapNames=['sitemap-marketplace.xml','sitemap-marketplace-images.xml'];
const roleEligible=role=>typeof role==='string'&&(role==='primary'||role==='category-hero'||role==='gallery'||role.startsWith('gallery-')||role.startsWith('schema-'));
const xml=(entries,images=false)=>`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"${images?' xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"':''}>\n${entries.join('\n')}\n</urlset>\n`;
export function buildMarketplaceSitemaps(records,categories,mediaFor,{adminControlled=false}={}){
 const pages=[...categories,...records];
 for(const p of pages)if(!pagePath(p.url))throw Error('Invalid marketplace sitemap path: '+p.url);
 const paths=[...new Set([...core,...pages.map(p=>p.url)])];
 const dates=new Map(records.map(p=>[p.url,[p.lastContentApprovalAt,p.verifiedPublishedAt].filter(d=>typeof d==='string'&&Number.isFinite(Date.parse(d))).sort((a,b)=>Date.parse(a)-Date.parse(b)).at(-1)]));
 const entries=paths.map(u=>`<url><loc>${E(BASE+u)}</loc>${dates.get(u)?`<lastmod>${E(new Date(dates.get(u)).toISOString())}</lastmod>`:''}</url>`);
 const imageEntries=[];let images=0;
 for(const p of pages){
  const refs=[...new Set(p.media||[])].map(mediaFor).filter(m=>m&&imagePath(m.path)&&roleEligible(m.role)&&m.includeInImageSitemap!==false&&(!adminControlled||m.approved===true||m.legacy===true));
  const ims=[...new Set(refs.map(m=>m.path))];if(!ims.length)continue;
  images+=ims.length;imageEntries.push(`<url><loc>${E(BASE+p.url)}</loc>${ims.map(src=>`<image:image><image:loc>${E(BASE+src)}</image:loc></image:image>`).join('')}</url>`);
 }
 return {entries,productXML:xml(entries),imageXML:xml(imageEntries,true),imagePages:imageEntries.length,images};
}
export function mergeMarketplaceRoot(s,entries){
 if(!s.includes('</urlset>'))throw Error('Invalid root sitemap');
 const managed=u=>{try{const x=new URL(u);return x.origin===BASE&&(/^\/marketplace(?:\/|$)/.test(x.pathname));}catch{return false;}};
 // Replace only marketplace URLs, including stale transactional and slash variants.
 const clean=s.replace(/<url\b[^>]*>[\s\S]*?<\/url>/g,b=>managed(b.match(/<loc>(.*?)<\/loc>/s)?.[1]?.trim())?'':b);
 return clean.replace('</urlset>',entries.join('\n')+'\n</urlset>');
}
export function marketplaceRobots(s){let t=s.trimEnd();for(const n of sitemapNames){const line='Sitemap: '+BASE+'/'+n;if(!t.split(/\r?\n/).some(x=>x.trim()===line))t+='\n'+line;}return t+'\n';}
export function writeMarketplaceSitemaps(root,records,categories,mediaFor,options){
 const r=buildMarketplaceSitemaps(records,categories,mediaFor,options),f=path.join(root,'sitemap.xml');
 fs.writeFileSync(f,mergeMarketplaceRoot(fs.readFileSync(f,'utf8'),r.entries));
 fs.writeFileSync(path.join(root,sitemapNames[0]),r.productXML);fs.writeFileSync(path.join(root,sitemapNames[1]),r.imageXML);
 const robots=path.join(root,'robots.txt');if(fs.existsSync(robots))fs.writeFileSync(robots,marketplaceRobots(fs.readFileSync(robots,'utf8')));
 return r;
}
