// Merchandising is independent of ordinary storefront collections.
export function merchandisingSnapshot(snapshot){
 const groups=(snapshot.collections||[]).filter(x=>x.id==='homepage-hero'||x.id.startsWith('featured-category-'));
 return Object.fromEntries(groups.map(g=>[g.id,{enabled:g.is_enabled===true,startsAt:g.starts_at||null,endsAt:g.ends_at||null,items:(snapshot.collection_items||[]).filter(i=>i.collection_id===g.id&&i.is_active).sort((a,b)=>a.display_order-b.display_order||a.product_sku.localeCompare(b.product_sku)).map(i=>({sku:i.product_sku,image:i.hero_image_path||null}))}]));
}
export function selectMerchandising(c,key,eligible,imageAllowed,now=Date.now()){
 const hero=key==='homepage-hero',cat=hero?null:key.slice('featured-category-'.length),limit=hero?3:5;
 const cfg=c.collections.merchandising?.[key];
 if(cfg&&(!cfg.enabled||cfg.startsAt&&Date.parse(cfg.startsAt)>now||cfg.endsAt&&Date.parse(cfg.endsAt)<=now))return [];
 const pool=c.products.filter(p=>eligible(p)&&(!cat||p.categoryId===cat));
 // Preserve current default until staff make their first selection. Never substitute for an explicitly selected SKU.
 const choices=cfg?.items?.length?cfg.items:[...pool].sort((a,b)=>Number(!!a.legacyContinuity)-Number(!!b.legacyContinuity)).map(p=>({sku:p.sku}));
 const result=[],seen=new Set();for(const item of choices){const p=pool.find(x=>x.sku===item.sku);if(!p||seen.has(p.sku))continue;const image=hero&&item.image&&imageAllowed(p,item.image)?item.image:p.image;if(hero&&!image)continue;seen.add(p.sku);result.push({...p,heroImage:image});if(result.length===limit)break;}return result;
}
