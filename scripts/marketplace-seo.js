// Search discovery must follow the published catalogue, not the draft SKU register.
const BASE='https://kamogartistry.com';
const eligible=p=>['active','unavailable','discontinued'].includes(p.status);
const text=s=>String(s??'').replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim();
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const validPath=p=>/^\/marketplace\/products\/[a-z0-9-]+\/[a-z0-9-]+$/.test(p);
export function productSearchMetadata(p,oldTitle,oldDescription){
 const name=text(p.name),existing=p.pageStatus==='Existing'&&(!p.sourceName||p.name===p.sourceName);
 // Retain deliberate staff metadata and existing search titles; improve new defaults.
 const title=text(p.seoTitle)||(existing?text(oldTitle):'')||`${name} in Uganda | Kamog Artistry (U) Ltd`;
 let description=text(p.seoDescription)||(existing?text(oldDescription):'')||text(p.description);
 if(!description)description=name;
 if(!p.seoDescription&&!existing&&!/\b(?:Uganda|Kampala)\b/i.test(description))description=description.replace(/[.!?]?$/,'.')+' Request a quotation in Kampala, Uganda.';
 return {title,description};
}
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
