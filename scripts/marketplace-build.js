import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const read=(root,name)=>JSON.parse(fs.readFileSync(path.join(root,'data/marketplace',name+'.json'),'utf8'));
export const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const unesc=s=>String(s??'').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'");
const attr=(html,k)=>unesc(html.match(new RegExp('(?:^|\\s)'+k+'="([^"]*)"'))?.[1]||'');
const setAttr=(tag,k,v)=>{const re=new RegExp('\\s'+k+'="[^"]*"');return re.test(tag)?tag.replace(re,()=>` ${k}="${esc(v)}"`):tag.replace(/\s*\/?>$/,m=>` ${k}="${esc(v)}"${m}`)};
const money=n=>'UGX '+Number(n).toLocaleString('en-US');
const key=s=>unesc(s).toLowerCase().replace(/[^a-z0-9]/g,'');
const safeLocal=s=>typeof s==='string'&&s.startsWith('/')&&!s.startsWith('//')&&!/\\|[\s<>"']/.test(s)&&!s.split('/').includes('..');
const isAmount=n=>Number.isSafeInteger(n)&&n>0;
export function loadCatalogue(root){
 const {products}=read(root,'products'),categories=read(root,'categories'),collections=read(root,'collections'),settings=read(root,'settings'),promotions=read(root,'promotions');
 if(!Array.isArray(products)||!products.length)throw Error('Product records required');
 const bySku=new Map(),byUrl=new Map(),byName=new Map();const categoryIds=new Set(categories.map(c=>c.id));
 for(const p of products){const x=p.pricing;
  if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.sku)||bySku.has(p.sku)||!p.name||!p.description||!categoryIds.has(p.categoryId)||!safeLocal(p.url)||!safeLocal(p.image)||!p.image.startsWith('/assets/img/')||(x.model==='quote-only'?(x.amount!==null||!['quote-only','disabled'].includes(p.purchaseMode)):!isAmount(x.amount))||x.currency!=='UGX'||!['fixed','range','starting','estimate','size-reference','quote-only'].includes(x.model)||(!Number.isSafeInteger(x.unitsPerSale)||x.unitsPerSale<1||x.unitsPerSale>10000)||!Array.isArray(p.gallery)||p.gallery.some(a=>!safeLocal(a)||!a.startsWith('/assets/img/'))||x.model==='range'&&(!isAmount(x.maximum)||x.maximum<x.amount))throw Error('Invalid product: '+p.sku);
  if(!Array.isArray(x.variants)||!Array.isArray(x.tiers)||x.tiers.length)throw Error('Quantity tiers require checkout integration: '+p.sku);
  if((x.variants||[]).some(v=>!isAmount(v.amount)||!v.id||!v.label))throw Error('Invalid variant: '+p.sku);
  if(byUrl.has(p.url))throw Error('Duplicate product URL: '+p.url);
  bySku.set(p.sku,p);byUrl.set(p.url,p);byName.set(key(p.name),p);if(p.sourceName)byName.set(key(p.sourceName),p);
 }
 for(const c of categories)if(!safeLocal(c.url)||!safeLocal(c.image))throw Error('Invalid category '+c.id);
 for(const [group,ids] of Object.entries(collections.home)){if(!Array.isArray(ids)||new Set(ids).size!==ids.length||ids.some(id=>!bySku.has(id)))throw Error('Invalid collection '+group)}
 if(!Array.isArray(promotions.promotions)||typeof promotions.enabled!=='boolean')throw Error('Invalid promotions');
 for(const p of promotions.promotions)if(!bySku.has(p.product_sku)||p.status!=='approved'||!['percentage','fixed-amount','sale-price'].includes(p.discount_type)||!Number.isFinite(Date.parse(p.starts_at))||Date.parse(p.ends_at)<=Date.parse(p.starts_at)||!Number.isSafeInteger(Number(p.minimum_quantity))||p.minimum_quantity<1||p.coupon_code)throw Error('Invalid published offer');
 if(settings.checkoutMode!=='request-only'||settings.allowOnlinePayment||settings.currency!=='UGX')throw Error('Payment activation requires separate checkout implementation');
 return {products,categories,collections,settings,promotions,bySku,byUrl,byName};
}
export function priceParts(p){const x=p.pricing;
 if(x.model==='quote-only')return ['Request a quotation',x.unitLabel];
 if(x.model==='size-reference'){const amounts=[x.amount,...x.variants.map(v=>v.amount)];return [money(Math.min(...amounts))+' – '+money(Math.max(...amounts)), 'depending on dimensions · request quotation']}
 if(x.model==='range')return [money(x.amount)+' – '+money(x.maximum),x.unitLabel];
 return [(x.model==='starting'?'From ':'')+money(x.amount),x.unitLabel];
}
const priceText=p=>priceParts(p).join(' · ');
const articleRE=/<article\b[^>]*>[\s\S]*?<\/article>/g;
export function updateCard(block,p){const [label,unit]=priceParts(p);
 let b=block.replace(/<div class="price">[\s\S]*?<\/div>/,()=>`<div class="price">${esc(label)}<small>${esc(unit)}</small></div>`);
 b=b.replace(/(<h[23]\b[^>]*class="product-card-title"[^>]*>)[\s\S]*?(<\/h[23]>)/,(_,a,z)=>a+esc(p.name)+z);
 b=b.replace(/(<p class="product-card-text">)[\s\S]*?(<\/p>)/,(_,a,z)=>a+esc(p.description)+z);
 b=b.replace(/<img\b[^>]*>/,tag=>setAttr(setAttr(tag,'src',p.image),'alt',p.name+' by Kamog Artistry (U) Ltd'));
 b=b.replace(/<a\b[^>]*>/g,tag=>{const href=attr(tag,'href');return href.startsWith('/marketplace/products')?setAttr(tag,'href',p.url):tag});
 b=b.replace(/<(?:button|a)\b[^>]*data-product-id="[^"]+"[^>]*>[\s\S]*?<\/(?:button|a)>/g,element=>{
   let tag=element.match(/^<[^>]+>/)[0];for(const [k,v] of Object.entries({'data-product-id':p.sku,'data-product-sku':p.sku,'data-product-name':p.name,'data-product-category':p.category,'data-product-description':p.description,'data-product-price':p.pricing.amount,'data-product-image':p.image,'data-product-url':p.url}))tag=setAttr(tag,k,v);
   if(p.pricing.model==='quote-only'||p.purchaseMode==='quote-only'||p.purchaseMode==='disabled'||p.status==='unavailable'||p.availability==='out-of-stock'||(p.pricing.minimumSalesUnits||1)>1||p.pricing.maximumSalesUnits===1){tag=tag.replace(/^<button\b/,'<a').replace(/\sdata-home-add-to-cart(?:="[^"]*")?/g,'').replace(/\sdata-product-id="[^"]*"/g,'').replace(/\stype="button"/g,'');tag=setAttr(tag,'href',p.url);return tag+'View product</a>';}
   if(p.pricing.model==='size-reference'){
    tag=tag.replace(/^<button\b/,'<a').replace(/\sdata-home-add-to-cart(?:="[^"]*")?/g,'').replace(/\stype="button"/g,'');tag=setAttr(tag,'href','/marketplace/quote-request');return tag+'Confirm size &amp; price</a>';
   }
   return tag+element.slice(element.indexOf('>')+1);
 });
 return b;
}
const skuOf=b=>attr(b,'data-product-id');
function replaceCollection(html,opening,ids,templates,c){
 const re=new RegExp('('+opening+')(\\s*(?:<article\\b[^>]*>[\\s\\S]*?<\\/article>\\s*)+)(<\\/div>)');
 if(!re.test(html))throw Error('Homepage collection container not found: '+opening);
 return html.replace(re,(_,a,body,z)=>{const local=new Map([...body.matchAll(articleRE)].map(m=>[skuOf(m[0]),m[0]]));return a+'\n'+ids.map(id=>{const t=local.get(id)||templates.get(id);if(!t)throw Error('No existing card template for '+id);return updateCard(t,c.bySku.get(id));}).join('\n')+'\n'+z});
}
function syncHome(html,c,templates){
 html=replaceCollection(html,'<div\\b[^>]*aria-label="Featured products"[^>]*>',c.collections.home.featured,templates,c);
 for(const [id,group] of [['trending-title','popular'],['recommended-title','recommended']]){
  let found=false;html=html.replace(/<section\b[^>]*>[\s\S]*?<\/section>/g,s=>{if(attr(s.match(/^<[^>]+>/)[0],'aria-labelledby')!==id)return s;found=true;return replaceCollection(s,'<div class="catalog-grid">',c.collections.home[group],templates,c)});if(!found)throw Error('Missing home section '+id);
 }return html;
}
export function syncHTML(html,relative,c,templates=new Map()){
 const marketplace=relative.startsWith('marketplace/');
 if(relative==='marketplace/index.html')html=syncHome(html,c,templates);
 html=html.replace(articleRE,b=>{const sku=skuOf(b);if(!sku)return b;const p=c.bySku.get(sku);if(!p){if(marketplace)throw Error('Unknown SKU '+sku+' in '+relative);return b;}return p.status&&!'active unavailable'.split(' ').includes(p.status)?'':updateCard(b,p)});
 // Price lists have stable SKU markers after first build; original source is matched by name only once.
 html=html.replace(/<ul class="quick-price-list">[\s\S]*?<\/ul>/g,list=>list.replace(/<li\b[^>]*>[\s\S]*?<\/li>/g,item=>{const name=item.match(/<strong>(.*?)<\/strong>/s)?.[1];const p=c.bySku.get(attr(item,'data-marketplace-sku'))||c.byName.get(key(name));if(!p)return item;if(p.status&&!['active','unavailable'].includes(p.status))return '';return item.replace(/^<li[^>]*>/,t=>setAttr(t,'data-marketplace-sku',p.sku)).replace(/<strong>[\s\S]*?<\/strong>/,()=>`<strong>${esc(p.name)}</strong>`).replace(/<span>[\s\S]*?<\/span>/,()=>`<span>${esc(priceText(p))}</span>`)}));
 // Update category minimums from the same current catalogue, including size references.
 const minimum=cat=>Math.min(...c.products.filter(p=>p.categoryId===cat&&isAmount(p.pricing.amount)).map(p=>Math.min(p.pricing.amount,...p.pricing.variants.map(v=>v.amount))));const minimumLabel=cat=>Number.isFinite(minimum(cat))?money(minimum(cat)):'Request quotation';
 html=html.replace(/<a\b[^>]*data-category-link="[^"]+"[^>]*>[\s\S]*?<\/a>/g,b=>{const cat=c.categories.find(x=>x.name===attr(b,'data-category-link'));if(!cat)return b;return b.replace(/\d+ products/,c.products.filter(p=>p.categoryId===cat.id).length+' products').replace(/From UGX [\d,]+/, Number.isFinite(minimum(cat.id))?'From '+minimumLabel(cat.id):minimumLabel(cat.id))});
 const cat=c.categories.find(x=>relative===x.url.slice(1)+'/index.html');if(cat)html=html.replace(/(<div class="hero-stat-value">)UGX [\d,]+(<\/div>)/g,(_,a,z)=>a+minimumLabel(cat.id)+z);
 // Generic SKU-bound placements allow campaigns and service pages to consume the same catalogue.
 html=html.replace(/<(span|strong|p)\b[^>]*data-marketplace-field="(?:price|name|description|unit)"[^>]*>[\s\S]*?<\/\1>/g,b=>{const tag=b.match(/^<[^>]+>/)[0],p=c.bySku.get(attr(tag,'data-marketplace-sku'));if(!p)throw Error('Invalid marketplace placement in '+relative);const f=attr(tag,'data-marketplace-field'),v=p.status&&!['active','unavailable'].includes(p.status)?(f==='name'?p.name:'Unavailable'):f==='price'?priceParts(p)[0]:f==='unit'?priceParts(p)[1]:p[f];return tag+esc(v)+b.match(/<\/[^>]+>$/)[0]});
 // A stable original-image mapping also updates hero, thumbnail and social metadata references outside cards.
 const imageMap=new Map([...c.products,...c.categories].filter(p=>!c.settings.adminControlledPublication||(!p.status||['active','unavailable','hidden','discontinued'].includes(p.status))&&p.image).map(p=>[p.sourceImage||p.image,p.image]));
 html=html.replace(/<(?:img|meta|link)\b[^>]*>/g,tag=>{for(const a of ['src','content','href']){const current=attr(tag,a);const absolute=current.startsWith(c.settings.origin+'/');const local=absolute?current.slice(c.settings.origin.length):current;const next=imageMap.get(local);if(next&&next!==local)tag=setAttr(tag,a,(absolute?c.settings.origin:'')+next);}return tag;});
 const page=c.byUrl.get('/'+relative.replace(/\/index\.html$/,''));
 if(page&&page.pageStatus==='Existing'){
  const price=`<!-- KA:PRODUCT-REFERENCE:START --><p class="marketplace-reference-price" data-marketplace-sku="${esc(page.sku)}"><strong>${esc(priceParts(page)[0])}</strong> · ${esc(priceParts(page)[1])}. Final quotation subject to confirmed requirements.</p><!-- KA:PRODUCT-REFERENCE:END -->`;
  if(html.includes('<!-- KA:PRODUCT-REFERENCE:START -->'))html=html.replace(/<!-- KA:PRODUCT-REFERENCE:START -->[\s\S]*?<!-- KA:PRODUCT-REFERENCE:END -->/,()=>price);
  else{const re=/(<div class="home-hero-copy">[\s\S]*?<\/h1>\s*<p>[\s\S]*?<\/p>)/;if(!re.test(html))throw Error('Product hero not found: '+relative);html=html.replace(re,(_,a)=>a+price)}
  // Existing quote-first pages have no verified Offer. Do not manufacture one.
  html=html.replace(/<script\b[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/g,b=>{const head=b.match(/^<[^>]+>/)[0];let data;try{data=JSON.parse(b.slice(head.length,-9))}catch{return b}let changed=false;function visit(n){if(!n||typeof n!=='object')return;if(Array.isArray(n)){n.forEach(visit);return}if([n['@type']].flat().includes('Product')&&n.sku===page.sku){n.image=[page.image,...page.gallery].map(x=>c.settings.origin+x);changed=true;}Object.values(n).forEach(visit)}visit(data);return changed?head+JSON.stringify(data).replace(/</g,'\\u003c')+'</script>':b});
 }
 // Embed the same generated browser catalogue before scripts that read legacy carts.
 if(marketplace||/\/assets\/js\/cart\.js/.test(html)){
   const tag='<script src="/assets/js/marketplace-catalogue.generated.js"></script>';
   if(!html.includes(tag))html=html.replace(/<\/head>/i,()=>tag+'\n</head>');
 }
 if(marketplace&&/\bfunction getCart\(\)/.test(html))html=html.replace(/(const parsed = safeJsonParse\(localStorage\.getItem\(CART_KEY\), \[\]\);\s*)return Array\.isArray\(parsed\) \? parsed : \[\];/g,(_,a)=>a+'return window.KamogMarketplace ? window.KamogMarketplace.refreshCart(parsed) : (Array.isArray(parsed) ? parsed : []);');
 return html;
}
function files(dir,root=dir){const out=[];for(const e of fs.readdirSync(dir,{withFileTypes:true})){if(e.isSymbolicLink()||e.name.startsWith('.')||['node_modules','staging-only','coverage','test','tests'].includes(e.name))continue;const f=path.join(dir,e.name);if(e.isDirectory())out.push(...files(f,root));else if(e.name.endsWith('.html'))out.push(path.relative(root,f).split(path.sep).join('/'))}return out;}
export function browserSnapshot(c){const data=c.products.filter(p=>!p.status||['active','unavailable','hidden','discontinued'].includes(p.status)).map(p=>({sku:p.sku,name:p.name,image:p.image,url:p.url,description:p.description,category:p.category,status:p.status,availability:p.availability,purchaseMode:p.purchaseMode,pricing:{amount:p.pricing.amount,model:p.pricing.model,unitLabel:p.pricing.unitLabel,unitsPerSale:p.pricing.unitsPerSale}}));return '/* Generated by marketplace-build.js. Do not edit. */\n'+`(()=>{const records=${JSON.stringify(data).replace(/</g,'\\u003c')};const bySku=new Map(records.map(p=>[p.sku,p]));const notices=new Set();function refreshCart(input){return (Array.isArray(input)?input:[]).map(item=>{if(!item||typeof item!=='object')return item;const p=bySku.get(item.sku)||bySku.get(item.id)||bySku.get(item.slug);if(!p)return item;const opts=item.options&&typeof item.options==='object'?Object.keys(item.options).filter(k=>k.toLowerCase()!=='category'):[];if(p.pricing.model!=='fixed'||p.purchaseMode!=='order-request'||p.status!=='active'||p.availability==='out-of-stock'||opts.length){notices.add(p.name+': confirm current specifications and price before ordering.');return item;}const old=Number(String(item.price??item.unitPrice??0).replace(/[^0-9.]/g,''));if(old!==p.pricing.amount)notices.add(p.name+': price updated to UGX '+p.pricing.amount.toLocaleString('en-US')+' ('+p.pricing.unitLabel+').');return {...item,name:p.name,price:p.pricing.amount,unitPrice:p.pricing.amount,image:p.image,url:p.url,description:p.description,category:p.category};});}function renderNotice(){if(!/\\/marketplace\\/(cart|checkout|quote-request)\\/?(?:index\\.html)?$/.test(location.pathname)||!notices.size)return;let el=document.getElementById('ka-catalogue-notice');if(!el){el=document.createElement('p');el.id='ka-catalogue-notice';el.setAttribute('role','status');const main=document.querySelector('main');if(!main)return;main.prepend(el);}el.textContent=Array.from(notices).join(' ');}window.KamogMarketplace=Object.freeze({get:id=>bySku.get(id),refreshCart});document.addEventListener('DOMContentLoaded',()=>{try{refreshCart(JSON.parse(localStorage.getItem('kamog_cart')||'[]'));}catch{}renderNotice();});})();\n`;}
export function build(root){const c=loadCatalogue(root);const catalog=fs.readFileSync(path.join(root,'marketplace/products/index.html'),'utf8');const templates=new Map([...catalog.matchAll(articleRE)].filter(m=>skuOf(m[0])).map(m=>[skuOf(m[0]),m[0]]));for(const p of c.products){if(!templates.has(p.sku))throw Error('Catalogue card not found: '+p.sku);if(p.pageStatus==='Existing'&&!fs.existsSync(path.join(root,p.url.slice(1),'index.html')))throw Error('Existing product page missing: '+p.url);}const staged=new Map();let cardCount=0;for(const relative of files(root)){const raw=fs.readFileSync(path.join(root,relative),'utf8');if(!relative.startsWith('marketplace/')&&!/data-product-id=|data-marketplace-field=|\/assets\/js\/cart\.js|\/assets\/img\/marketplace\/products\//.test(raw))continue;const result=syncHTML(raw,relative,c,templates);if(result!==raw)staged.set(relative,result);cardCount+=(result.match(/data-product-price="/g)||[]).length;}
 const cartPath='assets/js/cart.js';const cart=fs.readFileSync(path.join(root,cartPath),'utf8');const re=/return list\.map\(normalizeCartItem\)\.filter\(Boolean\);/;if(!re.test(cart)&&!cart.includes('window.KamogMarketplace.refreshCart(list)'))throw Error('Shared cart read function changed; inspect before deployment');if(re.test(cart))staged.set(cartPath,cart.replace(re,'return (window.KamogMarketplace ? window.KamogMarketplace.refreshCart(list) : list).map(normalizeCartItem).filter(Boolean);'));
 for(const p of [...c.products,...c.categories])for(const a of [p.image,...(p.gallery||[])])if((a!==(p.sourceImage||p.image))&&!fs.existsSync(path.join(root,a.slice(1))))throw Error('New image file missing: '+a);
 const missing=c.products.filter(p=>!fs.existsSync(path.join(root,p.image.slice(1)))).map(p=>p.sku);if(missing.length)console.warn('Existing cover paths missing (not replaced with placeholders): '+missing.join(', '));
 staged.set('assets/js/marketplace-catalogue.generated.js',browserSnapshot(c));for(const [f,s] of staged){const dest=path.join(root,f);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,s)}console.log(`Marketplace: ${c.products.length} products; ${cardCount} priced placements; ${staged.size} files synchronised; ${missing.length} cover paths missing.`);return {staged,cardCount,missing};}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))build(process.cwd());
