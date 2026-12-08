(() => {
  'use strict';
  const GTM='GTM-TRDPDRWV', GA='G-P65YN0CT4Y', key='ka-analytics-consent-v1';
  if(window.__kaAnalyticsInitialized || location.origin!=='https://kamogartistry.com')return;
  window.__kaAnalyticsInitialized=true;
  const defaults={analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
  const layer=window.dataLayer=window.dataLayer||[];
  const gtag=window.gtag=window.gtag||function(){layer.push(arguments);};
  gtag('consent','default',defaults);
  let choice=null, started=false;
  try{choice=localStorage.getItem(key);}catch{}
  window['ga-disable-'+GA]=true;
  const canonical=()=>{try{const u=new URL(document.querySelector('link[rel="canonical"]')?.href);return u.origin===location.origin&&!u.search&&!u.hash?u:null;}catch{return null;}};
  const privatePath=/(?:^|\/)(?:admin|api|private|account|auth|login|checkout|cart|track-order|order-tracking|orders?|support-desk|compliance|document-request|vendor-onboarding|tender-rfq-upload|secure-document-sharing|payment|payments|invoice|invoices|receipt|receipts|kyc|reset-password|dashboard)(?:[\/.-]|$)/i;
  const route=p=>p.replace(/\/index\.html$/,'/').replace(/\.html$/,'').replace(/\/$/,'');
  const campaignFields={utm_source:'campaign_source',utm_medium:'campaign_medium',utm_campaign:'campaign_name',utm_content:'campaign_content',utm_term:'campaign_term',utm_id:'campaign_id',utm_source_platform:null};
  const autoIds=new Set(['gclid','dclid','gbraid','wbraid','msclkid','fbclid','ttclid','twclid','li_fat_id','igshid','srsltid','epik','_gl','mc_eid','mkt_tok']);
  const slug=v=>/^[a-z0-9][a-z0-9_-]{0,79}$/i.test(v)&&!/[0-9]{7,}/.test(v)&&!/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}/i.test(v);
  function attribution(){
    const u=canonical();
    if(!u||route(u.pathname)!==route(location.pathname)||privatePath.test(u.pathname)||/^\/contact\//i.test(u.pathname)||location.hash)return null;
    if(location.search.length>2048)return null;
    const actual=new URL(location.href), fields={}, used=new Set(), strip=[];
    for(const [name,value] of actual.searchParams){
      if(used.has(name))return null;used.add(name);
      if(Object.hasOwn(campaignFields,name)){
        if(!slug(value))return null;
        u.searchParams.set(name,value);
        const field=campaignFields[name];if(field)fields[field]=value;
      }else if(name==='gtm_debug'&&/^\d{1,20}$/.test(value)){}
      else if(autoIds.has(name)&&/^[a-z0-9._~*+\-/=]{1,512}$/i.test(value)){strip.push(name);}
      else return null;
    }
    return {url:u.href,fields,strip};
  }
  const active=()=>started&&choice==='granted'&&!!attribution();
  const setChoice=value=>{choice=value;try{localStorage.setItem(key,value);}catch{}};
  const section=()=>{const s=location.pathname.split('/')[1]?.replace(/\.html$/,'');return ['services','portfolio','gallery','campaigns','blog','marketplace','exhibitions','videos','contact','corporate-profile'].includes(s)?s:(!s?'home':'other');};
  const blank={asset_id:null,asset_name:null,video_percent:null,site_language:null,gallery_direction:null,social_platform:null,download_type:null,enquiry_type:null};
  function event(name,details={}){if(active())layer.push({event:name,commercial_section:section(),...blank,...details});}
  // Accept only same-origin published media paths, never link queries, captions, user input or form values.
  function media(raw,kind){try{const u=new URL(raw,location.href);const p=u.pathname;const rule=kind==='video'?/^\/assets\/(?:video|videos)\/[a-z0-9_./-]+\.(?:mp4|webm|ogg)$/i:/^\/assets\/img\/[a-z0-9_./-]+\.(?:webp|avif|png|jpe?g|gif)$/i;if(u.origin!==location.origin||u.search||u.hash||!rule.test(p)||p.includes('..')||/\/(?:brand|favicon|icons?|logos?|clients?|ui|private|uploads?)\//i.test(p))return null;let h=2166136261;for(const c of p)h=Math.imul(h^c.charCodeAt(0),16777619);return {asset_id:(h>>>0).toString(16).padStart(8,'0'),asset_name:p.split('/').pop().slice(0,100)};}catch{return null;}}
  function start(){
    if(started||choice!=='granted')return;
    const tracking=attribution();if(!tracking)return;
    // Strip recognised click identifiers before loading Google; retain approved UTMs and debug flag.
    if(tracking.strip.length){
      try{const current=new URL(location.href);for(const name of tracking.strip)current.searchParams.delete(name);history.replaceState(history.state,'',current.href);}catch{return;}
      if(!attribution())return;
    }
    started=true; window['ga-disable-'+GA]=false;
    gtag('consent','update',{...defaults,analytics_storage:'granted'});
    let ref='';try{if(document.referrer){const r=new URL(document.referrer);if(/^https?:$/.test(r.protocol))ref=r.origin+'/';}}catch{}
    gtag('set',{allow_google_signals:false,allow_ad_personalization_signals:false,ads_data_redaction:true,url_passthrough:false,page_location:tracking.url,page_referrer:ref,...tracking.fields});
    layer.push({'gtm.start':Date.now(),event:'gtm.js',ka_page_location:tracking.url,ka_page_referrer:ref});
    const script=document.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtm.js?id='+GTM;document.head.append(script);
    const name={services:'service_view',portfolio:'portfolio_view',gallery:'gallery_view',campaigns:'campaign_view',marketplace:'marketplace_view',exhibitions:'exhibition_view'}[section()];if(name)event(name);
    if(/^\/marketplace\/products\/[^/]+/i.test(location.pathname))event('marketplace_product_view');
    watchImages();watchViewer();
  }
  function removeCookies(){for(const c of document.cookie.split(';')){const n=c.split('=')[0].trim();if(/^_ga(?:_|$)/.test(n)){for(const d of ['', '; domain=kamogartistry.com','; domain=.kamogartistry.com'])document.cookie=n+'=; Max-Age=0; path=/; Secure; SameSite=Lax'+d;}}}
  const socialHosts={pinterest:['pinterest.com','pin.it','pinterest.co.uk'],linkedin:['linkedin.com','lnkd.in'],instagram:['instagram.com'],facebook:['facebook.com','fb.com','fb.me'],tiktok:['tiktok.com'],youtube:['youtube.com','youtu.be'],x:['x.com','twitter.com'],threads:['threads.net','threads.com']};
  const socialPlatform=host=>Object.keys(socialHosts).find(key=>socialHosts[key].some(domain=>host===domain||host.endsWith('.'+domain)));
  const enquiries={
    'request-quotation':['rfq_click','quotation'], 'quotation-request':['rfq_click','quotation'],
    'request-proposal':['proposal_request_click','proposal'], 'tender-rfq-upload':['tender_rfq_click','tender'],
    'free-10-minute-consult':['consultation_click','consultation'], 'general-inquiry':['general_enquiry_click','general']
  };
  const publicPDF=p=>/^\/assets\/docs\/kamog-artistry-[a-z0-9_-]+\.pdf$/i.test(p)||/^\/assets\/docs\/(?:public|brochures|catalogues)\/[a-z0-9_-]+\.pdf$/i.test(p);
  document.addEventListener('click',e=>{
    if(!active())return;
    const target=e.target;
    const lang=target.closest?.('button[data-language]')?.dataset.language;
    if(['en','fr','sw'].includes(lang))event('language_switch',{site_language:lang});
    const a=target.closest?.('a[href]');if(!a)return;
    let u;try{u=new URL(a.getAttribute('href'),location.href);}catch{return;}
    if(u.protocol==='tel:')event('phone_click',{enquiry_type:'phone'});
    else if(u.protocol==='mailto:')event('email_click',{enquiry_type:'email'});
    else if(u.protocol==='https:'&&['wa.me','api.whatsapp.com','web.whatsapp.com','www.whatsapp.com','whatsapp.com'].includes(u.hostname))event('whatsapp_click',{enquiry_type:'whatsapp'});
    else if(u.origin===location.origin){
      const match=u.pathname.match(/^\/contact\/([^/]+)(?:\/|$)/i);const type=match?.[1].toLowerCase();const entry=type&&Object.hasOwn(enquiries,type)?enquiries[type]:null;
      if(entry){event(entry[0],{enquiry_type:entry[1]});if(entry[0]==='proposal_request_click'||entry[0]==='tender_rfq_click')event('rfq_click',{enquiry_type:entry[1]});return;}
      if(!u.search&&!u.hash&&publicPDF(u.pathname)){
        const profile=/^\/assets\/docs\/kamog-artistry-[a-z0-9_-]+\.pdf$/i.test(u.pathname);
        event(profile?'profile_download':'file_download',{download_type:profile?'company_document':'public_document'});
      }else if(a.hasAttribute('download')){const m=media(a.href,'image');if(m)event('image_download',m);}
    }else if(u.protocol==='https:'){const platform=socialPlatform(u.hostname);if(platform)event('social_profile_click',{social_platform:platform});}
  },true);
  // One view per distinct published asset per page after >=50% visibility for a full second.
  const seen=new Set(), timers=new Map();let io,domObserver;
  function watchImages(){if(!('IntersectionObserver' in window)||io)return;
    const observed=new WeakSet();
    io=new IntersectionObserver(entries=>{for(const entry of entries){const img=entry.target;clearTimeout(timers.get(img));timers.delete(img);if(!entry.isIntersecting||entry.intersectionRatio<.5||seen.size>=60)continue;
      const timer=setTimeout(()=>{timers.delete(img);if(!active()||document.hidden||!img.isConnected||!img.complete||!img.naturalWidth||!img.getClientRects().length)return;const m=media(img.currentSrc||img.src,'image');if(!m||seen.has(m.asset_id)||seen.size>=60)return;seen.add(m.asset_id);event('image_view',m);},1000);timers.set(img,timer);}}, {threshold:[0,.5]});
    const scan=node=>{if(!(node instanceof Element))return;const imgs=node.matches('img')?[node]:node.querySelectorAll('img');for(const img of imgs){if(observed.has(img)||!img.closest('main')||img.closest('header,footer,nav,dialog,.kgallery-viewer'))continue;observed.add(img);io.observe(img);}};
    scan(document.documentElement);domObserver=new MutationObserver(records=>{for(const r of records){for(const n of r.addedNodes)scan(n);for(const n of r.removedNodes){if(!(n instanceof Element))continue;for(const im of n.matches('img')?[n]:n.querySelectorAll('img')){io.unobserve(im);observed.delete(im);clearTimeout(timers.get(im));timers.delete(im);}}}});domObserver.observe(document.body,{childList:true,subtree:true});
  }
  // Actual gallery photo changes, including buttons, keyboard, swipe and wheel; no interception of gallery controls.
  function watchViewer(){const viewer=document.getElementById('kgallery-viewer'),img=document.getElementById('kgallery-large');const old=document.getElementById('lightbox'),oldImg=document.getElementById('lightbox-img');
    for(const [box,pic] of [[viewer,img],[old,oldImg]]){if(!box||!pic)continue;let last=null,count=0;
      const update=()=>{const open=box===viewer?box.hasAttribute('open'):getComputedStyle(box).display!=='none';if(!open){last=null;return;}if(!pic.complete||!pic.naturalWidth)return;const m=media(pic.currentSrc||pic.src,'image');if(!m||last===m.asset_id||count>=100)return;const first=!last;last=m.asset_id;count++;event(first?'image_expand':'gallery_photo_change',m);};
      const observer=new MutationObserver(update);observer.observe(box,{attributes:true,attributeFilter:['open','style','class','hidden']});observer.observe(pic,{attributes:true,attributeFilter:['src','srcset']});pic.addEventListener('load',update);update();}
  }
  const videoState=new WeakMap();
  function videoEvent(e){const v=e.target;if(!(v instanceof HTMLVideoElement)||!active())return;const m=media(v.currentSrc||v.querySelector('source[src]')?.src||v.src,'video');if(!m)return;let s=videoState.get(v);if(!s||s.id!==m.asset_id){s={id:m.asset_id,played:false,ended:false,points:new Set()};videoState.set(v,s);}
    if(e.type==='play'){if(!s.played){s.played=true;event('project_video_play',m);}}
    else if(e.type==='timeupdate'&&s.played&&Number.isFinite(v.duration)&&v.duration>0){for(const n of [25,50,75])if(v.currentTime/v.duration*100>=n&&!s.points.has(n)){s.points.add(n);event('project_video_progress',{...m,video_percent:n});}}
    else if(e.type==='ended'&&s.played&&!s.ended){s.ended=true;event('project_video_complete',{...m,video_percent:100});}}
  for(const name of ['play','timeupdate','ended'])document.addEventListener(name,videoEvent,true);
  function ui(){
    // Reuse the existing Site options dialog; never create a floating preferences button.
    const strings={
      en:{title:'Website analytics',notice:'Help us understand how our website is used by allowing analytics cookies.',policy:'Privacy policy',yes:'Allow',no:'Decline',prefs:'Cookie preferences',help:'Analytics cookies measure visits and interactions.',on:'Allowed',off:'Declined',pending:'Not selected',enable:'Allow',disable:'Decline',fallback:'Cookie preferences',change:'Change your preference under Options.'},
      fr:{title:'Mesure d’audience',notice:'Autorisez les cookies de mesure d’audience pour nous aider à comprendre comment notre site est utilisé.',policy:'Confidentialité',yes:'Autoriser',no:'Refuser',prefs:'Préférences de cookies',help:'Ces cookies mesurent les visites et les interactions.',on:'Autorisés',off:'Refusés',pending:'Aucun choix',enable:'Autoriser',disable:'Refuser',fallback:'Préférences de cookies',change:'Modifiez votre choix dans Options.'},
      sw:{title:'Takwimu za tovuti',notice:'Ruhusu vidakuzi vya uchanganuzi ili kutusaidia kuelewa jinsi tovuti yetu inavyotumiwa.',policy:'Sera ya faragha',yes:'Ruhusu',no:'Kataa',prefs:'Mipangilio ya vidakuzi',help:'Vidakuzi hivi hupima ziara na matumizi ya tovuti.',on:'Vimeruhusiwa',off:'Vimekataliwa',pending:'Bado hujachagua',enable:'Ruhusu',disable:'Kataa',fallback:'Mipangilio ya vidakuzi',change:'Badili chaguo lako kwenye Mipangilio.'}
    };
    const options=document.getElementById('site-settings');
    const optionsBody=options?.querySelector('.panel-body');
    const policySection=document.getElementById('cookies-and-analytics');
    const controls=[];
    const make=(tag,cls)=>{const e=document.createElement(tag);if(cls)e.className=cls;return e;};
    const button=(fn)=>{const b=make('button');b.type='button';b.addEventListener('click',fn);return b;};
    const policyLink=()=>{const a=make('a','ka-analytics-policy-link');a.href='/privacy-policy#cookies-and-analytics';return a;};
    const panel=make('section','ka-analytics-panel');panel.setAttribute('aria-labelledby','ka-analytics-title');
    const head=make('h2');head.id='ka-analytics-title';const p=make('p');const link=policyLink();
    const actions=make('div','ka-analytics-actions');
    const accept=button(()=>applyChoice('granted',true));const decline=button(()=>applyChoice('denied',true));
    const foot=make('div','ka-analytics-foot');const change=make('span');foot.append(change,link);
    actions.append(accept,decline);panel.append(head,p,actions,foot);document.body.append(panel);
    panel.hidden=choice==='granted'||choice==='denied';
    function preferences(parent){
      const field=make('fieldset','ka-analytics-options');const legend=make('legend');const help=make('p');const status=make('p','ka-analytics-status');status.setAttribute('aria-live','polite');
      const group=make('div','ka-analytics-actions');const allow=button(()=>applyChoice('granted'));const deny=button(()=>applyChoice('denied'));
      group.append(allow,deny);field.append(legend,help,status,group);
      const privacy=parent===policySection?null:policyLink();if(privacy)field.append(privacy);
      parent.append(field);controls.push({legend,help,status,allow,deny,privacy});
    }
    if(optionsBody)preferences(optionsBody);
    if(policySection)preferences(policySection);
    // Legacy pages without Site options: keep withdrawal accessible through a plain privacy link, not a new button.
    let fallback=null;
    if(!optionsBody&&!policySection&&!document.querySelector('a[href="/privacy-policy"],a[href="/privacy-policy/"],a[href="/privacy-policy.html"],a[href^="/privacy-policy#"],a[href^="https://kamogartistry.com/privacy-policy"]')){
      fallback=policyLink();fallback.classList.add('ka-analytics-fallback');
      (document.querySelector('footer .footer-bottom')||document.querySelector('footer')||document.body).append(fallback);
    }
    function sync(){
      const selected=document.querySelector('button[data-language][aria-pressed="true"]')?.dataset.language;
      const lang=selected||document.documentElement.lang.split('-')[0];const t=strings[lang]||strings.en;
      head.textContent=t.title;p.textContent=t.notice;link.textContent=t.policy;accept.textContent=t.yes;decline.textContent=t.no;change.textContent=optionsBody?t.change:'';change.hidden=!optionsBody;
      if(fallback)fallback.textContent=t.fallback;
      for(const c of controls){c.legend.textContent=t.prefs;c.help.textContent=t.help;c.status.textContent=choice==='granted'?t.on:choice==='denied'?t.off:t.pending;c.allow.textContent=t.enable;c.deny.textContent=t.disable;c.allow.setAttribute('aria-pressed',String(choice==='granted'));c.deny.setAttribute('aria-pressed',String(choice==='denied'));if(c.privacy)c.privacy.textContent=t.policy;}
    }
    function applyChoice(value,fromNotice=false){
      const wasStarted=started;setChoice(value);panel.hidden=true;sync();
      if(value==='granted')start();
      else {window['ga-disable-'+GA]=true;removeCookies();if(wasStarted){location.reload();return;}}
      // Do not focus the old footer (which used to jump visitors to the bottom of the page).
      if(fromNotice&&panel.contains(document.activeElement))document.getElementById('settings-open')?.focus({preventScroll:true});
    }
    document.addEventListener('click',e=>{if(e.target.closest?.('button[data-language]'))queueMicrotask(sync);});
    if(optionsBody&&'MutationObserver' in window){const observer=new MutationObserver(sync);for(const b of optionsBody.querySelectorAll('button[data-language]'))observer.observe(b,{attributes:true,attributeFilter:['aria-pressed']});}
    window.addEventListener('storage',e=>{if(e.key!==key&&e.key!==null)return;let saved=null;try{saved=localStorage.getItem(key);}catch{}if(saved===choice)return;if(saved==='granted'){choice=saved;panel.hidden=true;sync();start();}else{choice=saved;window['ga-disable-'+GA]=true;removeCookies();if(started){location.reload();return;}panel.hidden=choice==='denied';sync();}});
    sync();if(choice==='granted')start();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ui,{once:true});else ui();
})();
