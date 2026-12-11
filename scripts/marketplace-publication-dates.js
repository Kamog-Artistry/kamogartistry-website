// Catalogue release metadata: no build-time dates, no publication claims for drafts.
import { createHash } from 'node:crypto';
import { legacyPage, newUrlCandidates, assertExplicitProductUrls } from './marketplace-legacy-continuity.js';
const publicStates=new Set(['active','unavailable','hidden','discontinued']);
export const validDate=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}T/.test(v)&&Number.isFinite(Date.parse(v))?new Date(v).toISOString():null;
const stable=v=>Array.isArray(v)?v.map(stable):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,stable(v[k])])):v;
const pick=(obj,keys)=>Object.fromEntries(keys.map(k=>[k,obj?.[k]??null]));
const ordered=rows=>rows.sort((a,b)=>JSON.stringify(stable(a)).localeCompare(JSON.stringify(stable(b))));
function signature(row,snapshot){
 const fields=['sku','name','category_id','subcategory','description','canonical_path','status','availability','base_price','maximum_price','pricing_model','unit_label','units_per_sale','minimum_quantity','maximum_quantity','price_approved','purchase_mode','specifications','seo_title','seo_description','replacement_sku'];
 const images=ordered((snapshot.media||[]).filter(m=>m.product_sku===row.sku&&m.approval_status==='approved'&&m.is_active).map(m=>pick(m,['file_path','image_role','display_order','colour_label','file_checksum','alt_text','image_title','rights_confirmed','include_in_schema','include_in_image_sitemap'])));
 const variants=ordered((snapshot.variants||[]).filter(v=>v.product_sku===row.sku&&v.is_active&&v.price_approved).map(v=>pick(v,['variant_code','name','price'])));
 const promotions=ordered((snapshot.promotions||[]).filter(v=>v.product_sku===row.sku&&v.status==='approved').map(v=>pick(v,['name','discount_type','discount_value','minimum_quantity','starts_at','ends_at','priority','terms'])));
 const category=pick((snapshot.categories||[]).find(c=>c.id===row.category_id),['name','is_active']);
 return createHash('sha256').update(JSON.stringify(stable({product:pick(row,fields),images,variants,promotions,category}))).digest('hex');
}
// Only carry consent from the latest validated/published snapshot, for URLs still selected.
export function pendingUrlApprovals(rows,legacy,previous){const approved=new Set(previous?.approvedNewProductUrls||[]);return newUrlCandidates(rows,legacy).filter(p=>!approved.has(p.path));}
export function mergeUrlApprovals(rows,legacy,previous,selected){
 if(!Array.isArray(selected)||new Set(selected).size!==selected.length)throw Error('Invalid explicit product URL approval list');
 const required=new Set(newUrlCandidates(rows,legacy).map(p=>p.path));const old=(previous?.approvedNewProductUrls||[]).filter(p=>required.has(p));
 // Reject unrelated/stale choices; retain previous approval for still-selected paths.
 return assertExplicitProductUrls(rows,legacy,[...new Set([...old,...selected])]);
}
export function publicationDates(snapshot,previous,legacy,now){
 const stamp=validDate(now);if(!stamp)throw Error('Invalid catalogue approval date');
 const out={};const prev=new Map((previous?.products||[]).map(p=>[p.sku,p]));
 for(const row of snapshot.products||[]){
  if(!publicStates.has(row.status))continue;
  const older=prev.get(row.sku),wasPublic=older&&publicStates.has(older.status),isLegacy=legacyPage(legacy.products.get(row.sku));
  const saved=previous?.publicationDates?.[row.sku]||{};
  const oldApproval=validDate(saved.firstApprovedAt)||(!isLegacy&&wasPublic&&(previous.approvedNewProductUrls||[]).includes(row.canonical_path)?validDate(previous.created_at):null);
  const firstApprovedAt=oldApproval||(!isLegacy?stamp:null);
  const verifiedPublishedAt=[validDate(row.published_at),validDate(saved.verifiedPublishedAt)].filter(Boolean).sort()[0]||null;
  const changed=wasPublic&&signature(row,snapshot)!==signature(older,previous);
  const lastContentApprovalAt=changed||(!wasPublic&&!isLegacy)?stamp:validDate(saved.lastContentApprovalAt)||oldApproval||null;
  out[row.sku]={firstApprovedAt,verifiedPublishedAt,lastContentApprovalAt};
 }
 return out;
}
