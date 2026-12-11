import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {dimensions} from './marketplace-release-model.js';
import {loadCatalogue} from './marketplace-build.js';
import {published} from '../assets/js/marketplace-order-model.js';
const hash=b=>createHash('sha256').update(b).digest('hex');
const safe=/^\/assets\/img\/marketplace\/(?:products|categories)\/[a-z0-9/-]+\.(?:webp|jpg)$/;
export function auditReleaseImages(root, {write=false}={}) {
 const c=loadCatalogue(root), m=JSON.parse(fs.readFileSync(path.join(root,'data/marketplace/image-assets.json'),'utf8')).images;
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
// A production Vercel build must not deploy an administration system with a missing migration.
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
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const r=auditReleaseImages(process.cwd(),{write:true});console.log(`Marketplace image audit: ${r.passed}/${r.required} registered paths have verified files; ${r.pending.length} unapproved paths are missing or need correction. Only required approved images can block this deployment.`);
 if(r.failed){for(const x of r.errors.slice(0,30))console.error(x.path+': '+x.message);if(r.failed>30)console.error(`${r.failed-30} more failed records`);process.exitCode=1;}
 else try{const d=await verifyDatabase();console.log(d.checked?'Marketplace database prerequisites verified.':'Local image audit complete; database check runs on Vercel.');}catch(e){console.error(e.message);process.exitCode=1;}
}
