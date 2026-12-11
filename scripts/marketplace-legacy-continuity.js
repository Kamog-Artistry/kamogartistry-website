import fs from 'node:fs';import path from 'node:path';
export function readLegacy(root){const d=JSON.parse(fs.readFileSync(path.join(root,'data/marketplace/legacy-continuity.json'),'utf8'));return {products:new Map(d.products.map(p=>[p.sku,p])),categories:new Map(d.categories.map(c=>[c.id,c]))};}
export function legacyPage(p){return p?.pageStatus==='Existing'&&p.sourceUrl===p.url;}
export function legacyAnchor(p){return typeof p?.sourceUrl==='string'&&p.sourceUrl==='/marketplace/products#product-'+p.sku;}
export function retainedProduct(base){return {...base,status:'active',legacyContinuity:true,image:base.sourceImage,gallery:[],media:[base.sourceImage],pricing:{...base.pricing,approval:'existing-reference'},publishedAt:null};}
export function fallbackImage(p,base){return {...p,image:base.sourceImage,gallery:[],media:[base.sourceImage],legacyImage:true};}
export function categoryFallback(cat,base){return {...cat,image:base.sourceImage};}
