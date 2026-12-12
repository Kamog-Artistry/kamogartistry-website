import {createHash} from 'node:crypto';
// The public identifier is stable; the database SKU and canonical URL never change.
export function publicMerchantSku(sku){if(typeof sku!=='string'||!sku.trim())throw Error('Missing product SKU');if(sku.length<=50)return sku;return sku.slice(0,35).replace(/-+$/,'')+'-'+createHash('sha256').update(sku).digest('hex').slice(0,12);}
export function assertMerchantSkus(products){const seen=new Set();for(const p of products){const id=publicMerchantSku(p.sku);if(seen.has(id))throw Error('Duplicate public product SKU: '+id);seen.add(id);}}
// Google supports a policy URL at Organization level. Do not infer a return window or fees from prose.
export function merchantReturnPolicy(settings,origin){return typeof settings?.returnsPolicy==='string'&&settings.returnsPolicy.trim()?{'@type':'MerchantReturnPolicy',merchantReturnLink:origin+'/marketplace/terms#returns-and-refunds'}:null;}
