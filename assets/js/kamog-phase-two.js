const header=document.querySelector('#global-header');
const menu=document.querySelector('#site-menu');
const triggers=[...document.querySelectorAll('[data-menu-trigger]')];
const controls=matchMedia('(max-width: 1040px)');
let opener;
const readingIndicators = document.querySelectorAll('.reading-progress');
const updateHeader=()=>{const moved=window.scrollY>24;const available=document.documentElement.scrollHeight-innerHeight;const progress=available>0?Math.max(0,Math.min(1,window.scrollY/available)):0;for(const indicator of readingIndicators)indicator.value=progress;header.classList.toggle('scrolled',moved);document.body.classList.toggle('page-scrolled',moved);};
addEventListener('scroll',updateHeader,{passive:true});
addEventListener('pageshow',updateHeader);
updateHeader();
for(const trigger of triggers) trigger.addEventListener('click',()=>{opener=trigger;menu.showModal();for(const button of triggers) button.setAttribute('aria-expanded','true');});
document.querySelector('#menu-close').addEventListener('click',()=>menu.close());
function clickedBackdrop(event, dialog) {
 const rect=dialog.getBoundingClientRect();
 return event.target===dialog && (event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom);
}
menu.addEventListener('click',event=>{
 if(event.target.closest('a') || clickedBackdrop(event,menu)) menu.close();
});
menu.addEventListener('close',()=>{for(const button of triggers) button.setAttribute('aria-expanded','false');if(opener?.offsetWidth) opener.focus({preventScroll:true});});
controls.addEventListener('change',event=>{if(!event.matches && document.body.classList.contains('market') && menu.open && opener?.closest('.mobile-dock')) menu.close();});
if('IntersectionObserver' in window) new IntersectionObserver(([entry])=>document.body.classList.toggle('footer-visible',entry.isIntersecting)).observe(document.querySelector('footer'));
const input=document.querySelector('#product-search');
if(input){
 const products=[...document.querySelectorAll('[data-search]')];
 const status=document.querySelector('.search-status');
 input.addEventListener('input',()=>{
  const tokens=input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
  for(const product of products) product.hidden=!tokens.every(token=>(product.dataset.search+' '+product.textContent).toLowerCase().includes(token));
  const count=products.filter(product=>!product.hidden).length;
  status.textContent=tokens.length?(count?count+' matching products':'No featured products match. Try a different term or open the live catalogue.'):'';
 });
}
const root=document.documentElement;
const system=matchMedia('(prefers-color-scheme: dark)');
const storage={
 get(key){try{return localStorage.getItem('kamog-'+key)}catch{return null}},
 set(key,value){try{localStorage.setItem('kamog-'+key,value)}catch{}}
};
const copy={
 fr:{
 "PPE and Branded Safety Wear in Uganda":"EPI et vêtements de sécurité personnalisés en Ouganda",
 "Wipeable Wall Planners in Uganda":"Tableaux de planification muraux effaçables en Ouganda",
 "Tell us what you need made":"Parlons de ce que vous souhaitez produire",
 "Send your artwork, quantities and deadline. We’ll help you choose the right production option.":"Envoyez vos fichiers, les quantités et le délai souhaité. Nous vous aiderons à choisir le mode de production adapté.",
 "Get a production quote":"Demander un devis de production",
 "Tell us what you need designed, printed, fabricated or installed.":"Indiquez ce que vous souhaitez faire concevoir, imprimer, fabriquer ou installer.",
 "Need a bulk or custom order?":"Une commande en gros ou sur mesure ?",
 "Share the product, quantity and branding requirements for a tailored quote.":"Indiquez le produit, la quantité et vos besoins de personnalisation pour obtenir un devis adapté.",
 "Want something like what you saw?":"Un exemple vous plaît ?",
 "Send us a reference and tell us how you’d like it customised.":"Envoyez-nous une référence et indiquez comment vous souhaitez la personnaliser.",
 "Let’s discuss your rollout":"Parlons de votre déploiement",
 "Tell us what your team needs and where the work will be delivered.":"Indiquez les besoins de votre équipe et le lieu de livraison.",
 "Start with your brief":"Commencez par votre cahier des charges",
 "Send the scope, location and deadline so we can confirm the next steps.":"Envoyez le périmètre, le lieu et le délai pour que nous puissions confirmer les prochaines étapes.",
 "Tell us about your next project":"Parlez-nous de votre prochain projet",
 "Share what you need made and when you need it.":"Précisez ce que vous souhaitez faire produire et pour quelle date.",
 "Email":"Courriel",
 "Navigation and selected sections are available in French and Kiswahili. Some pages and content are in English.":"La navigation et certaines sections sont disponibles en français et en kiswahili. Certaines pages et certains contenus sont en anglais.",
 "Site options":"Options du site",
 "Who we’ve worked with":"Ils nous ont fait confiance",
 "Branding, print & signage":"Identité visuelle, impression et signalétique",
 "From the gallery":"Extraits de la galerie",
 "Selected projects":"Projets sélectionnés",
 "Client directory":"Répertoire des clients",
 "Client testimonials":"Témoignages de clients",
 "From the first artwork proof to the finished print, sign or event display.":"De la première épreuve au support imprimé, à l’enseigne ou au matériel événementiel fini.",
 "Design, print and installation for businesses, institutions and events across Uganda.":"Conception, impression et installation pour les entreprises, institutions et événements en Ouganda.",
 "Corporate orders & procurement":"Commandes et achats d’entreprise",
 "Printing and signage guides":"Guides sur l’impression et la signalétique",
 "Explore the full gallery":"Voir toute la galerie",
 "Explore all services":"Voir tous les services",
 "See all projects":"Voir tous les projets",
 "Good ideas. Ready for production.":"De bonnes idées, prêtes à produire.",

 'Explore':'Explorer',
 'Branding, Graphic Design, Printing & Signage Company':'Entreprise de création de marques, de graphisme, d’impression et de signalétique','in Kampala, Uganda':'à Kampala, en Ouganda',
 'in Kampala':'à Kampala',
 'Branding, printing & signage in Kampala':'Image de marque, impression et signalétique à Kampala','Branding, design & print services':'Image de marque, design et impression','Services':'Services','Portfolio':'Réalisations','Gallery':'Galerie','Marketplace':'Boutique','Corporate':'Entreprise','Get a quote':'Demander un devis','Request a quote ↗':'Demander un devis ↗','Request a quote':'Demander un devis','Track order':'Suivre la commande','Home':'Accueil','Shop':'Boutique','Track':'Suivi','Options':'Options','Menu':'Menu','Explore Kamog Artistry':'Explorer Kamog Artistry','Site options':'Préférences du site','Language':'Langue','Appearance':'Apparence','Light':'Clair','Dark':'Sombre','System':'Système','Close':'Fermer','Close ×':'Fermer ×','Ask Kamog Artistry':'Demander à Kamog Artistry','How can we help?':'Comment vous aider ?','Find help':'Trouver de l’aide','Cart':'Panier','Checkout':'Commander','Shop by category':'Acheter par catégorie','Featured products':'Produits à découvrir','What we do':'Nos services','Contact':'Contact','About':'À propos','Insights':'Articles','Testimonials':'Témoignages',
 'Branding made to be seen.':'Une image de marque qui se remarque.','Branded products for every brief.':'Des produits personnalisés pour chaque projet.','Branding, printing & signage':'Image de marque, impression et signalétique','See our work ↘':'Voir nos réalisations ↘','Have a project in mind?':'Un projet en tête ?','Marketplace categories':'Catégories de la boutique','Shop categories ↘':'Voir les catégories ↘','Services & company':'Services et entreprise','Social links':'Réseaux sociaux',
 'Kamog Artistry designs, produces and installs branding for businesses, institutions and events across Uganda.':'Kamog Artistry conçoit, produit et installe des supports de marque pour les entreprises, institutions et événements en Ouganda.',
 'Shop branded apparel, merchandise, event displays, stationery and signage for your business or event.':'Découvrez des vêtements, objets promotionnels, supports événementiels, articles de papeterie et enseignes personnalisés.',
 },
 sw:{
 "PPE and Branded Safety Wear in Uganda":"Vifaa vya kujikinga na mavazi ya usalama vyenye chapa nchini Uganda",
 "Wipeable Wall Planners in Uganda":"Mbao za kupanga ratiba za ukutani zinazofutika nchini Uganda",
 "Tell us what you need made":"Tuambie unachohitaji tutengeneze",
 "Send your artwork, quantities and deadline. We’ll help you choose the right production option.":"Tuma michoro yako, idadi ya bidhaa na tarehe ya mwisho. Tutakusaidia kuchagua njia inayofaa ya uzalishaji.",
 "Get a production quote":"Omba makadirio ya gharama za uzalishaji",
 "Tell us what you need designed, printed, fabricated or installed.":"Tuambie unachohitaji kibuniwe, kichapishwe, kitengenezwe au kifungwe.",
 "Need a bulk or custom order?":"Unahitaji agizo la jumla au la kipekee?",
 "Share the product, quantity and branding requirements for a tailored quote.":"Taja bidhaa, idadi na mahitaji ya chapa ili upate makadirio yanayokufaa.",
 "Want something like what you saw?":"Umeona mfano unaokupendeza?",
 "Send us a reference and tell us how you’d like it customised.":"Tutumie mfano na utueleze ungependa tubadilishe nini.",
 "Let’s discuss your rollout":"Tujadili utekelezaji wa mradi wako",
 "Tell us what your team needs and where the work will be delivered.":"Tuambie mahitaji ya timu yako na mahali kazi itakapowasilishwa.",
 "Start with your brief":"Anza kwa maelezo ya mradi wako",
 "Send the scope, location and deadline so we can confirm the next steps.":"Tuma maelezo ya kazi, eneo na tarehe ya mwisho ili tuthibitishe hatua zinazofuata.",
 "Tell us about your next project":"Tuambie kuhusu mradi wako unaofuata",
 "Share what you need made and when you need it.":"Eleza unachohitaji kitengenezwe na tarehe unayokihitaji.",
 "Email":"Barua pepe",
 "Navigation and selected sections are available in French and Kiswahili. Some pages and content are in English.":"Menyu na sehemu teule zinapatikana kwa Kifaransa na Kiswahili. Baadhi ya kurasa na maudhui ziko kwa Kiingereza.",
 "Site options":"Mipangilio ya tovuti",
 "Who we’ve worked with":"Wateja tuliofanya nao kazi",
 "Branding, print & signage":"Chapa, uchapishaji na mabango",
 "From the gallery":"Kutoka kwenye matunzio",
 "Selected projects":"Miradi teule",
 "Client directory":"Orodha ya wateja",
 "Client testimonials":"Maoni ya wateja",
 "From the first artwork proof to the finished print, sign or event display.":"Kutoka kwenye hakikisho la kwanza la mchoro hadi chapisho, bango au kifaa cha maonyesho kilichokamilika.",
 "Design, print and installation for businesses, institutions and events across Uganda.":"Ubunifu, uchapishaji na usakinishaji kwa biashara, taasisi na hafla kote Uganda.",
 "Corporate orders & procurement":"Maagizo ya kampuni na ununuzi",
 "Printing and signage guides":"Miongozo ya uchapishaji na mabango",
 "Explore the full gallery":"Tazama matunzio yote",
 "Explore all services":"Tazama huduma zote",
 "See all projects":"Tazama miradi yote",
 "Good ideas. Ready for production.":"Mawazo mazuri, tayari kutekelezwa.",

 'Explore':'Chunguza',
 'Branding, Graphic Design, Printing & Signage Company':'Kampuni ya chapa, usanifu wa michoro, uchapishaji na mabango','in Kampala, Uganda':'jijini Kampala, Uganda',
 'in Kampala':'jijini Kampala',
 'Branding, printing & signage in Kampala':'Chapa, uchapishaji na mabango jijini Kampala','Branding, design & print services':'Huduma za chapa, usanifu na uchapishaji','Services':'Huduma','Portfolio':'Miradi','Gallery':'Matunzio','Marketplace':'Duka','Corporate':'Kampuni','Get a quote':'Omba makadirio','Request a quote ↗':'Omba makadirio ↗','Request a quote':'Omba makadirio','Track order':'Fuatilia agizo','Home':'Mwanzo','Shop':'Duka','Track':'Fuatilia','Options':'Mipangilio','Menu':'Menyu','Explore Kamog Artistry':'Gundua Kamog Artistry','Site options':'Mipangilio ya tovuti','Language':'Lugha','Appearance':'Mwonekano','Light':'Mwanga','Dark':'Giza','System':'Mfumo','Close':'Funga','Close ×':'Funga ×','Ask Kamog Artistry':'Uliza Kamog Artistry','How can we help?':'Tunaweza kukusaidiaje?','Find help':'Pata msaada','Cart':'Kikapu','Checkout':'Kamilisha ununuzi','Shop by category':'Nunua kwa kategoria','Featured products':'Bidhaa teule','What we do':'Huduma zetu','Contact':'Wasiliana nasi','About':'Kuhusu','Insights':'Makala','Testimonials':'Maoni ya wateja',
 'Branding made to be seen.':'Ubunifu wa chapa unaotambulika.','Branded products for every brief.':'Bidhaa zenye chapa kwa kila mradi.','Branding, printing & signage':'Chapa, uchapishaji na mabango','See our work ↘':'Tazama kazi zetu ↘','Have a project in mind?':'Una mradi akilini?','Marketplace categories':'Kategoria za duka','Shop categories ↘':'Tazama kategoria ↘','Services & company':'Huduma na kampuni','Social links':'Mitandao ya kijamii',
 'Kamog Artistry designs, produces and installs branding for businesses, institutions and events across Uganda.':'Kamog Artistry hubuni, hutengeneza na kufunga vifaa vya utambulisho wa chapa kwa biashara, taasisi na hafla kote Uganda.',
 'Shop branded apparel, merchandise, event displays, stationery and signage for your business or event.':'Nunua mavazi, bidhaa za matangazo, vifaa vya maonyesho, vifaa vya ofisi na mabango yenye chapa.',
 }
};
const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
const labels=[];
while(walker.nextNode()){
 const node=walker.currentNode;
 if(node.parentElement.closest("script,style")) continue;
 const value=node.nodeValue.trim();
 if((value in copy.fr)||(value in copy.sw)) labels.push([node,value,node.nodeValue.match(/^\s*/)[0],node.nodeValue.match(/\s*$/)[0]]);
}
let language='en';
function setLanguage(next){
 language=['en','fr','sw'].includes(next)?next:'en';
 for(const [node,value,before,after] of labels){
  const translated=copy[language]?.[value];
  node.nodeValue=before+(translated||value)+after;
  if(node.parentElement.children.length===0){
   if(translated) node.parentElement.lang=language;
   else node.parentElement.removeAttribute('lang');
  }
 }
 for(const button of document.querySelectorAll('[data-language]')) button.setAttribute('aria-pressed',String(button.dataset.language===language));
 storage.set('language',language);
 requestAnimationFrame(updateHeader);
}
function setTheme(theme){
 const choice=['light','dark','system'].includes(theme)?theme:'light';
 root.dataset.mode=choice==='system'?(system.matches?'dark':'light'):choice;
 for(const button of document.querySelectorAll('[data-theme]')) button.setAttribute('aria-pressed',String(button.dataset.theme===choice));
 storage.set('theme',choice);
}
const settings=document.getElementById('site-settings');
settings.addEventListener('click',event=>{
 const choice=event.target.closest('button[data-language],button[data-theme]');
 if(choice){
  if(choice.hasAttribute('data-language')) setLanguage(choice.dataset.language);
  else setTheme(choice.dataset.theme);
  settings.close();
 }else if(clickedBackdrop(event,settings)){
  settings.close();
 }
});
system.addEventListener('change',()=>setTheme(storage.get('theme')));
setLanguage(storage.get('language'));setTheme(storage.get('theme'));
for(const [buttonId,dialogId] of [['settings-open','site-settings'],['assistant-open','project-assistant']]){
 const button=document.getElementById(buttonId), panel=document.getElementById(dialogId);
 button.addEventListener('click',()=>panel.showModal());
 panel.querySelector('[data-close]').addEventListener('click',()=>panel.close());
 panel.addEventListener('close',()=>button.focus({preventScroll:true}));
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
if('IntersectionObserver' in window){
 const pages=new IntersectionObserver(entries=>{
  for(const entry of entries) if(entry.isIntersecting){
   if(!reduced.matches)entry.target.classList.add('book-open');
   pages.unobserve(entry.target);
  }
 },{threshold:.08});
 for(const section of document.querySelectorAll('main .block'))pages.observe(section);
}
const responses={
 tracking:['/track-order','Track order','Use your Kamog Artistry order reference on the tracking page.','Saisissez votre référence sur la page de suivi.','Tumia nambari ya agizo kwenye ukurasa wa ufuatiliaji.'],
 checkout:['/marketplace/checkout','Checkout','Checkout opens on the live Marketplace. Review the items in your cart before continuing.','La commande se finalise sur la boutique en ligne. Vérifiez votre panier avant de continuer.','Kamilisha ununuzi kwenye duka halisi. Hakiki bidhaa zilizo kwenye kikapu chako.'],
 shop:['/marketplace/products','View all products','Browse the live catalogue for product options and current prices.','Consultez le catalogue pour connaître les produits et les prix actuels.','Tazama katalogi kwa bidhaa na bei za sasa.'],
 artwork:['/contact','Contact','Tell us the artwork format, the final size and where it will be used. The team can confirm production requirements.','Indiquez le format du fichier, les dimensions et l’utilisation prévue.','Tueleze aina ya faili, ukubwa na mahali kazi itatumika.'],
 quote:['/contact','Get a quote','Share the item or service, quantity, size, deadline and delivery location so the team can price your brief.','Indiquez le produit ou service, la quantité, les dimensions, le délai et le lieu de livraison.','Taja bidhaa au huduma, idadi, ukubwa, tarehe ya mwisho na mahali pa kuwasilisha.'],
 help:['/contact','Contact','The team can help with your request. You can also ask here about quotes, artwork, products, checkout or tracking.','Notre équipe peut vous aider. Vous pouvez aussi poser une question sur les devis, les produits ou le suivi.','Timu yetu inaweza kukusaidia. Unaweza pia kuuliza kuhusu bei, bidhaa au ufuatiliaji.']
};
let assistantRequest=0;
document.querySelector('#assistant-form').addEventListener('submit',async event=>{
 event.preventDefault();
 const rawQuestion=document.querySelector('#assistant-question').value.trim();
 const question=rawQuestion.toLowerCase();
 const requestNumber=++assistantRequest;
 const key=/track|status|suivi|fuatilia/.test(question)?'tracking':/checkout|cart|payment|panier|kikapu|malipo/.test(question)?'checkout':/product|shop|catalog|produit|bidhaa|duka/.test(question)?'shop':/artwork|file|fichier|faili/.test(question)?'artwork':/quote|price|cost|devis|prix|bei|makadirio/.test(question)?'quote':'help';
 const [path,label,en,fr,sw]=responses[key];
 document.querySelector('#assistant-answer').textContent=({en,fr,sw})[language];
 const link=document.querySelector('#assistant-route');
 link.href='https://kamogartistry.com'+path;link.textContent=copy[language]?.[label]||label;link.hidden=false;
 try {
  const result=await fetch('/api/kamog-assistant',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:rawQuestion,language}),signal:AbortSignal.timeout(9500)});
  if(result.ok){
   const data=await result.json();
   if(requestNumber===assistantRequest && typeof data.answer==='string' && data.answer.trim())
    document.querySelector('#assistant-answer').textContent=data.answer;
  }
 } catch {
  // Keep the local answer and the verified destination available.
 }
});

for (const reel of document.querySelectorAll('[data-reel]')) {
  const slides = [...reel.querySelectorAll('[data-slide]')];
  const controls = reel.querySelector('.reel-controls');
  const status = reel.querySelector('.reel-status');
  let position = 0;
  let timer = 0;
  const interval = Number(reel.dataset.reelInterval) || 6800;
  function show(index) {
    position = (index + slides.length) % slides.length;
    for (const [i, slide] of slides.entries()) {
      if (i !== position) {
        slide.hidden = true;
        slide.classList.remove('hero-current');
        continue;
      }
      const image = slide.querySelector('img');
      if (image.dataset.src && !image.hasAttribute('src')) image.src = image.dataset.src;
      slide.hidden = false;
      slide.classList.add('hero-current');
    }
    status.textContent = (position + 1) + ' / ' + slides.length;
  }
  let visible = false;
  function sync() {
    clearInterval(timer);
    if (visible && !reduced.matches && !document.hidden && !reel.querySelector('[data-slide]:focus-visible')) {
      timer = setInterval(() => show(position + 1), interval);
    }
  }
  function moveBy(step) {
    status.setAttribute('aria-live', 'polite');
    show(position + step);
    sync();
  }
  reel.querySelector('[data-reel-prev]').addEventListener('click', () => moveBy(-1));
  reel.querySelector('[data-reel-next]').addEventListener('click', () => moveBy(1));
  for (const event of ['focusin', 'focusout']) {
    reel.addEventListener(event, () => requestAnimationFrame(sync));
  }
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(reel);
  }
  controls.hidden = false;
}

const aboutSubpages = new Map([
  ['our-process', '/about/our-process'],
  ['service-areas', '/about/service-areas'],
  ['faqs', '/about/faqs'],
  ['faq', '/about/faqs']
]);
for (const link of document.querySelectorAll('a[href*="/about#"], a[href*="/about/#"]')) {
  const url = new URL(link.href);
  const path = aboutSubpages.get(url.hash.slice(1));
  if (path && (url.origin === location.origin || url.hostname === 'kamogartistry.com' || url.hostname === 'www.kamogartistry.com')) {
    link.setAttribute('href', path);
  }
}

for (const group of document.querySelectorAll('#site-menu .dialog-nav,.desktop-rail .dialog-nav')) {
  const sections=[...group.querySelectorAll(':scope > details')];
  for (const section of sections) section.addEventListener('toggle',()=>{
    if (section.open) for(const sibling of sections) if(sibling!==section) sibling.open=false;
  });
}
for (const section of document.querySelectorAll('.client-section')) {
  const sync = () => section.classList.toggle('is-looping', !reduced.matches);
  reduced.addEventListener('change', sync);
  sync();
}

const dropdowns = [...document.querySelectorAll('.header-dropdown')];
for (const dropdown of dropdowns) {
  dropdown.addEventListener('toggle', () => {
    if (dropdown.open) for (const other of dropdowns) if (other !== dropdown) other.open = false;
  });
  dropdown.addEventListener('click', event => {
    if (event.target.closest('a')) {
      dropdown.open = false;
      dropdown.querySelector('summary').focus({preventScroll:true});
    }
  });
  dropdown.addEventListener('keydown', event => {
    if (event.key === 'Escape' && dropdown.open) {
      dropdown.open = false;
      dropdown.querySelector('summary').focus();
    }
  });
}
document.addEventListener('click', event => {
  for (const dropdown of dropdowns) if (!dropdown.contains(event.target)) dropdown.open = false;
});

if ('IntersectionObserver' in window) {
  const formatCount = new Intl.NumberFormat('en-UG');
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const el = entry.target;
      observer.unobserve(el);
      if (reduced.matches || document.hidden) continue;
      const target = Number(el.dataset.impactCount);
      if (!Number.isSafeInteger(target) || target < 1) continue;
      const started = performance.now();
      function rise(now) {
        const progress = reduced.matches || document.hidden ? 1 : Math.min(1,(now-started)/900);
        const amount = Math.round(target*(1-Math.pow(1-progress,3)));
        el.textContent = formatCount.format(amount);
        if(progress<1) requestAnimationFrame(rise);
      }
      requestAnimationFrame(rise);
    }
  }, {threshold:.25});
  for (const el of document.querySelectorAll('[data-impact-count]')) observer.observe(el);
}

const headingTimeline = CSS.supports('animation-timeline', '--heading-reveal') &&
  CSS.supports('animation-range', 'entry 0% cover 24%');
if (!headingTimeline && 'IntersectionObserver' in window && !reduced.matches) {
  const introObserver = new IntersectionObserver(entries=>{
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.remove('intro-pending');
      entry.target.classList.add('intro-visible');
      introObserver.unobserve(entry.target);
    }
  });
  for (const intro of document.querySelectorAll('.section-intro')) {
    intro.classList.add('intro-pending');
    introObserver.observe(intro);
  }
}

const projectTrack = document.querySelector('.home-project-track');
if (projectTrack) {
  const projectSection = projectTrack.closest('.home-projects');
  const projectControls = projectSection.querySelector('.project-strip-controls');
  const projects = [...projectTrack.querySelectorAll('.project-card')];
  projectControls.hidden = false;
  function stepProjects(direction) {
    const offset = projectTrack.scrollLeft;
    const end = projectTrack.scrollWidth - projectTrack.clientWidth;
    const stride = projects[1].offsetLeft - projects[0].offsetLeft;
    const next = direction > 0 && offset >= end - 4 ? 0
      : direction < 0 && offset <= 4 ? end : offset + direction * stride;
    const wraps = next === 0 || next === end;
    projectTrack.scrollTo({left:next,behavior:reduced.matches || wraps ? 'instant' : 'smooth'});
  }
  projectControls.querySelector('[data-project-prev]').addEventListener('click',()=>stepProjects(-1));
  projectControls.querySelector('[data-project-next]').addEventListener('click',()=>stepProjects(1));
  let visible = false;
  let resumeAfter = 0;
  let timer;
  function syncProjects() {
    clearInterval(timer);
    if (visible && !reduced.matches && !document.hidden) {
      timer = setInterval(()=>{
        if (Date.now() < resumeAfter || projectTrack.querySelector('a:focus-visible')) return;
        stepProjects(1);
      },6800);
    }
  }
  for (const event of ['pointerdown','wheel']) {
    projectSection.addEventListener(event,()=>{resumeAfter = Date.now() + 10000;},{passive:true});
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry])=>{
      visible = entry.isIntersecting;
      syncProjects();
    },{threshold:.15}).observe(projectTrack);
  }
  reduced.addEventListener('change',syncProjects);
  document.addEventListener('visibilitychange',syncProjects);
}

const wave = document.querySelector('.quote-wave');
const waveContext = wave?.getContext('2d');

if (waveContext && 'IntersectionObserver' in window && 'ResizeObserver' in window) {
  let width = 0;
  let height = 0;
  let scale = 1;
  let visible = false;
  let frame = 0;
  let elapsed = 0;
  let lastFrame = 0;

  function drawWave() {
    if (!width || !height) return;
    const step = width < 600 ? 16 : 22;
    const cycle = elapsed / 7600 * Math.PI * 2;
    waveContext.clearRect(0, 0, width, height);
    waveContext.fillStyle = getComputedStyle(wave).color;
    for (let row = -1; row * step <= height + step; row++) {
      for (let column = 0; column * step <= width; column++) {
        const x = (column + .5 + (row % 2) * .46) * step;
        const crest = Math.sin(Math.hypot(column - width / step * .65, row * 1.25) * .36 - cycle);
        const y = (row + .5) * step + crest * step * .43;
        const centerFade = .55 + .45 * Math.abs(2 * x / width - 1);
        waveContext.globalAlpha = (.16 + .13 * crest) * centerFade;
        waveContext.beginPath();
        const radius = 1.2 + crest * .34;
        if ((column + row) % 4 === 0) {
          waveContext.rect(x - radius, y - radius, radius * 2.8, radius);
        } else {
          waveContext.arc(x, y, radius, 0, Math.PI * 2);
        }
        waveContext.fill();
      }
    }
  }

  function tickWave(now) {
    if (lastFrame) elapsed = (elapsed + now - lastFrame) % 7600;
    lastFrame = now;
    drawWave();
    frame = requestAnimationFrame(tickWave);
  }

  function syncWave() {
    cancelAnimationFrame(frame);
    lastFrame = 0;
    drawWave();
    if (visible && !reduced.matches && !document.hidden) {
      frame = requestAnimationFrame(tickWave);
    }
  }

  new ResizeObserver(([entry]) => {
    width = entry.contentRect.width;
    height = entry.contentRect.height;
    scale = Math.min(devicePixelRatio || 1, 2);
    wave.width = Math.round(width * scale);
    wave.height = Math.round(height * scale);
    waveContext.setTransform(scale, 0, 0, scale, 0, 0);
    syncWave();
  }).observe(wave);

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncWave();
  }).observe(wave);

  new MutationObserver(drawWave).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-mode']
  });

  reduced.addEventListener('change', syncWave);
  document.addEventListener('visibilitychange', syncWave);
}

const copyrightYear = new Intl.DateTimeFormat('en-UG', {
  year: 'numeric',
  timeZone: 'Africa/Kampala',
}).format(new Date());

document.querySelectorAll('[data-copyright-year]').forEach((element) => {
  element.textContent = copyrightYear;
});
