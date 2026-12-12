import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {approvedSellingPrice,productOffer,sellingPriceSetting} from '../assets/js/marketplace-selling-price.js';
// Test the exact generator function without requiring the full repository fixture.
const source=fs.readFileSync(new URL('./marketplace-pages.js',import.meta.url),'utf8');
const start=source.indexOf('function graph('),end=source.indexOf('\nfunction shell(',start);
assert(start>=0&&end>start);
const origin='https://kamogartistry.com', url='/marketplace/products/apparels/example';
const path='/assets/img/marketplace/products/apparels/example/example-primary.webp';
const media={role:'primary',path,alt:'Example cap',description:'Cap',width:1600,height:1600};
const context=vm.createContext({origin,productOffer,readGraph:raw=>raw,types:(x,t)=>[x['@type']].flat().includes(t),merchantReturnPolicy:()=>null,indexable:p=>['active','unavailable','discontinued'].includes(p.status),mediaFor:src=>src===path?media:null,publicMerchantSku:s=>s,legacyFAQ:()=>false});
vm.runInContext(source.slice(start,end),context);
function generate(p={},old=[],promotions){return JSON.parse(JSON.stringify(context.graph(old,url,'Example cap','Description',[['Home','/'],['Example cap',url]],null,{sku:'example',name:'Example cap',category:'Apparels',status:'active',availability:'made-to-order',purchaseMode:'order-request',description:'Example cap',media:[path],...p},'',path,{},promotions)))['@graph'];}
function find(nodes,id){return nodes.find(x=>x['@id']===origin+url+'#'+id);}
for(const [label,p] of [['approved fixed estimate',{pricing:{model:'fixed',amount:25000,approval:'approved'}}],['range estimate',{pricing:{model:'range',amount:10000,maximum:20000}}],['quote only',{pricing:{model:'quote-only',amount:null},purchaseMode:'quote-review'}],['disabled order',{purchaseMode:'disabled'}],['unavailable',{status:'unavailable'}]])test(label+' has no unsupported Product rich result or offer',()=>{const nodes=generate(p),item=find(nodes,'product');assert.equal(item['@type'],'Thing');assert.equal(item.identifier,'example');assert.equal(item.url,origin+url);assert.equal(item.image[0],origin+path);assert(!item.offers&&!item.review&&!item.aggregateRating);assert(!nodes.some(x=>[x['@type']].flat().includes('Product')));assert.equal(find(nodes,'webpage').mainEntity['@id'],item['@id']);assert.equal(find(nodes,'breadcrumbs')['@type'],'BreadcrumbList');assert(nodes.some(x=>x['@type']==='ImageObject'));});
test('old incomplete Product node is not carried forward',()=>{const nodes=generate({},[{'@type':'Product','@id':origin+url+'#old',name:'Old'}]);assert(!nodes.some(x=>x['@id']===origin+url+'#old'));});
test('no empty image array and page identity retained',()=>{const nodes=generate({media:[]});assert(!('image' in find(nodes,'product')));assert.equal(find(nodes,'webpage').url,origin+url);});
test('legacy related Service remains separately linked',()=>{const service={'@type':'Service','@id':origin+url+'#service',name:'Printing'};const nodes=generate({},[service]);assert.equal(find(nodes,'webpage').mentions['@id'],service['@id']);assert.deepEqual(find(nodes,'service'),service);});
const firm={pricing:{model:'fixed',amount:25000,approval:'approved',minimumSalesUnits:1,unitsPerSale:1,unitLabel:'per piece'},specifications:{confirmedSellingPrice:true},availability:'in-stock'};
test('firm fixed price emits complete Product Offer in UGX',()=>{const p=find(generate(firm),'product');assert.equal(p['@type'],'Product');assert.equal(p.sku,'example');assert.equal(p.offers.price,25000);assert.equal(p.offers.priceCurrency,'UGX');assert.equal(p.offers.availability,'https://schema.org/InStock');});
test('bulk offer price is minimum purchasable total and quantity condition',()=>{const p=find(generate({...firm,pricing:{...firm.pricing,minimumSalesUnits:50,maximumSalesUnits:100}}),'product');assert.equal(p.offers.price,1250000);assert.equal(p.offers.eligibleQuantity.minValue,50);assert.equal(p.offers.eligibleQuantity.maxValue,100);});
test('single piece only is limited to one sales unit',()=>{const p=find(generate({...firm,pricing:{...firm.pricing,maximumSalesUnits:1}}),'product');assert.equal(p.offers.eligibleQuantity.maxValue,1);});
test('made-to-order does not claim stock',()=>{const p=find(generate({...firm,availability:'made-to-order'}),'product');assert.equal(p['@type'],'Product');assert(!('availability' in p.offers));});
for(const [label,p] of [['not approved',{pricing:{...firm.pricing,approval:'existing-reference'}}],['quote-only',{purchaseMode:'quote-only'}],['unavailable',{status:'unavailable'}],['disabled',{purchaseMode:'disabled'}],['no image',{media:[]}],['legacy',{legacyContinuity:true}],['out of stock',{availability:'out-of-stock'}]])test('firm flag does not create an offer for '+label,()=>assert.equal(find(generate({...firm,...p}),'product')['@type'],'Thing'));
test('published promotion suppresses static offer to avoid price mismatch',()=>assert.equal(find(generate(firm,[],{enabled:true,promotions:[{product_sku:'example',status:'approved'}]}),'product')['@type'],'Thing'));
const commercial={pricing_model:'fixed',purchase_mode:'order-request',base_price:25000,minimum_quantity:1,maximum_quantity:null,units_per_sale:1,unit_label:'per piece'};
test('firm pricing requires explicit commercial confirmation',()=>{assert.throws(()=>sellingPriceSetting(commercial,commercial,true,{confirmed_selling_price:true}),/Confirm/);assert.equal(sellingPriceSetting(commercial,commercial,true,{confirmed_selling_price:true,confirm_commercial:true}),true);});
test('legacy approvals remain estimates',()=>assert.equal(sellingPriceSetting(commercial,commercial,true,{}),false));
test('price changes invalidate old client affirmation',()=>assert.equal(sellingPriceSetting({...commercial,specifications:{confirmedSellingPrice:true}},{...commercial,base_price:30000},true,{}),false));
test('quotation or revoked approval clears affirmation',()=>{assert.equal(sellingPriceSetting(commercial,{...commercial,purchase_mode:'quote-review'},true,{confirmed_selling_price:true}),false);assert.equal(sellingPriceSetting(commercial,commercial,false,{confirmed_selling_price:true}),false);});

test('expired promotion does not block an offer on the next rebuild',()=>assert.equal(find(generate(firm,[],{enabled:true,promotions:[{product_sku:'example',status:'approved',ends_at:'2000-01-01T00:00:00Z'}]}),'product')['@type'],'Product'));
