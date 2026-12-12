import {volumeTiers} from './marketplace-volume-pricing.js';
// A firm public price is an explicit commercial decision, not a legacy price estimate.
export function approvedSellingPrice(p){
 return p?.specifications?.confirmedSellingPrice===true&&p.pricing?.approval==='approved'&&p.pricing.model==='fixed'&&p.purchaseMode==='order-request'&&Number.isSafeInteger(p.pricing.amount)&&p.pricing.amount>0;
}
export function sellingPriceSetting(old,commercial,approved,input){
 const requested=input.confirmed_selling_price;
 if(requested!==undefined&&typeof requested!=='boolean')throw Error('Invalid selling price confirmation');
 const eligible=approved&&commercial.pricing_model==='fixed'&&commercial.purchase_mode==='order-request'&&Number.isSafeInteger(commercial.base_price)&&commercial.base_price>0;
 const changed=['pricing_model','purchase_mode','base_price','unit_label','units_per_sale','minimum_quantity','maximum_quantity'].some(k=>String(old[k]??'')!==String(commercial[k]??''));
 if(requested===true&&eligible){if((old.specifications?.confirmedSellingPrice!==true||changed)&&input.confirm_commercial!==true)throw Error('Confirm the revised price and order conditions to publish a firm selling price');return true;}
 // Old clients cannot turn an estimate into a firm price or retain a stale affirmation.
 return requested===undefined&&eligible&&!changed&&old.specifications?.confirmedSellingPrice===true;
}
export function productOffer(p,url,promotions){
 if(!approvedSellingPrice(p)||p.status!=='active'||p.availability==='out-of-stock'||p.legacyContinuity)return null;
 // Scheduled/browser-only promotions can change the advertised price without a build.
 // Suppress static offer markup until there are no potentially changing published promotions.
 if(promotions?.enabled&&(promotions.promotions||[]).some(o=>o.product_sku===p.sku&&o.status==='approved'&&!o.coupon_code&&(!Number.isFinite(Date.parse(o.ends_at))||Date.parse(o.ends_at)>Date.now())))return null;
 if(volumeTiers(p).some(t=>t.min<=(p.pricing.minimumSalesUnits??1)))return null;
 const min=p.pricing.minimumSalesUnits??1,max=p.pricing.maximumSalesUnits??10000,price=p.pricing.amount*min;
 if(!Number.isSafeInteger(min)||min<1||!Number.isSafeInteger(max)||max<min||!Number.isSafeInteger(price))return null;
 const offer={'@type':'Offer',url,price,priceCurrency:'UGX',seller:{'@type':'Organization',name:'Kamog Artistry (U) Ltd'}};
 if(min>1||max!==10000)offer.eligibleQuantity={'@type':'QuantitativeValue',minValue:min,maxValue:max,unitText:p.pricing.unitLabel||'sales unit'};
 const availability={'in-stock':'InStock','limited':'LimitedAvailability','pre-order':'PreOrder','backorder':'BackOrder'}[p.availability];
 if(availability)offer.availability='https://schema.org/'+availability;
 return offer;
}
