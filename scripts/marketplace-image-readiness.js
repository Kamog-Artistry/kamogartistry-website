// Image approval is bound to the exact verified bytes, not merely a filename.
export function imageMatches(row,a){return !!a&&!!row.file_checksum&&row.file_checksum===a.file_checksum&&Number(row.file_size_bytes)===Number(a.file_size_bytes)&&Number(row.width)===Number(a.width)&&Number(row.height)===Number(a.height);}
export function imageState(row,a){if(!a)return 'missing';if(row.file_checksum&&!imageMatches(row,a))return 'changed';return row.approval_status==='approved'&&row.is_active?'approved':row.approval_status==='pending'?'pending':row.approval_status;}
const visible=new Set(['active','unavailable','hidden','discontinued']);
const legacyPage=p=>p?.pageStatus==='Existing'&&p.sourceUrl===p.url;
export function publicationBlockers(snapshot,manifest,legacy,records){
 const errors=[],products=new Map(snapshot.products.map(p=>[p.sku,p])),categories=new Map(snapshot.categories.map(c=>[c.id,c])),media=new Map(snapshot.media.map(m=>[m.file_path,m])),audit=new Map(records.map(a=>[a.file_path,a]));
 const isVisible=sku=>visible.has(products.get(sku)?.status)||(products.get(sku)?.status==='draft'&&legacyPage(legacy.products.get(sku)));
 for(const p of products.values()){
  const old=legacyPage(legacy.products.get(p.sku));
  if(['active','unavailable'].includes(p.status)&&(!p.price_approved||(p.pricing_model==='quote-only'?(p.base_price!==null||!['quote-review','disabled'].includes(p.purchase_mode)):(!Number.isSafeInteger(Number(p.base_price))||Number(p.base_price)<=0))))errors.push('Review price: '+p.name+' ('+p.sku+')');
  if(visible.has(p.status)&&!old&&!categories.get(p.category_id)?.is_active)errors.push('Activate category for '+p.name+' ('+p.category_id+')');
 }
 for(const m of manifest){const row=media.get(m.path);if(!row||row.planned_width!==m.width||row.planned_height!==m.height||row.placeholder_sha256!==m.placeholderSha256||(m.type==='Product'?row.product_sku:row.category_id)!==m.sku){errors.push('Media registration mismatch: '+m.path);continue;}
  const relevant=m.type==='Category'||isVisible(m.sku),approved=row.approval_status==='approved'&&row.is_active;
  const a=audit.get(m.path);
  if(relevant&&row.approval_status==='pending'&&row.rights_confirmed&&row.file_checksum&&a&&!imageMatches(row,a)){errors.push('Changed image needs fresh approval: '+m.path);continue;}
  const required=(m.type==='Product'&&isVisible(m.sku)&&m.role==='primary'&&!legacyPage(legacy.products.get(m.sku)))||(relevant&&approved);
  if(!required)continue;
  if(!approved||!row.rights_confirmed||!row.alt_text||!row.file_checksum||row.file_checksum===m.placeholderSha256){errors.push('Image needs approval: '+m.path);continue;}
  if(!a){errors.push('Approved image missing or not verified in deployment: '+m.path);continue;}
  if(!imageMatches(row,a)||a.width!==m.width||a.height!==m.height)errors.push('Image changed since approval — review current version: '+m.path);
 }
 return [...new Set(errors)];
}
