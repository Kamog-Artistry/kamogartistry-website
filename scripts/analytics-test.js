import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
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
 r=run('--check');assert.equal(r.status,0,r.stderr);
 const before=get('index.html');r=run();assert.equal(r.status,0,r.stderr);assert.equal(get('index.html'),before);
 put('services/new.html',doc('/services/new'));r=run();assert.equal(r.status,0,r.stderr);assert.ok(get('services/new.html').includes('kamog-analytics:start'));
 put('duplicate.html',doc('/duplicate','<script src="https://www.googletagmanager.com/gtm.js?id=GTM-OTHER"></script>'));r=run();assert.notEqual(r.status,0);assert.match(r.stderr,/Existing tracking/);
 console.log('Analytics fixture tests passed: eligibility, exclusion, privacy disclosure, body preservation, idempotence, future pages, duplicate detection.');
}finally{fs.rmSync(root,{recursive:true,force:true});}
