import fs from 'node:fs';
import path from 'node:path';
const root = process.cwd(), check = process.argv.includes('--check');
const block = '<!-- kamog-analytics:start -->\n<link rel="stylesheet" href="/assets/css/analytics-consent.css">\n<script defer src="/assets/js/analytics.js"></script>\n<!-- kamog-analytics:end -->';
const managed = /(?:\r?\n)?<!-- kamog-analytics:start -->[\s\S]*?<!-- kamog-analytics:end -->(?:\r?\n)?/g;
const privacyBlock = '<!-- kamog-analytics-policy:start --><p>With your permission, we use Google Analytics 4 through Google Tag Manager to measure page visits and interactions with our services. Optional analytics cookies, including <code>_ga</code> and <code>_ga_*</code>, help distinguish browsers and maintain session information. These cookies may persist for up to two years by default, subject to browser limits and tag configuration. Your analytics choice is remembered in browser local storage. You can decline without losing access to the website, or change your choice at any time under Options → Analytics &amp; privacy or in the controls below. We do not intentionally send enquiry contents, order references, or contact details to Analytics. Advertising consent remains disabled in this setup. Google processes Analytics data under its <a href="https://policies.google.com/privacy">privacy policy</a>.</p><!-- kamog-analytics-policy:end -->';
const privatePath = /(?:^|\/)(?:admin|api|private|account|auth|login|checkout|cart|track-order|order-tracking|orders?|support-desk|compliance|document-request|vendor-onboarding|tender-rfq-upload|secure-document-sharing|payment|payments|invoice|invoices|receipt|receipts|kyc|reset-password|dashboard)(?:[\/.-]|$)/i;
const skip = new Set(['node_modules','assets','api','scripts','dist','_agentic','vendor','coverage']);
const origin = 'https://kamogartistry.com';
const attr = (tag, name) => { const m = tag.match(new RegExp('\\b'+name+'\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s>]+))','i')); return m && (m[1]??m[2]??m[3]); };
function eligible(html, relative) {
  if (privatePath.test(relative) || /(?:^|\/)404\.html$/i.test(relative)) return false;
  const head = html.match(/<head\b[^>]*>[\s\S]*?<\/head>/i)?.[0];
  if (!head) return false;
  if ((head.match(/<meta\b[^>]*>/gi)||[]).some(t=>/^(robots|googlebot)$/i.test(attr(t,'name')||'') && /\bnoindex\b/i.test(attr(t,'content')||''))) return false;
  const link = (head.match(/<link\b[^>]*>/gi)||[]).find(t=>/\bcanonical\b/i.test(attr(t,'rel')||''));
  try { const u = new URL(attr(link||'', 'href')); return u.origin === origin && !u.search && !u.hash && !privatePath.test(u.pathname) && !/^\/contact\//i.test(u.pathname) && !/<(?:form)\b[^>]*(?:type=["']?password|data-private)/i.test(html); } catch { return false; }
}
let included=0, excluded=0, changed=0; const errors=[];
function processFile(file){
  const relative=path.relative(root,file).split(path.sep).join('/');
  const old=fs.readFileSync(file,'utf8');
  let next=old.replace(managed,'');
  if(eligible(next,relative)){
    if(/googletagmanager\.com\/(?:gtm\.js|gtag\/js|ns\.html)|\bGTM-[A-Z0-9]+\b|\bgtag\s*\(\s*['"]config['"]/i.test(next)){errors.push('Existing tracking: '+relative);return;}
    next=next.replace(/<\/head>/i,'\n'+block+'\n</head>');
    included++;
  } else excluded++;
  if(relative==='privacy-policy.html'){
    const policyManaged=/<!-- kamog-analytics-policy:start -->[\s\S]*?<!-- kamog-analytics-policy:end -->/g;
    const section=/<section\b[^>]*\bid=["']cookies-and-analytics["'][^>]*>[\s\S]*?<\/section>/i;
    if(!section.test(next)){errors.push('Privacy policy section missing');return;}
    next=next.replace(section,s=>s.includes('<!-- kamog-analytics-policy:start -->')?s.replace(policyManaged,privacyBlock):s.replace(/<\/section>$/i,privacyBlock+'\n</section>'));
  }
  if(next!==old){changed++;if(check)errors.push('Missing or stale managed block: '+relative);else fs.writeFileSync(file,next);}
}
function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){if(e.name.startsWith('.')||skip.has(e.name)||e.isSymbolicLink())continue;const f=path.join(dir,e.name);if(e.isDirectory())walk(f);else if(/\.html$/i.test(e.name))processFile(f);}}
walk(root);
if(!included)errors.push('No eligible public HTML pages found');
if(errors.length){console.error(errors.join('\n'));process.exitCode=1;}
console.log(`Analytics: ${included} eligible pages; ${excluded} excluded; ${changed} changes (${check?'check':'build'})`);
