import {volumePrice} from './marketplace-volume-pricing.js';
// Published snapshot only. Never use client-supplied price or date for server validation.
export function activeOffers(sku,qty,promotions,now=Date.now()){
 if(!promotions?.enabled)return [];
 return (promotions.promotions||[]).filter(p=>p.product_sku===sku&&p.status==='approved'&&!p.coupon_code&&Number.isFinite(Date.parse(p.starts_at))&&Date.parse(p.starts_at)<=now&&now<Date.parse(p.ends_at)&&qty>=p.minimum_quantity).sort((a,b)=>b.priority-a.priority||String(a.id).localeCompare(String(b.id)));
}
export function offerPrice(base,p){const v=Number(p.discount_value);const n=p.discount_type==='percentage'?Math.round(base*(1-v/100)):p.discount_type==='fixed-amount'?base-v:p.discount_type==='sale-price'?v:NaN;return Number.isSafeInteger(n)&&n>0&&n<base?n:base;}
export function effectivePrice(sku,base,qty,promotions,now=Date.now()){for(const p of activeOffers(sku,qty,promotions,now)){const n=offerPrice(base,p);if(n<base)return {amount:n,offer:p};}return {amount:base,offer:null};}

// Best single discount, never a stacked promotion + volume discount.
export function productPrice(p,base,qty,promotions,now=Date.now(),lineQty=qty){const v=volumePrice(p,base,qty),promo=effectivePrice(p.sku,base,lineQty,promotions,now);return v.tier&&v.amount<promo.amount?{amount:v.amount,offer:null,tier:v.tier}: {...promo,tier:null};}
