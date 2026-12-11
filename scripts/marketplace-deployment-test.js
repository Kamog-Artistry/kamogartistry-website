import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {createHash} from 'node:crypto';
import {auditReleaseImages,verifyDatabase} from './marketplace-deployment-check.js';
const root=process.cwd();
test('all 600 final images are required; missing optional gallery, placeholder and changed approved bytes fail',()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'ka-preflight-'));
 try{
  fs.cpSync(path.join(root,'data/marketplace'),path.join(tmp,'data/marketplace'),{recursive:true});
  const manifestPath=path.join(tmp,'data/marketplace/image-assets.json'),manifest=JSON.parse(fs.readFileSync(manifestPath)),fixtures=JSON.parse(fs.readFileSync('scripts/marketplace-test-images.json'));
  assert.equal(auditReleaseImages(tmp).failed,600);
  for(const m of manifest.images){const dst=path.join(tmp,m.path.slice(1));fs.mkdirSync(path.dirname(dst),{recursive:true});fs.writeFileSync(dst,Buffer.from(fixtures[`${m.width}x${m.height}.${m.path.split('.').pop()}`],'base64'));}
  const good=auditReleaseImages(tmp,{write:true});assert.equal(good.passed,600);assert.equal(good.failed,0);assert.equal(JSON.parse(fs.readFileSync(path.join(tmp,'data/marketplace/release-image-audit.json'))).records.length,600);
  const row=manifest.images.find(x=>x.role==='gallery-1'),dst=path.join(tmp,row.path.slice(1)),b=fs.readFileSync(dst);fs.unlinkSync(dst);assert.equal(auditReleaseImages(tmp).failed,1);fs.writeFileSync(dst,b);row.placeholderSha256=createHash('sha256').update(b).digest('hex');fs.writeFileSync(manifestPath,JSON.stringify(manifest));assert.match(auditReleaseImages(tmp).errors[0].message,/placeholder/);row.placeholderSha256='0'.repeat(64);row.approvedSha256='1'.repeat(64);fs.writeFileSync(manifestPath,JSON.stringify(manifest));assert.match(auditReleaseImages(tmp).errors[0].message,/fingerprint/);
 }finally{fs.rmSync(tmp,{recursive:true,force:true})}
});
test('Vercel preflight validates project and missing migration fails without database writes',async()=>{
 assert.deepEqual(await verifyDatabase({}),{checked:false});
 const env={VERCEL_ENV:'production',SUPABASE_URL:'https://ijptacwyakpplgwluzoy.supabase.co',SUPABASE_SECRET_KEY:'test',SUPABASE_PUBLISHABLE_KEY:'pub'};
 await assert.rejects(verifyDatabase({...env,SUPABASE_URL:'https://other.supabase.co'}),/existing K Assistant/);
 await assert.rejects(verifyDatabase(env,async()=>new Response('{}',{status:404})),/Query 22/);
 const calls=[];const fetcher=async(url,options)=>{calls.push({url,options});return new Response(JSON.stringify(url.includes('_settings?')?[{id:'default'}]:[{id:'test'}]),{status:200});};
 assert.deepEqual(await verifyDatabase(env,fetcher),{checked:true});assert.equal(calls.length,5);assert(calls.every(x=>!x.options.method||x.options.method==='GET'));
});
