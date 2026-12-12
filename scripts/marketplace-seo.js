import {suggestedProductMetadata} from '../assets/js/marketplace-seo-copy.js';
// Search discovery must follow the published catalogue, not the draft SKU register.
const BASE='https://kamogartistry.com';
const eligible=p=>['active','unavailable','discontinued'].includes(p.status);
const text=s=>String(s??'').replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim();
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const validPath=p=>/^\/marketplace\/products\/[a-z0-9-]+\/[a-z0-9-]+$/.test(p);
export function productSearchMetadata(p,oldTitle,oldDescription){
 const existing=p.specifications?.seoStrategy!=='automatic'&&p.pageStatus==='Existing'&&(!p.sourceName||p.name===p.sourceName);
 const defaults=suggestedProductMetadata(p);
 return {title:text(p.seoTitle)||(existing?text(oldTitle):'')||defaults.title,description:text(p.seoDescription)||(existing?text(oldDescription):'')||defaults.description};
}
const hubCopy={
 '/marketplace':['Branded Products in Uganda | Kamog Artistry (U) Ltd','Order branded apparel, corporate gifts, stationery, event displays and signage in Kampala, Uganda. Collection and nationwide delivery by arrangement.'],
 '/marketplace/products':['All Branded Products in Uganda | Kamog Artistry (U) Ltd','Browse branded apparel, promotional merchandise, banners, stationery and signage. Compare products and request an order or quotation in Uganda.'],
 '/marketplace/categories':['Shop by Product Category | Kamog Artistry (U) Ltd','Explore apparel, corporate merchandise, event displays, branded stationery and signage in Uganda. Find the right products for your business or event.'],
 '/marketplace/category/apparels':['Branded Apparel & Workwear in Uganda | Kamog Artistry (U) Ltd','Custom T-shirts, polo shirts, caps, uniforms, reflective jackets and overalls for businesses, schools, campaigns and events in Uganda.'],
 '/marketplace/category/branded-merchandise':['Branded Merchandise in Uganda | Kamog Artistry (U) Ltd','Branded mugs, flasks, umbrellas and promotional gifts for businesses, campaigns and events in Uganda. Request your preferred quantity and branding.'],
 '/marketplace/category/banners':['Banners & Event Displays in Uganda | Kamog Artistry (U) Ltd','Roll-up banners, teardrop flags, X-stands and backdrops for exhibitions, corporate events and outdoor promotions in Uganda.'],
 '/marketplace/category/stationery':['Branded Stationery in Uganda | Kamog Artistry (U) Ltd','Custom business cards, receipt books, invoice books, letterheads, pens and certificates for businesses and institutions in Uganda.'],
 '/marketplace/category/signage':['Custom Signage in Uganda | Kamog Artistry (U) Ltd','Road signs and illuminated lightboxes for businesses in Uganda. Request signage fabricated to your dimensions and installation requirements.']
};
export function marketplaceHubMetadata(url){const pair=hubCopy[url];return pair?{title:pair[0],description:pair[1]}:null;}
export function indexableProductLinks(products,categoryId){
 // Active and unavailable items are already rendered in the existing product grid.
 // Add only discontinued public pages omitted by that grid, preserving crawl paths.
 const items=products.filter(p=>p.status==='discontinued'&&(!categoryId||p.categoryId===categoryId)&&validPath(p.url));
 if(!items.length)return '';
 return `<section class="km3-section km3-wrap" aria-label="Previous products"><h2>Previous products</h2><ul>${items.map(p=>`<li><a href="${E(p.url)}">${E(p.name)}</a> — discontinued</li>`).join('')}</ul></section>`;
}
export function auditSearchPages(products,staged,categories=[]){
 const urls=new Set(),titles=new Map(),warnings=[];
 const catalogue=staged.get('marketplace/products/index.html')||'';
 for(const p of products.filter(eligible)){
  if(!validPath(p.url)||urls.has(p.url))throw Error('SEO: invalid or repeated product URL '+p.url);urls.add(p.url);
  const html=staged.get(p.url.slice(1)+'/index.html');if(!html)throw Error('SEO: no generated page for '+p.sku);
  const canon=[...html.matchAll(/<link\b[^>]*rel="canonical"[^>]*>/gi)].map(m=>m[0]);
  if(canon.length!==1||!canon[0].includes(`href="${BASE+p.url}"`))throw Error('SEO: canonical mismatch '+p.sku);
  const expected=BASE+p.url;const og=[...html.matchAll(/<meta\b[^>]*property="og:url"[^>]*>/gi)].map(m=>m[0]);if(og.length!==1||!og[0].includes(`content="${expected}"`))throw Error('SEO: Open Graph URL mismatch '+p.sku);
  const ld=[...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];if(ld.length!==1)throw Error('SEO: expected one structured data graph '+p.sku);let graph;try{graph=JSON.parse(ld[0][1])['@graph'];}catch{throw Error('SEO: malformed structured data '+p.sku);}const page=graph?.find(n=>n['@id']===expected+'#webpage'),entity=graph?.find(n=>n['@id']===expected+'#product');if(page?.url!==expected||entity?.url!==expected||page?.mainEntity?.['@id']!==entity?.['@id']||entity?.offers&&entity.offers.url!==expected)throw Error('SEO: product structured data URL mismatch '+p.sku);
  if(/<meta\b[^>]*name="robots"[^>]*content="[^\"]*noindex/i.test(html))throw Error('SEO: indexable product has noindex '+p.sku);
  const title=text(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]);if(!title)throw Error('SEO: missing title '+p.sku);
  if(titles.has(title))warnings.push(`Duplicate title: ${p.sku} and ${titles.get(title)}`);titles.set(title,p.sku);
  if(!/<meta\b[^>]*name="description"[^>]*content="[^\"]+"/i.test(html))warnings.push('Missing description: '+p.sku);
  const category=categories.find(c=>c.id===p.categoryId);const catHtml=category?staged.get(category.url.slice(1)+'/index.html')||'':'';
  if(!catalogue.includes(`href="${p.url}"`)&&!catHtml.includes(`href="${p.url}"`))warnings.push('Missing direct catalogue link: '+p.sku);
 }
 for(const w of warnings)console.warn('Marketplace SEO: '+w);
 return {eligible:urls.size,total:products.length,warnings};
}
