// Offline eligibility report; never claim a quote-only catalogue is a purchasable feed.
import fs from 'node:fs';
const catalogue=JSON.parse(fs.readFileSync('data/marketplace/products.json','utf8')).products;
const settings=JSON.parse(fs.readFileSync('data/marketplace/settings.json','utf8'));
const esc=s=>'"'+String(s??'').replaceAll('"','""')+'"';
const rows=[['sku','name','url','eligible','review_reason']];for(const p of catalogue){const reasons=[];if(settings.checkoutMode!=='direct-purchase')reasons.push('Checkout is an order/quotation request, not confirmed purchase');if(p.status!=='active')reasons.push('Not active');if(p.pricing.model!=='fixed'||p.purchaseMode!=='order-request')reasons.push('Not an approved fixed-price purchase');if(p.pricing.approval!=='approved')reasons.push('Price not approved');if(!settings.deliveryPolicy?.eligibleAreas?.length)reasons.push('Delivery coverage and charges require confirmation');if(!settings.returnsPolicy)reasons.push('Returns policy not approved');rows.push([p.sku,p.name,settings.origin+p.url,'NO',reasons.join('; ')||'Manual merchant review required']);}console.log(rows.map(r=>r.map(esc).join(',')).join('\n'));
