import fs from 'node:fs';import path from 'node:path';
export function readLegacy(root){const d=JSON.parse(fs.readFileSync(path.join(root,'data/marketplace/legacy-continuity.json'),'utf8'));return {products:new Map(d.products.map(p=>[p.sku,p])),categories:new Map(d.categories.map(c=>[c.id,c]))};}
export function legacyPage(p){return p?.pageStatus==='Existing'&&p.sourceUrl===p.url;}
export function legacyAnchor(p){return typeof p?.sourceUrl==='string'&&p.sourceUrl==='/marketplace/products#product-'+p.sku;}
export function retainedProduct(base){return {...base,status:'active',legacyContinuity:true,image:base.sourceImage,gallery:[],media:[base.sourceImage],pricing:{...base.pricing,approval:'existing-reference'},publishedAt:null};}
export function fallbackImage(p,base){return {...p,image:base.sourceImage,gallery:[],media:[base.sourceImage],legacyImage:true};}
export function categoryFallback(cat,base){return {...cat,image:base.sourceImage};}

const pageStates=new Set(['active','unavailable','hidden','discontinued']);
export function newUrlCandidates(rows,legacy){return rows.filter(p=>pageStates.has(p.status)&&!legacyPage(legacy.products.get(p.sku))).map(p=>({sku:p.sku,name:p.name,path:p.canonical_path||p.url,status:p.status})).sort((a,b)=>a.path.localeCompare(b.path));}
export function assertExplicitProductUrls(rows,legacy,approved,{exact=true}={}){const candidates=newUrlCandidates(rows,legacy),required=new Set(candidates.map(p=>p.path));const known=new Set(rows.filter(p=>!legacyPage(legacy.products.get(p.sku))).map(p=>p.canonical_path||p.url));const actual=approved===undefined?[]:approved;if(!Array.isArray(actual)||actual.some(v=>typeof v!=='string'||!known.has(v))||new Set(actual).size!==actual.length)throw Error('Invalid explicit product URL approval list');const missing=candidates.filter(p=>!actual.includes(p.path));if(missing.length)throw Error('Explicit administrator URL approval required: '+missing.map(p=>p.sku).join(', '));if(exact&&actual.some(v=>!required.has(v)))throw Error('Product URL selection changed. Review and select again.');return [...actual].sort();}
