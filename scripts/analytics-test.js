import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import vm from 'node:vm';
const script=fileURLToPath(new URL('./analytics-build.js',import.meta.url));
const root=fs.mkdtempSync(path.join(os.tmpdir(),'ka-analytics-'));
const doc=(url,extra='')=>`<!doctype html><html><head><title>Unchanged</title><link rel="canonical" href="https://kamogartistry.com${url}">${extra}</head><body><main>Keep this content</main></body></html>`;
function put(file,content){const p=path.join(root,file);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,content);}
function get(file){return fs.readFileSync(path.join(root,file),'utf8');}
function run(...args){return spawnSync(process.execPath,[script,...args],{cwd:root,encoding:'utf8'});}
try{
 const pages={'index.html':doc('/'),'services.html':doc('/services'),'gallery/chester-zoo/index.html':doc('/gallery/chester-zoo'),'campaigns/festive-season-branding-uganda/index.html':doc('/campaigns/festive-season-branding-uganda'),'contact/request-quotation/index.html':doc('/contact/request-quotation'),'admin/support-desk/index.html':doc('/admin/support-desk'),'track-order.html':doc('/track-order'),'private.html':doc('/private'),'draft.html':doc('/draft','<meta content="noindex,follow" name="robots">'),'external.html':doc('/external').replace('https://kamogartistry.com','https://example.com'),'privacy-policy.html':doc('/privacy-policy').replace('</main>','<section id="cookies-and-analytics"><p>Original privacy</p></section></main>')};
 for(const [file,body] of Object.entries(pages))put(file,body);
 let r=run();assert.equal(r.status,0,r.stderr);
 const included=['index.html','services.html','gallery/chester-zoo/index.html','campaigns/festive-season-branding-uganda/index.html','privacy-policy.html'];
 for(const file of Object.keys(pages)){const after=get(file);if(included.includes(file)){assert.equal((after.match(/kamog-analytics:start/g)||[]).length,1);assert.ok(after.includes('<title>Unchanged</title>'));if(file!=='privacy-policy.html')assert.equal(after.match(/<body>[\s\S]*$/)[0],pages[file].match(/<body>[\s\S]*$/)[0]);}else assert.equal(after,pages[file]);}
 assert.ok(get('privacy-policy.html').includes('kamog-analytics-policy:start'));
 assert.ok(get('privacy-policy.html').includes('Cookie preferences in Site options'));
 assert.ok(get('privacy-policy.html').includes('Service providers may process information outside Uganda.'));
 assert.ok(get('privacy-policy.html').includes('<p>Original privacy</p>'));
 r=run('--check');assert.equal(r.status,0,r.stderr);
 const before=get('index.html');r=run();assert.equal(r.status,0,r.stderr);assert.equal(get('index.html'),before);
 put('services/new.html',doc('/services/new'));r=run();assert.equal(r.status,0,r.stderr);assert.ok(get('services/new.html').includes('kamog-analytics:start'));
 put('duplicate.html',doc('/duplicate','<script src="https://www.googletagmanager.com/gtm.js?id=GTM-OTHER"></script>'));r=run();assert.notEqual(r.status,0);assert.match(r.stderr,/Existing tracking/);
 console.log('Analytics fixture tests passed: eligibility, exclusion, privacy disclosure, body preservation, idempotence, future pages, duplicate detection.');
}finally{fs.rmSync(root,{recursive:true,force:true});}

const analyticsSource=fs.readFileSync(new URL('../assets/js/analytics.js',import.meta.url),'utf8');
const legacySource=fs.readFileSync(new URL('../assets/js/r8-campaign-attribution.js',import.meta.url),'utf8');
function browser(href,canonical,consent,referrer=''){
 const calls=[],handlers={},storageHandlers={},scripts=[],saved=new Map(),cookies=[],allNodes=[];
 if(consent!==undefined)saved.set('ka-analytics-consent-v1',consent);
 const location=new URL(href);let reloads=0;
 location.reload=()=>reloads++;
 const node=(tag='div')=>{
   const n={tag,children:[],hidden:false,textContent:'',className:'',attrs:{},listeners:{},
    append(...children){this.children.push(...children);},setAttribute(k,v){this.attrs[k]=v;},
    addEventListener(k,v){this.listeners[k]=v;},querySelector(){return null;},querySelectorAll(){return [];},contains(){return false;},classList:{add(){}}};
   allNodes.push(n);return n;
 };
 const settings=node(),optionsBody=node();settings.querySelector=s=>s==='.panel-body'?optionsBody:null;
 const document={readyState:'complete',referrer,documentElement:{lang:'en-UG'},body:node('body'),head:{append(s){scripts.push(s);}},
  createElement:node,getElementById:id=>id==='site-settings'?settings:null,
  querySelector:s=>s==='link[rel="canonical"]'?{href:canonical}:null,
  addEventListener(k,v){(handlers[k]??=[]).push(v);},get cookie(){return '_ga=123; _ga_TEST=456';},set cookie(v){cookies.push(v);}};
 const localStorage={getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,v)};
 const context={URL,document,location,localStorage,history:{state:null,replaceState(a,b,url){location.href=url;}},console,queueMicrotask:fn=>fn(),addEventListener:(k,v)=>{storageHandlers[k]=v;}};
 context.window=context;
 vm.createContext(context);vm.runInContext(analyticsSource,context);vm.runInContext(legacySource,context);
 const eventList=()=>context.dataLayer.filter(x=>x&&typeof x.event==='string');
 const settingsCall=()=>Array.from(context.dataLayer.find(x=>x[0]==='set')??[])[1];
 const consentCall=()=>Array.from(context.dataLayer.find(x=>x[0]==='consent'&&x[1]==='update')??[])[2];
 const choose=(value)=>{const btn=allNodes.find(x=>x.tag==='button'&&x.textContent===value);assert.ok(btn,'Consent button');btn.listeners.click();};
 const click=(href,attrs=[])=>{const a={href:new URL(href,location.href).href,getAttribute:k=>k==='href'?href:null,hasAttribute:k=>attrs.includes(k)};for(const listener of handlers.click??[])listener({target:{closest:s=>s==='a[href]'?a:null}});};
 return {context,location,scripts,eventList,settingsCall,consentCall,choose,click,cookies,saved,reloads:()=>reloads};
}
const origin='https://kamogartistry.com';
const pin=origin+'/?utm_source=pinterest&utm_medium=social&utm_campaign=portfolio';
let b=browser(pin,origin+'/',undefined,'https://www.pinterest.com/pin/123?private=secret');
assert.equal(b.scripts.length,0);assert.equal(b.eventList().length,0);
b.click('https://wa.me/256000000000?text=PRIVATE');assert.equal(b.eventList().length,0);
b.choose('Allow');assert.equal(b.scripts.length,1);assert.equal(b.scripts[0].src,'https://www.googletagmanager.com/gtm.js?id=GTM-TRDPDRWV');
assert.equal(b.saved.get('ka-analytics-consent-v1'),'granted');
assert.equal(b.settingsCall().page_location,pin);assert.equal(b.settingsCall().campaign_source,'pinterest');assert.equal(b.settingsCall().campaign_medium,'social');assert.equal(b.settingsCall().campaign_name,'portfolio');assert.equal(b.settingsCall().page_referrer,'https://www.pinterest.com/');
for(const name of ['ad_storage','ad_user_data','ad_personalization'])assert.equal(b.consentCall()[name],'denied');
assert.equal(b.consentCall().analytics_storage,'granted');assert.equal(b.settingsCall().allow_google_signals,false);assert.equal(b.settingsCall().allow_ad_personalization_signals,false);
for(const [url,event] of [['https://wa.me/256000000000?text=PRIVATE','whatsapp_click'],['tel:+256000000000','phone_click'],['mailto:private@example.com?subject=PRIVATE','email_click'],['/contact/request-quotation/?item=PRIVATE','rfq_click'],['/contact/free-10-minute-consult/','consultation_click'],['/contact/general-inquiry/','general_enquiry_click'],['/contact/request-proposal/','proposal_request_click'],['/contact/tender-rfq-upload/','tender_rfq_click'],['https://www.pinterest.com/company/','social_profile_click'],['/assets/docs/kamog-artistry-profile.pdf','profile_download'],['/assets/docs/public/catalogue.pdf','file_download']]){const count=b.eventList().filter(x=>x.event===event).length;b.click(url);assert.equal(b.eventList().filter(x=>x.event===event).length,count+1,event);}
assert.equal(b.eventList().find(x=>x.event==='social_profile_click').social_platform,'pinterest');
const eventText=JSON.stringify(b.eventList());assert.ok(!eventText.includes('PRIVATE')&&!eventText.includes('private@example.com')&&!eventText.includes('256000000000'));
const oldCount=b.eventList().length;b.click('https://pinterest.com.evil.example/');b.click('/assets/docs/private/invoice.pdf');b.click('/assets/docs/kamog-artistry-profile.pdf?token=private');assert.equal(b.eventList().length,oldCount);
b.choose('Decline');assert.equal(b.saved.get('ka-analytics-consent-v1'),'denied');assert.equal(b.context['ga-disable-G-P65YN0CT4Y'],true);assert.equal(b.reloads(),1);assert.ok(b.cookies.length>0);b.click('tel:123');assert.equal(b.eventList().length,oldCount);
for(const source of ['pinterest','linkedin','facebook','instagram','tiktok','youtube','google','bing','apple_maps','whatsapp','newsletter','qr_code','directory']){
 const href=origin+'/?utm_source='+source+'&utm_medium=social&utm_campaign=portfolio&utm_content=creative-1&utm_term=branding&utm_id=summer-26&utm_source_platform='+source;
 const test=browser(href,origin+'/','granted');assert.equal(test.scripts.length,1,source);assert.equal(test.settingsCall().page_location,href);assert.equal(test.settingsCall().campaign_source,source);
}
for(const suffix of ['?email=private%40example.com','?utm_source=private%40example.com','?utm_campaign=0775251445','?utm_source=facebook&utm_source=pinterest','?order_id=123','?utm_source=pinterest&unknown=private','#private','?utm_source=','?gtm_debug=invalid'])assert.equal(browser(origin+'/'+suffix,origin+'/','granted').scripts.length,0,suffix);
for(const page of ['/track-order','/admin','/contact/request-quotation/','/compliance','/private','/orders/123'])assert.equal(browser(origin+page,origin+page,'granted').scripts.length,0,page);
assert.equal(browser(origin+'/?gtm_debug=1234567890123',origin+'/','granted').settingsCall().page_location,origin+'/');
let auto=browser(pin+'&fbclid=ABC_xyz-123&gclid=xyz123',origin+'/','granted');assert.equal(auto.scripts.length,1);assert.equal(auto.location.href,pin);assert.equal(auto.settingsCall().page_location,pin);
assert.equal(browser(pin,origin+'/','denied').scripts.length,0);
let product=browser(origin+'/marketplace/products/branded-mug/',origin+'/marketplace/products/branded-mug/','granted');assert.deepEqual(Array.from(product.eventList(),e=>e.event),['gtm.js','marketplace_view','marketplace_product_view']);
let campaign=browser(origin+'/campaigns/end-of-year/',origin+'/campaigns/end-of-year/','granted');assert.equal(campaign.eventList().filter(x=>x.event==='campaign_view').length,1);
vm.runInContext(analyticsSource,campaign.context);assert.equal(campaign.scripts.length,1);
console.log('Analytics runtime tests passed: consent, Pinterest and platform UTM attribution, click identifier stripping, private URLs, enquiry events, legacy deduplication and consent withdrawal.');
