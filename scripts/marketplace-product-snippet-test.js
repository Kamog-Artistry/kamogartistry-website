import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
// Test the exact generator function without requiring the full repository fixture.
const source=fs.readFileSync(new URL('./marketplace-pages.js',import.meta.url),'utf8');
const start=source.indexOf('function graph('),end=source.indexOf('\nfunction shell(',start);
assert(start>=0&&end>start);
const origin='https://kamogartistry.com', url='/marketplace/products/apparels/example';
const path='/assets/img/marketplace/products/apparels/example/example-primary.webp';
const media={role:'primary',path,alt:'Example cap',description:'Cap',width:1600,height:1600};
const context=vm.createContext({origin,readGraph:raw=>raw,types:(x,t)=>[x['@type']].flat().includes(t),merchantReturnPolicy:()=>null,indexable:p=>['active','unavailable','discontinued'].includes(p.status),mediaFor:src=>src===path?media:null,publicMerchantSku:s=>s,legacyFAQ:()=>false});
vm.runInContext(source.slice(start,end),context);
function generate(p={},old=[]){return JSON.parse(JSON.stringify(context.graph(old,url,'Example cap','Description',[['Home','/'],['Example cap',url]],null,{sku:'example',name:'Example cap',category:'Apparels',status:'active',availability:'made-to-order',purchaseMode:'order-request',description:'Example cap',media:[path],...p},'',path,{})))['@graph'];}
function find(nodes,id){return nodes.find(x=>x['@id']===origin+url+'#'+id);}
for(const [label,p] of [['approved fixed estimate',{pricing:{model:'fixed',amount:25000,approval:'approved'}}],['range estimate',{pricing:{model:'range',amount:10000,maximum:20000}}],['quote only',{pricing:{model:'quote-only',amount:null},purchaseMode:'quote-review'}],['disabled order',{purchaseMode:'disabled'}],['unavailable',{status:'unavailable'}]])test(label+' has no unsupported Product rich result or offer',()=>{const nodes=generate(p),item=find(nodes,'product');assert.equal(item['@type'],'Thing');assert.equal(item.identifier,'example');assert.equal(item.url,origin+url);assert.equal(item.image[0],origin+path);assert(!item.offers&&!item.review&&!item.aggregateRating);assert(!nodes.some(x=>[x['@type']].flat().includes('Product')));assert.equal(find(nodes,'webpage').mainEntity['@id'],item['@id']);assert.equal(find(nodes,'breadcrumbs')['@type'],'BreadcrumbList');assert(nodes.some(x=>x['@type']==='ImageObject'));});
test('old incomplete Product node is not carried forward',()=>{const nodes=generate({},[{'@type':'Product','@id':origin+url+'#old',name:'Old'}]);assert(!nodes.some(x=>x['@id']===origin+url+'#old'));});
test('no empty image array and page identity retained',()=>{const nodes=generate({media:[]});assert(!('image' in find(nodes,'product')));assert.equal(find(nodes,'webpage').url,origin+url);});
test('legacy related Service remains separately linked',()=>{const service={'@type':'Service','@id':origin+url+'#service',name:'Printing'};const nodes=generate({},[service]);assert.equal(find(nodes,'webpage').mentions['@id'],service['@id']);assert.deepEqual(find(nodes,'service'),service);});
