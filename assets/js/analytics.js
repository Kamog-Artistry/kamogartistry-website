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
  const canonical=()=>{try{const u=new URL(document.querySelector('link[rel="canonical"]')?.href);return u.origin===location.origin&&!u.search&&!u.hash?u:null;}catch{return null;}};
  // Only known static public routes and query-free URLs. Tag Assistant's numeric debug flag is allowed.
  const safeURL=()=>{const u=canonical();return !!u && u.pathname.replace(/\/$/,'')===location.pathname.replace(/\/index\.html$/,'/').replace(/\.html$/,'').replace(/\/$/,'')&&!location.hash&&(!location.search||/^\?gtm_debug=\d+$/.test(location.search));};
  const active=()=>started&&choice==='granted'&&safeURL();
  const setChoice=value=>{choice=value;try{localStorage.setItem(key,value);}catch{}};
  const section=()=>{const s=location.pathname.split('/')[1]?.replace(/\.html$/,'');return ['services','portfolio','gallery','campaigns','blog','marketplace','exhibitions','videos','contact','corporate-profile'].includes(s)?s:(!s?'home':'other');};
  const blank={asset_id:null,asset_name:null,video_percent:null,site_language:null,gallery_direction:null};
  function event(name,details={}){if(active())layer.push({event:name,commercial_section:section(),...blank,...details});}
  // Accept only same-origin published media paths, never link queries, captions, user input or form values.
  function media(raw,kind){try{const u=new URL(raw,location.href);const p=u.pathname;const rule=kind==='video'?/^\/assets\/(?:video|videos)\/[a-z0-9_./-]+\.(?:mp4|webm|ogg)$/i:/^\/assets\/img\/[a-z0-9_./-]+\.(?:webp|avif|png|jpe?g|gif)$/i;if(u.origin!==location.origin||u.search||u.hash||!rule.test(p)||p.includes('..')||/\/(?:brand|favicon|icons?|logos?|clients?|ui|private|uploads?)\//i.test(p))return null;let h=2166136261;for(const c of p)h=Math.imul(h^c.charCodeAt(0),16777619);return {asset_id:(h>>>0).toString(16).padStart(8,'0'),asset_name:p.split('/').pop().slice(0,100)};}catch{return null;}}
  function start(){
    if(started||choice!=='granted'||!safeURL())return;
    started=true; window['ga-disable-'+GA]=false;
    gtag('consent','update',{...defaults,analytics_storage:'granted'});
    let ref='';try{if(document.referrer)ref=new URL(document.referrer).origin+'/';}catch{}
    gtag('set',{allow_google_signals:false,allow_ad_personalization_signals:false,page_location:canonical().href,page_referrer:ref});
    layer.push({'gtm.start':Date.now(),event:'gtm.js',ka_page_location:canonical().href,ka_page_referrer:ref});
    const script=document.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtm.js?id='+GTM;document.head.append(script);
    const name={services:'service_view',portfolio:'portfolio_view',gallery:'gallery_view',campaigns:'campaign_view',marketplace:'marketplace_view',exhibitions:'exhibition_view'}[section()];if(name)event(name);
    watchImages();watchViewer();
  }
  function removeCookies(){for(const c of document.cookie.split(';')){const n=c.split('=')[0].trim();if(/^_ga(?:_|$)/.test(n)){for(const d of ['', '; domain=kamogartistry.com','; domain=.kamogartistry.com'])document.cookie=n+'=; Max-Age=0; path=/; Secure; SameSite=Lax'+d;}}}
  document.addEventListener('click',e=>{
    if(!active())return;
    const target=e.target;
    const lang=target.closest?.('button[data-language]')?.dataset.language;
    if(['en','fr','sw'].includes(lang))event('language_switch',{site_language:lang});
    const a=target.closest?.('a[href]');if(!a)return;
    let u;try{u=new URL(a.getAttribute('href'),location.href);}catch{return;}
    if(u.protocol==='tel:')event('phone_click');
    else if(u.protocol==='mailto:')event('email_click');
    else if(['wa.me','api.whatsapp.com','web.whatsapp.com','www.whatsapp.com'].includes(u.hostname))event('whatsapp_click');
    else if(u.origin===location.origin&&/^\/contact\/(request-quotation|tender-rfq-upload|request-proposal|quotation-request)(?:\/|$)/.test(u.pathname))event('rfq_click');
    else if(u.origin===location.origin&&a.hasAttribute('download')){const m=media(a.href,'image');if(m)event('image_download',m);}
    else if(u.origin===location.origin&&/^\/assets\/docs\/kamog-artistry-[a-z0-9_-]+\.pdf$/i.test(u.pathname)&&!u.search&&!u.hash)event('profile_download');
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
      en:{title:'Analytics cookies',notice:'We use optional analytics cookies to understand visits and improve our website. You can decline and continue browsing.',policy:'Privacy policy',yes:'Accept analytics',no:'Decline analytics',prefs:'Analytics & privacy',help:'Optional analytics cookies measure visits and interactions. Advertising cookies are off.',on:'Analytics is allowed.',off:'Analytics is declined.',pending:'Analytics is off until you accept.',enable:'Allow analytics',disable:'Decline analytics',fallback:'Privacy & analytics settings'},
      fr:{title:'Cookies de mesure d’audience',notice:'Nous utilisons des cookies de mesure d’audience facultatifs pour comprendre les visites et améliorer notre site. Vous pouvez refuser et continuer à naviguer.',policy:'Politique de confidentialité',yes:'Accepter',no:'Refuser',prefs:'Audience et confidentialité',help:'Les cookies facultatifs mesurent les visites et les interactions. Les cookies publicitaires sont désactivés.',on:'Mesure d’audience autorisée.',off:'Mesure d’audience refusée.',pending:'La mesure d’audience reste désactivée sans votre accord.',enable:'Autoriser',disable:'Refuser',fallback:'Confidentialité et audience'},
      sw:{title:'Vidakuzi vya uchanganuzi',notice:'Tunatumia vidakuzi vya hiari vya uchanganuzi kuelewa ziara na kuboresha tovuti. Unaweza kukataa na kuendelea kuvinjari.',policy:'Sera ya faragha',yes:'Kubali uchanganuzi',no:'Kataa uchanganuzi',prefs:'Uchanganuzi na faragha',help:'Vidakuzi vya hiari hupima ziara na matumizi ya tovuti. Vidakuzi vya matangazo vimezimwa.',on:'Uchanganuzi umeruhusiwa.',off:'Uchanganuzi umekataliwa.',pending:'Uchanganuzi umezimwa hadi ukubali.',enable:'Ruhusu uchanganuzi',disable:'Kataa uchanganuzi',fallback:'Mipangilio ya faragha na uchanganuzi'}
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
    actions.append(accept,decline);panel.append(head,p,actions,link);document.body.append(panel);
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
      head.textContent=t.title;p.textContent=t.notice;link.textContent=t.policy;accept.textContent=t.yes;decline.textContent=t.no;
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
