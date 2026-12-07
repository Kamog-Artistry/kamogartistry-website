import {projectUrl, publishableKey, turnstileSiteKey, visitorService} from './config.js';
const root = document.querySelector('[data-portal]');
const desk = root.dataset.portal === 'review';
const get = sel => root.querySelector(sel);
const status = get('[data-status]');
const login = get('[data-login]');
const verify = get('[data-verify]');
const panel = get('[data-panel]');
const form = get('[data-submit]');
const queue = get('[data-list]');
let session, page = 0, email = '', submissionId;
let factor, captchaToken, widget;
const el = (tag, text, parent) => {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  parent.append(node); return node;
};
function remember(data) {
  session = data;

}
async function api(path, data, token = session?.access_token) {
  const headers = {'Content-Type':'application/json', apikey:publishableKey};
  if(token) headers.Authorization = 'Bearer ' + token;
  const response = await fetch(projectUrl + path, {method:'POST', headers, body:JSON.stringify(data)});
  const result = await response.text();
  let value;
  try { value = result ? JSON.parse(result) : null; } catch { throw Error('The exhibition service could not be reached.'); }
  if(!response.ok) throw Error(value?.msg || value?.message || value?.error_description || 'Request failed. Please sign in again.');
  return value;
}
let refresh;
async function freshSession() {
  if(session && session.expires_at * 1000 - Date.now() < 60000) {
    refresh ??= api('/auth/v1/token?grant_type=refresh_token',{refresh_token:session.refresh_token},null).then(remember).finally(()=>{refresh=null;});
    await refresh;
  }
}
async function rpc(name, args={}) {
  await freshSession();
  return api('/rest/v1/rpc/ex_' + name,args);
}
function button(parent, text, action) {
  const b = el('button',text,parent); b.type='button'; b.className='btn light-btn';
  b.onclick=async()=>{ b.disabled=true; try {await action();} catch(e){status.textContent=e.message;} finally{b.disabled=false;} };
  return b;
}
async function view() {
  login.hidden=!!session; verify.hidden=true; panel.hidden=!session;
  if(!session) return;
  queue.replaceChildren();
  if(desk && !await rpc('staff')) {
    if(!await rpc('reviewer_account')) {status.textContent='This account has no reviewer access.';return;}
    let f=session.user?.factors?.find(x=>x.factor_type==='totp' && x.status==='verified');
    let help='Enter the code from your authenticator app.';
    if(!f){
      f=await api('/auth/v1/factors',{factor_type:'totp',friendly_name:'Kamog reviewer '+Date.now()});
      help='Add this setup key to your authenticator app, then enter its code: '+f.totp.secret;
    }
    factor=f.id;get('[data-mfa-help]').textContent=help;get('[data-mfa]').hidden=false;status.textContent='Reviewer verification required.';return;
  }
  if(!desk && await rpc('reviewer_account')) {
    form.hidden=true;status.textContent='Use your separate artist account to submit a work.';return;
  }
  await list();
  if(visitorService){
    const target=get('[data-visitor-desk]');
    target.replaceChildren();
    try{
      const {visitorPanel}=await import('./visitor-review.js');
      await visitorPanel(target,{rpc,desk,showError:message=>{status.textContent=message;}});
    }catch{status.textContent='Exhibition visit reports are currently unavailable.';}
  }
}
async function list() {
  const rows=await rpc('list',{desk,page_no:page});
  queue.replaceChildren();status.textContent='';
  if(!rows.length) el('p','No submissions on this page.',queue);
  for(const r of rows) {
    const card=el('article','',queue); card.className='ex-record';
    el('h3',r.title,card);el('p',r.artist+' · '+r.medium+' · '+r.width_cm+' × '+r.height_cm+(r.depth_cm?' × '+r.depth_cm:'')+' cm · '+(r.placement||'wall'),card);
    el('p',r.price_ugx ? 'Asking price UGX '+r.price_ugx.toLocaleString() : 'Display only',card);
    el('p',r.note,card);el('strong',r.status,card);
    if(r.feedback) el('p','Reviewer note — '+r.feedback,card);
    if(desk && r.contact) el('p',r.contact,card);
    const actions=el('div','',card);actions.className='ex-actions';
    button(actions,'View submitted image',async()=>{
      const b64=await rpc('photo',{work:r.id});
      if(!b64) throw Error('Image unavailable.');
      let img=card.querySelector('img');if(!img) img=el('img','',card);
      img.alt=r.title;img.src='data:image/jpeg;base64,'+b64;
    });
    el('p','Archive display — '+(r.archive_ok?'permitted':'not permitted'),card);
    if(!desk && r.status!=='withdrawn') button(actions,r.archive_ok?'Withdraw archive permission':'Allow searchable archive display',async()=>{
      if(!confirm(r.archive_ok?'Request removal from the public archive?':'Allow the image, credit and label to remain publicly searchable after the show closes?'))return;
      await rpc('archive',{work:r.id,allow_archive:!r.archive_ok});await list();
    });
    if(!desk && !['declined','withdrawn'].includes(r.status)) button(actions,'Withdraw work',async()=>{
      if(!confirm('Withdraw this submission and request removal of any published copy?')) return;
      await rpc('withdraw',{work:r.id});await list();
    });
    if(desk && ['submitted','selected'].includes(r.status)) {
      const label=el('label','Note to artist',card);const feedback=el('textarea','',label);feedback.maxLength=600;
      let ref;
      if(r.status==='selected') {const a=el('label','Signed exhibition agreement reference',card);ref=el('input','',a);ref.maxLength=200;}
      const decide=async(decision)=>{
        await rpc('decide',{work:r.id,expected:r.status,decision,message:feedback.value,agreement:ref?.value||''});await list();
      };
      button(actions,r.status==='selected'?'Approve for publication':'Select for agreement',()=>decide(r.status==='selected'?'approved':'selected'));
      button(actions,'Decline',()=>decide('declined'));
    }
    if(desk && r.status==='approved') button(actions,'Download approved work',async()=>{
      const photo=await rpc('photo',{work:r.id});
      const payload={id:r.id,title:r.title,artist:r.artist,medium:r.medium,width_cm:r.width_cm,height_cm:r.height_cm,depth_cm:r.depth_cm,placement:r.placement,note:r.note,price_ugx:r.price_ugx,archive:r.archive_ok,photo};
      const url=URL.createObjectURL(new Blob([JSON.stringify(payload)],{type:'application/json'}));
      const a=el('a','',card);a.href=url;a.download=r.id+'.json';a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
    });
  }
  if(desk) button(queue,'Download current publication permissions',async()=>{
    const results=[];
    for(let i=0;;i++){
      const batch=await rpc('list',{desk:true,page_no:i});
      results.push(...batch.map(({id,status,archive_ok,archive_updated})=>({id,status,archive_ok,archive_updated})));
      if(batch.length<12)break;
    }
    const url=URL.createObjectURL(new Blob([JSON.stringify(results)],{type:'application/json'}));
    const a=el('a','',queue);a.href=url;a.download='exhibition-permissions.json';a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  });
  const nav=el('div','',queue);nav.className='ex-actions';
  if(page) button(nav,'Previous page',async()=>{page--;await list();});
  if(rows.length===12) button(nav,'Next page',async()=>{page++;await list();});
}
function onSubmit(target,action) {
  if(!target) return;
  target.onsubmit=async e=>{
    e.preventDefault();const b=target.querySelector('button');b.disabled=true;status.textContent='Working…';
    try{await action(new FormData(target));}catch(err){status.textContent=err.message;}finally{b.disabled=false;}
  };
}
onSubmit(get('[data-mfa]'),async data=>{
  const route='/auth/v1/factors/'+encodeURIComponent(factor);
  const challenge=await api(route+'/challenge',{});
  const elevated=await api(route+'/verify',{challenge_id:challenge.id,code:data.get('mfa_code').trim()});
  remember(elevated);get('[data-mfa]').reset();get('[data-mfa-help]').textContent='';get('[data-mfa]').hidden=true;await view();
});
onSubmit(login,async data=>{
  email=data.get('email').trim();
  if(turnstileSiteKey && !captchaToken) throw Error('Complete verification first.');
  try {await api('/auth/v1/otp',{email,create_user:!desk,gotrue_meta_security:{captcha_token:captchaToken}},null);}
  finally {if(widget!==undefined){window.turnstile.reset(widget);captchaToken=null;}}
  verify.hidden=false;status.textContent='Check your inbox for the sign-in code.';verify.elements.code.focus();
});
onSubmit(verify,async data=>{
  const next=await api('/auth/v1/verify',{email,token:data.get('code').trim(),type:'email'},null);
  remember(next);page=0;await view();verify.reset();
});
if(form) {
  const updateDepth = () => {
    const spatial = form.elements.placement.value !== 'wall';
    form.querySelector('[data-depth]').hidden = !spatial;
    form.elements.depth.disabled = !spatial;
    form.elements.depth.required = spatial;
  };
  form.elements.placement.addEventListener('change',updateDepth);
  form.addEventListener('reset',()=>queueMicrotask(updateDepth));
  updateDepth();
}
if(form) form.addEventListener('input',()=>{submissionId=null;});
onSubmit(form,async data=>{
  const file=data.get('image');if(file.size>8*1024*1024) throw Error('Choose a photograph smaller than 8 MB.');
  const pic=await createImageBitmap(file);const canvas=document.createElement('canvas');
  let side=1200, photo;
  do {
    const ratio=Math.min(1,side/Math.max(pic.width,pic.height));
    canvas.width=Math.max(1,Math.round(pic.width*ratio));canvas.height=Math.max(1,Math.round(pic.height*ratio));
    const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(pic,0,0,canvas.width,canvas.height);
    photo=canvas.toDataURL('image/jpeg',.76).split(',')[1];side*=.8;
  } while(photo.length>220000 && side>64);
  pic.close();submissionId??=crypto.randomUUID();
  const item=Object.fromEntries(data);delete item.image;item.photo=photo;item.id=submissionId;
  await freshSession();
  await api('/functions/v1/exhibition-submit',{item});submissionId=null;form.reset();page=0;await list();status.textContent='Your work is in the review queue.';
});
get('[data-out]').onclick=async()=>{
  try{await api('/auth/v1/logout',{});}catch{}remember(null);get('[data-mfa]').hidden=true;get('[data-mfa-help]').textContent='';form?.reset();if(form)form.hidden=false;queue.replaceChildren();get('[data-visitor-desk]').replaceChildren();status.textContent='Signed out.';await view();
};
if(projectUrl && publishableKey) {
  if(turnstileSiteKey){
    const js=document.createElement('script');js.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    js.onload=()=>{window.turnstile.ready(()=>{widget=window.turnstile.render(get('[data-captcha]'),{sitekey:turnstileSiteKey,callback:t=>captchaToken=t,'expired-callback':()=>captchaToken=null});});};
    js.onerror=()=>{status.textContent='Verification could not load. Reload or email Kamog.';};document.head.append(js);
  }
  get('[data-offline]').hidden=true;
  view().catch(err=>{status.textContent=err.message;login.hidden=false;});
}
