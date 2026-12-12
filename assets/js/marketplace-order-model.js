import {assertSameDay,validateCustomisation} from './marketplace-product-options.js';
import {productPrice} from './marketplace-offers.js';
import {validateDeliveryPreference} from './marketplace-delivery.js';
// Shared commercial rules. All amounts are reference estimates, not payable invoices.
export const listed=p=>['active','unavailable'].includes(p.status);
export const published=p=>['active','unavailable','hidden','discontinued'].includes(p.status);
export const indexable=p=>['active','unavailable','discontinued'].includes(p.status);
export const orderable=p=>p.status==='active'&&p.availability!=='out-of-stock'&&p.purchaseMode!=='disabled';
export function evaluateLine(p,qty,requirements='',now=Date.now(),promotions={enabled:false,promotions:[]},volumeQty=qty){
 if(!p||!orderable(p))throw Error('A product is no longer available to order. Review your cart.');
 if(!Number.isSafeInteger(qty)||qty<1||qty>10000||qty<(p.pricing.minimumSalesUnits||1)||(p.pricing.maximumSalesUnits!=null&&qty>p.pricing.maximumSalesUnits))throw Error('Invalid quantity for '+p.name+'. Enter a valid whole number.');
 if(typeof requirements!=='string'||requirements.length>6000)throw Error('Please shorten your product specifications to 6,000 characters or fewer.');
 validateCustomisation(p,requirements);
 let amount=p.pricing.model==='fixed'&&p.purchaseMode==='order-request'?p.pricing.amount:null;
 if(amount!==null&&(!Number.isSafeInteger(amount)||amount<=0))throw Error('A price for this product could not be confirmed. Please request a quotation.');
 if(amount!==null)amount=productPrice(p,amount,volumeQty,promotions,now,qty).amount;
 return {sku:p.sku,name:p.name,qty,unitsPerSale:p.pricing.unitsPerSale,unitLabel:p.pricing.unitLabel,amount,total:amount===null?null:amount*qty,requirements};
}
export function validateCombinedQuantities(lines,products){const bySku=new Map(products.map(p=>[p.sku,p])),totals=new Map();for(const l of lines){if(!l||typeof l.sku!=='string')throw Error('Invalid product.');const p=bySku.get(l.sku);if(!p||!orderable(p))throw Error('A product is no longer available to order. Review your cart.');if(!Number.isSafeInteger(l.qty)||l.qty<1)throw Error('Invalid product quantity');const total=(totals.get(l.sku)||0)+l.qty;const max=Math.min(10000,p.pricing.maximumSalesUnits??10000);if(total>max)throw Error('Maximum order quantity for '+p.name+' is '+max+' sales unit(s). Review your cart.');totals.set(l.sku,total);}return totals;}
export function validateRequest(raw,products,promotions,deliveryPolicy){
 let b;try{b=JSON.parse(raw)}catch{throw Error('Please refresh checkout and review your cart.');}
 if(!b||b.version!==2||!Array.isArray(b.items)||b.items.length<1||b.items.length>30||!['pickup','delivery','installation'].includes(b.delivery))throw Error('Check your products and collection or delivery selection.');
 const clean=(x,max)=>{if(typeof x!=='string'||x.length>max)throw Error('Check the length of your order details.');return x.replace(/[\u0000-\u001f]/g,' ').trim()};
 const cleanRequirements=x=>{if(typeof x!=='string'||x.length>6000)throw Error('Check the length of your product specifications.');return x.replace(/[\u0000-\u0009\u000b-\u001f]/g,' ').trim();};
 const location=clean(b.location||'',500),notes=clean(b.notes||'',1500);if(b.delivery!=='pickup'&&!location)throw Error('Enter the delivery or installation location.');
 const deliveryDetails=deliveryPolicy?validateDeliveryPreference(b,deliveryPolicy):null;
 const map=new Map(products.map(p=>[p.sku,p]));const totals=validateCombinedQuantities(b.items,products),now=Date.now();const lines=b.items.map(x=>{if(!x||typeof x.sku!=='string')throw Error('Invalid product.');const l=evaluateLine(map.get(x.sku),x.qty,cleanRequirements(x.requirements||''),now,promotions,totals.get(x.sku));if(x.expectedAmount!==l.amount)throw Error('A product price or availability changed. Reload the marketplace and review your cart.');return l});
 validateCombinedQuantities(lines,products);
 if(b.deliveryPreference==='same-day'){assertSameDay(lines,products);if(deliveryDetails&&!deliveryDetails.windowOpen)throw Error('The same-day cutoff has passed. Select earliest available or scheduled delivery.');}
 const money=n=>'UGX '+n.toLocaleString('en-US');let sum=lines.reduce((s,l)=>s+(l.total||0),0);if(!Number.isSafeInteger(sum))throw Error('Order amount exceeds permitted limit.');
 const text=['MARKETPLACE ORDER REQUEST — NOT AN INVOICE','No payment has been requested or received. All prices and availability require staff confirmation.',...lines.map((l,i)=>`${i+1}. ${l.name} [${l.sku}]\nQuantity: ${l.qty} sales unit(s) (${l.unitsPerSale} physical item(s) per sales unit; ${l.unitLabel})\n${l.amount===null?'Price: quotation required':`Reference unit price: ${money(l.amount)}; reference subtotal: ${money(l.total)}`}\nRequirements: ${l.requirements||'To be confirmed'}`),`Reference subtotal for priced items: ${money(sum)}`,`Other items: ${lines.filter(l=>l.amount===null).length} require quotation`,`Fulfilment: ${b.delivery}${location?' — '+location:''}`,...(deliveryDetails?[`Delivery preference: ${deliveryDetails.label}${deliveryDetails.date?' — '+deliveryDetails.date:''}`,`Same-day cutoff window at submission: ${deliveryDetails.windowOpen?'open':'closed'} (not order confirmation)`, 'Delivery date and charges remain subject to staff confirmation.']:[]),`Additional notes: ${notes||'None'}`,'Delivery, artwork charges and payment terms to be confirmed by staff.'];const result=text.join('\n\n');if(result.length>18000)throw Error('Please split this request into smaller batches.');return result;
}
