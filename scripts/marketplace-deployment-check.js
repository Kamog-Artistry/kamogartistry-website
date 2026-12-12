import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {dimensions} from './marketplace-release-model.js';
import {loadCatalogue} from './marketplace-build.js';
import {published} from '../assets/js/marketplace-order-model.js';
import {dynamicMedia} from './marketplace-dynamic-registry.js';
const hash=b=>createHash('sha256').update(b).digest('hex');
const safe=/^\/assets\/img\/marketplace\/(?:products|categories)\/[a-z0-9/-]+\.(?:webp|jpg)$/;
export function auditReleaseImages(root, {write=false,extra=[]}={}) {
 const c=loadCatalogue(root), m=JSON.parse(fs.readFileSync(path.join(root,'data/marketplace/image-assets.json'),'utf8')).images;
 const existing=new Set(m.map(x=>x.path));for(const x of extra)if(!existing.has(x.path)){m.push({...x,approved:false});existing.add(x.path);}
 const active=new Set(c.products.filter(published).map(p=>p.sku)),cats=new Set(c.categories.map(c=>c.id));
 const staged=c.settings.adminControlledPublication===true;
 const required=staged?m:m.filter(x=>x.type==='Category'?cats.has(x.sku):active.has(x.sku));
 const mandatory=x=>!staged||(x.approved&&((x.type==='Product'&&active.has(x.sku))||(x.type==='Category'&&cats.has(x.sku))));
 const seen=new Set(),records=[],errors=[],pending=[];
 for(const x of required){try{
  if(!safe.test(x.path)||x.path.includes('//')||seen.has(x.path))throw Error('Invalid or duplicate registered path');seen.add(x.path);
  const f=path.join(root,x.path.slice(1));if(!fs.existsSync(f))throw Error('Missing final image');
  const st=fs.lstatSync(f);if(!st.isFile()||st.isSymbolicLink()||st.size<24||st.size>10000000)throw Error('Invalid file or exceeds 10 MB');
  const b=fs.readFileSync(f),sha=hash(b),[width,height,format]=dimensions(b);
  if(width!==x.width||height!==x.height||!x.path.endsWith('.'+format))throw Error(`Expected ${x.width}x${x.height}, found ${width}x${height} ${format}`);
  if(sha===x.placeholderSha256)throw Error('Unchanged placeholder');
  if(x.approvedSha256&&sha!==x.approvedSha256)throw Error('Approved fingerprint differs');
  records.push({file_path:x.path,width,height,file_size_bytes:st.size,file_checksum:sha,mime_type:format==='webp'?'image/webp':'image/jpeg'});
 }catch(e){(mandatory(x)?errors:pending).push({path:x.path,message:e.message});}}
 if(!staged&&!required.length)errors.push({path:'catalogue',message:'No visible image records'});
 const result={required:required.length,passed:records.length,failed:errors.length,records,errors,pending};
 if(write&&errors.length===0){const f=path.join(root,'data/marketplace/release-image-audit.json');fs.writeFileSync(f,JSON.stringify({version:1,records,pending},null,2)+'\n');}
 return result;
}
export async function verifyDatabase(env=process.env,fetcher=fetch){
 if(!['production','preview'].includes(env.VERCEL_ENV))return {checked:false};
 const {SUPABASE_URL:url,SUPABASE_SECRET_KEY:key,SUPABASE_PUBLISHABLE_KEY:pub}=env;
 if(!/^https:\/\/ijptacwyakpplgwluzoy\.supabase\.co\/?$/.test(url||'')||!key||!pub)throw Error('Configure existing K Assistant Support Desk Supabase environment before deployment');
 const headers={apikey:key,...(key.startsWith('eyJ')?{Authorization:'Bearer '+key}:{})};
 for(const [table,q] of [['settings','select=id&id=eq.default'],['promotion_costs','select=promotion_id&limit=1'],['campaigns','select=id&limit=1'],['products','select=sku&limit=1'],['media','select=id&limit=1']]){
  const r=await fetcher(url.replace(/\/$/,'')+'/rest/v1/kamog_marketplace_'+table+'?'+q,{headers,signal:AbortSignal.timeout(12000),cache:'no-store'});
  if(!r.ok)throw Error('Marketplace database unavailable: '+table+'. Verify Query 22 and server credentials.');
  const rows=await r.json();if(!Array.isArray(rows)||(table==='settings'&&!rows.some(x=>x.id==='default'))||(table==='products'&&!rows.length)||(table==='media'&&!rows.length))throw Error('Marketplace database not initialized: '+table);
 }
 return {checked:true};
}
// Latest draft media is audited separately from the immutable selected revision.
export async function fetchDraftMedia(root,env=process.env,fetcher=fetch){if(!['production','preview'].includes(env.VERCEL_ENV))return [];const {SUPABASE_URL:url,SUPABASE_SECRET_KEY:key}=env;if(!/^https:\/\/ijptacwyakpplgwluzoy\.supabase\.co\/?$/.test(url||'')||!key)throw Error('Missing catalogue database credentials');const headers={apikey:key,...(key.startsWith('eyJ')?{Authorization:'Bearer '+key}:{})};async function all(table,query,order){const rows=[];for(let offset=0;offset<100000;offset+=500){const r=await fetcher(url.replace(/\/$/,'')+'/rest/v1/kamog_marketplace_'+table+'?'+query+'&order='+order+'&limit=500&offset='+offset,{headers,cache:'no-store',signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error('Unable to audit registered draft media');const data=await r.json();if(!Array.isArray(data))throw Error('Invalid draft audit response');rows.push(...data);if(data.length<500)return rows;}throw Error('Draft audit limit exceeded');}const [products,media]=await Promise.all([all('products','select=sku,category_id','sku.asc'),all('media','select=product_sku,file_path,image_role,display_order,planned_width,planned_height,placeholder_sha256,image_title,production_instruction&product_sku=not.is.null','id.asc')]);const manifest=JSON.parse(fs.readFileSync(path.join(root,'data/marketplace/image-assets.json'),'utf8')).images;const registered=new Set(manifest.filter(m=>m.type==='Product').map(m=>m.sku));const fresh=products.filter(p=>!registered.has(p.sku));return dynamicMedia(media.filter(m=>fresh.some(p=>p.sku===m.product_sku)),fresh);}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{await verifyDatabase();const extra=await fetchDraftMedia(process.cwd());const r=auditReleaseImages(process.cwd(),{write:true,extra});console.log(`Marketplace image audit: ${r.passed}/${r.required} registered paths have verified files; ${r.pending.length} unapproved paths are missing or need correction.`);if(r.failed){for(const x of r.errors.slice(0,30))console.error(x.path+': '+x.message);if(r.failed>30)console.error(`${r.failed-30} more failed records`);process.exitCode=1;}}
 catch(e){console.error(e.message);process.exitCode=1;}
}
