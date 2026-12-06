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
 'Branding, printing & signage in Kampala':'Image de marque, impression et signalétique à Kampala','Branding, design & print services':'Image de marque, design et impression','Services':'Services','Portfolio':'Réalisations','Gallery':'Galerie','Marketplace':'Boutique','Corporate':'Entreprise','Get a quote':'Demander un devis','Request a quote ↗':'Demander un devis ↗','Request a quote':'Demander un devis','Track order':'Suivre la commande','Home':'Accueil','Shop':'Boutique','Track':'Suivi','Options':'Options','Menu':'Menu','Explore Kamog Artistry':'Explorer Kamog Artistry','Site options':'Préférences du site','Language':'Langue','Appearance':'Apparence','Light':'Clair','Dark':'Sombre','System':'Système','Close':'Fermer','Close ×':'Fermer ×','Ask Kamog Artistry':'K Assistant','How can we help?':'Comment vous aider ?','Find help':'Trouver de l’aide','Cart':'Panier','Checkout':'Commander','Shop by category':'Acheter par catégorie','Featured products':'Produits à découvrir','What we do':'Nos services','Contact':'Contact','About':'À propos','Insights':'Articles','Testimonials':'Témoignages',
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
 'Branding, printing & signage in Kampala':'Chapa, uchapishaji na mabango jijini Kampala','Branding, design & print services':'Huduma za chapa, usanifu na uchapishaji','Services':'Huduma','Portfolio':'Miradi','Gallery':'Matunzio','Marketplace':'Duka','Corporate':'Kampuni','Get a quote':'Omba makadirio','Request a quote ↗':'Omba makadirio ↗','Request a quote':'Omba makadirio','Track order':'Fuatilia agizo','Home':'Mwanzo','Shop':'Duka','Track':'Fuatilia','Options':'Mipangilio','Menu':'Menyu','Explore Kamog Artistry':'Gundua Kamog Artistry','Site options':'Mipangilio ya tovuti','Language':'Lugha','Appearance':'Mwonekano','Light':'Mwanga','Dark':'Giza','System':'Mfumo','Close':'Funga','Close ×':'Funga ×','Ask Kamog Artistry':'K Assistant','How can we help?':'Tunaweza kukusaidiaje?','Find help':'Pata msaada','Cart':'Kikapu','Checkout':'Kamilisha ununuzi','Shop by category':'Nunua kwa kategoria','Featured products':'Bidhaa teule','What we do':'Huduma zetu','Contact':'Wasiliana nasi','About':'Kuhusu','Insights':'Makala','Testimonials':'Maoni ya wateja',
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
  if(node.parentElement?.children.length===0){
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
// Shared K Assistant interface; existing dialog and launcher stay in place.
const assistantPanel=document.querySelector('#project-assistant');
const assistantForm=document.querySelector('#assistant-form');
if(assistantPanel&&assistantForm){
 const field=assistantForm.querySelector('#assistant-question'),send=assistantForm.querySelector('button[type="submit"]');
 const answerNode=assistantPanel.querySelector('#assistant-answer'),oldRoute=assistantPanel.querySelector('#assistant-route');
 const strings={en:{welcome:'Hello! How can I help?' ,placeholder:'Type your message…',send:'Send',reset:'New chat',wait:'Finding relevant information…',failed:'The assistant could not connect. Please try again or contact our team.',notice:'AI-assisted when available. Do not share private or payment information.',local:'From our published catalogue',ai:'AI-assisted answer',contact:'Contact our team',you:'You',assistant:'K Assistant'},fr:{welcome:'Bonjour ! Que souhaitez-vous personnaliser ou imprimer ?',placeholder:'Posez une question sur nos services…',send:'Envoyer',reset:'Nouvelle discussion',wait:'Recherche en cours…',failed:'Connexion impossible. Réessayez ou contactez notre équipe.',notice:'Assistance IA selon disponibilité. Ne partagez pas de données privées ou bancaires.',local:'Catalogue publié',ai:'Réponse assistée par IA',contact:'Contactez-nous',you:'Vous',assistant:'K Assistant'},sw:{welcome:'Habari! Unapanga kuweka chapa au kuchapisha nini?',placeholder:'Uliza kuhusu huduma au miradi…',send:'Tuma',reset:'Mazungumzo mapya',wait:'Natafuta taarifa husika…',failed:'Muunganisho umeshindikana. Jaribu tena au wasiliana nasi.',notice:'Usaidizi wa AI unapopatikana. Usitume taarifa za siri au malipo.',local:'Katalogi yetu',ai:'Jibu kwa msaada wa AI',contact:'Wasiliana nasi',you:'Wewe',assistant:'K Assistant'}};
 const tr=()=>strings[language]||strings.en;
 const make=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;return el;};
 const brandIcon=()=>{const img=make('img','ka-assistant-icon');img.src='/assets/img/assistant/k-assistant-icon.svg';img.alt='';img.width=36;img.height=36;img.decoding='async';return img;};
 const launcher=document.getElementById('assistant-open');
 if(launcher){launcher.replaceChildren(brandIcon(),make('span','ka-launch-label','Ask K'));launcher.setAttribute('aria-label','Ask K — K Assistant');launcher.title='Ask K';launcher.setAttribute('aria-haspopup','dialog');}
 const heading=assistantPanel.querySelector('#assistant-title');
 if(heading){
  const logo=make('img','ka-assistant-logo');logo.alt='K Assistant';logo.width=1417;logo.height=468;logo.decoding='async';
  const logoPaths={light:'/assets/img/assistant/k-assistant-logo-light.svg',dark:'/assets/img/assistant/k-assistant-logo-dark.svg'};
  const logoFallback={light:'data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiPz4KPHN2ZyBpZD0iTGF5ZXJfMSIgZGF0YS1uYW1lPSJMYXllciAxIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxNDE3LjMyIDQ2Ny43MiI+CiAgPGRlZnM+CiAgICA8c3R5bGU+CiAgICAgIC5jbHMtMSB7CiAgICAgICAgZmlsbDogIzNiM2EzYjsKICAgICAgfQoKICAgICAgLmNscy0yIHsKICAgICAgICBmaWxsOiAjMGE3OWM4OwogICAgICB9CgogICAgICAuY2xzLTMgewogICAgICAgIGZpbGw6ICNmZmY7CiAgICAgIH0KCiAgICAgIC5jbHMtNCB7CiAgICAgICAgZmlsbDogIzA0Njg5YTsKICAgICAgfQoKICAgICAgLmNscy01IHsKICAgICAgICBmaWxsOiAjOTdkOWVmOwogICAgICB9CgogICAgICAuY2xzLTYgewogICAgICAgIGZpbGw6ICM3NzhhYzU7CiAgICAgIH0KCiAgICAgIC5jbHMtNyB7CiAgICAgICAgZmlsbDogIzMyMzIzMzsKICAgICAgfQoKICAgICAgLmNscy04IHsKICAgICAgICBmaWxsOiAjZjY4NTIxOwogICAgICB9CiAgICA8L3N0eWxlPgogIDwvZGVmcz4KICA8Zz4KICAgIDxjaXJjbGUgY2xhc3M9ImNscy0zIiBjeD0iMjcxLjU3IiBjeT0iMjMzLjg2IiByPSIyMTYuMTIiLz4KICAgIDxwYXRoIGNsYXNzPSJjbHMtMiIgZD0iTTQ5NS4xMywyMzMuODZjMCwzMC4xOC01LjkxLDU5LjQ2LTE3LjU3LDg3LjAyLTExLjI2LDI2LjYyLTI3LjM4LDUwLjUzLTQ3LjkxLDcxLjA2LTIwLjUzLDIwLjUzLTQ0LjQ0LDM2LjY1LTcxLjA2LDQ3LjkxLTI3LjU3LDExLjY2LTU2Ljg1LDE3LjU3LTg3LjAyLDE3LjU3cy01OS40Ni01LjkxLTg3LjAyLTE3LjU3Yy0yNi42My0xMS4yNi01MC41My0yNy4zOC03MS4wNi00Ny45MS0yMC41My0yMC41My0zNi42NS00NC40NC00Ny45MS03MS4wNi0xMS42Ni0yNy41Ny0xNy41Ny01Ni44NS0xNy41Ny04Ny4wMnM1LjkxLTU5LjQ2LDE3LjU3LTg3LjAyYzExLjI2LTI2LjYzLDI3LjM4LTUwLjUzLDQ3LjkxLTcxLjA2LDIwLjUzLTIwLjUzLDQ0LjQ0LTM2LjY1LDcxLjA2LTQ3LjkxLDI3LjU3LTExLjY2LDU2Ljg0LTE3LjU3LDg3LjAyLTE3LjU3czU5LjQ2LDUuOTEsODcuMDIsMTcuNTdjMTQuMDUsNS45NCwyNy4zNCwxMy4yMywzOS43OCwyMS44MmwtOS4xNywyLjg2Yy0zMy44NS0yMi4wMS03NC4yNS0zNC44LTExNy42NC0zNC44LTExOS4zNiwwLTIxNi4xMiw5Ni43Ni0yMTYuMTIsMjE2LjEyczk2Ljc2LDIxNi4xMSwyMTYuMTIsMjE2LjExLDIxNi4xMS05Ni43NiwyMTYuMTEtMjE2LjExYzAtNTcuODMtMjIuNzEtMTEwLjM2LTU5LjctMTQ5LjE0bDIuOTgtNi45My41My0uMTZjMTkuNjUsMjAuMTEsMzUuMTUsNDMuMzgsNDYuMDgsNjkuMjEsMTEuNjYsMjcuNTYsMTcuNTcsNTYuODQsMTcuNTcsODcuMDJaIi8+CiAgICA8Zz4KICAgICAgPHBhdGggY2xhc3M9ImNscy00IiBkPSJNMjI0Ljg2LDE0My45MnY3NS40N2wxMDEuNzMtMTA1LjQ5aC03Mi4wNmMtMTYuMzksMC0yOS42NywxMy40NC0yOS42NywzMC4wMmgwWiIvPgogICAgICA8cGF0aCBjbGFzcz0iY2xzLTQiIGQ9Ik0zMjYuMDQsMzUyLjRsLTEwMS4wMS0xMDkuMjV2MzguNjNjMTMuNjcuODksMjQuNDksMTIuMzgsMjQuNDksMjYuNDNzLTEwLjgxLDI1LjU1LTI0LjQ5LDI2LjQzaDBjMCw5LjgsNy44NSwxNy43NSwxNy41NCwxNy43NWg4My40N1oiLz4KICAgICAgPHBhdGggY2xhc3M9ImNscy03IiBkPSJNMjg4LjU3LDIwOC4wNGMtMTEuMTksNTcuODksMjQuNjIsMTIwLjk0LDg3LjU5LDE0NC4zNlYxMTMuOWMtNDQuOTksMTQuNTQtNzkuMTcsNTAuNTQtODcuNTksOTQuMTRaTTM2NS42NywyMzYuNTNoLTY4LjYzYy0xLjkxLjA0LTMuNDgtMS41NS0zLjQ0LTMuNDQuMDMtMS44NCwxLjU4LTMuMzUsMy40NC0zLjMxaDY4LjYzYzIuMzItLjA3LDQuMDIsMS45NCwzLjc5LDMuODItLjIsMS42My0xLjgyLDMuMDMtMy43OSwyLjkzaDBaIi8+CiAgICAgIDxlbGxpcHNlIGNsYXNzPSJjbHMtMSIgY3g9IjE4Mi44OSIgY3k9IjMyOC41MSIgcng9IjE1LjkyIiByeT0iMTYuMTEiLz4KICAgICAgPGVsbGlwc2UgY2xhc3M9ImNscy04IiBjeD0iMjIzLjMyIiBjeT0iMzA4LjIxIiByeD0iMjIuNDkiIHJ5PSIyMi43NiIvPgogICAgICA8ZWxsaXBzZSBjbGFzcz0iY2xzLTYiIGN4PSIxODQuNDYiIGN5PSIyOTIuODQiIHJ4PSI5LjYiIHJ5PSI5LjcxIi8+CiAgICAgIDxlbGxpcHNlIGNsYXNzPSJjbHMtNSIgY3g9IjE3My4zMyIgY3k9IjI3Ni4xNCIgcng9IjQuOCIgcnk9IjQuODUiLz4KICAgIDwvZz4KICAgIDxwb2x5Z29uIGNsYXNzPSJjbHMtOCIgcG9pbnRzPSI0MjcuNTYgNTMuNzkgNDUyLjkxIDY0LjcgNDI2LjU2IDcyLjkxIDQxNS42NSA5OC4yNiA0MDcuNDQgNzEuOTIgMzgyLjA5IDYxLjAxIDQwOC40NCA1Mi43OSA0MTkuMzQgMjcuNDUgNDI3LjU2IDUzLjc5Ii8+CiAgPC9nPgogIDxnPgogICAgPHBhdGggZD0iTTYzMS4zNiwyODQuNDdsLTQ5Ljk4LTUwLjI5djUwLjI5aC0xOS40OHYtMTA3LjUyaDE5LjQ4djQ4LjE3bDQ4LjAyLTQ4LjE3aDIzLjQxbC01Mi4yNSw1MS42NCw1NC42Nyw1NS44N2gtMjMuODZaIi8+CiAgICA8cGF0aCBkPSJNNzc1LjI3LDI1OS4yNWgtNTIuNTVsLTEwLjg3LDI1LjIyaC0xOS42M2w0OC42Mi0xMDcuNTJoMTUuODZsNDguNzgsMTA3LjUyaC0xOS40OGwtMTAuNzItMjUuMjJaTTc2OC43NywyNDQuMTVsLTE5Ljc4LTQ2LjA2LTE5Ljc4LDQ2LjA2aDM5LjU2WiIvPgogICAgPHBhdGggZD0iTTgwOS40LDI3Ni4wMWw1LjI5LTEzLjI5YzguMTUsNi4wNCwxNy40Niw5LjA2LDI3Ljk0LDkuMDYsNC41MywwLDguMDMtLjc1LDEwLjUtMi4yNywyLjQ3LTEuNTEsMy43LTMuNjIsMy43LTYuMzQsMC0yLjMxLS44Ni00LjE1LTIuNTctNS41MS0xLjcxLTEuMzYtNC42My0yLjU0LTguNzYtMy41NWwtMTIuNjgtMi44N2MtMTMuODktMy4wMi0yMC44NC0xMC4xMi0yMC44NC0yMS4yOSwwLTQuNjMsMS4zMS04LjczLDMuOTMtMTIuMzEsMi42Mi0zLjU3LDYuMjktNi4zNywxMS4wMi04LjM4LDQuNzMtMi4wMSwxMC4yMi0zLjAyLDE2LjQ2LTMuMDIsNS40NCwwLDEwLjY3LjgzLDE1LjcxLDIuNDksNS4wMywxLjY2LDkuNDYsNC4wNSwxMy4yOSw3LjE3bC01LjU5LDEyLjg0Yy03LjY1LTUuNjQtMTUuNS04LjQ2LTIzLjU2LTguNDYtNC4zMywwLTcuNy44MS0xMC4xMiwyLjQyLTIuNDIsMS42MS0zLjYyLDMuODMtMy42Miw2LjY0LDAsMi4yMi43MywzLjk4LDIuMTksNS4yOSwxLjQ2LDEuMzEsMy45NSwyLjQyLDcuNDgsMy4zMmwxMi45OSwyLjg3YzcuNTUsMS43MSwxMy4wNiw0LjM2LDE2LjU0LDcuOTMsMy40NywzLjU3LDUuMjEsOC4yMyw1LjIxLDEzLjk3LDAsNy4wNS0yLjgyLDEyLjY0LTguNDYsMTYuNzYtNS42NCw0LjEzLTEzLjM0LDYuMTktMjMuMSw2LjE5LTEzLjc5LDAtMjQuNzctMy4yMi0zMi45Mi05LjY2WiIvPgogICAgPHBhdGggZD0iTTg4NS4wNSwyNzYuMDFsNS4yOS0xMy4yOWM4LjE1LDYuMDQsMTcuNDYsOS4wNiwyNy45NCw5LjA2LDQuNTMsMCw4LjAzLS43NSwxMC41LTIuMjcsMi40Ny0xLjUxLDMuNy0zLjYyLDMuNy02LjM0LDAtMi4zMS0uODYtNC4xNS0yLjU3LTUuNTEtMS43MS0xLjM2LTQuNjMtMi41NC04Ljc2LTMuNTVsLTEyLjY4LTIuODdjLTEzLjg5LTMuMDItMjAuODQtMTAuMTItMjAuODQtMjEuMjksMC00LjYzLDEuMzEtOC43MywzLjkzLTEyLjMxLDIuNjItMy41Nyw2LjI5LTYuMzcsMTEuMDItOC4zOCw0LjczLTIuMDEsMTAuMjItMy4wMiwxNi40Ni0zLjAyLDUuNDQsMCwxMC42Ny44MywxNS43MSwyLjQ5LDUuMDMsMS42Niw5LjQ2LDQuMDUsMTMuMjksNy4xN2wtNS41OSwxMi44NGMtNy42NS01LjY0LTE1LjUtOC40Ni0yMy41Ni04LjQ2LTQuMzMsMC03LjcuODEtMTAuMTIsMi40Mi0yLjQyLDEuNjEtMy42MiwzLjgzLTMuNjIsNi42NCwwLDIuMjIuNzMsMy45OCwyLjE5LDUuMjksMS40NiwxLjMxLDMuOTUsMi40Miw3LjQ4LDMuMzJsMTIuOTksMi44N2M3LjU1LDEuNzEsMTMuMDYsNC4zNiwxNi41NCw3LjkzLDMuNDcsMy41Nyw1LjIxLDguMjMsNS4yMSwxMy45NywwLDcuMDUtMi44MiwxMi42NC04LjQ2LDE2Ljc2LTUuNjQsNC4xMy0xMy4zNCw2LjE5LTIzLjEsNi4xOS0xMy43OSwwLTI0Ljc3LTMuMjItMzIuOTItOS42NloiLz4KICAgIDxwYXRoIGQ9Ik05ODUuNDcsMTczLjYzdjE4LjU3aC0yMC45OXYtMTguNTdoMjAuOTlaTTk2NS42OSwyMDguMjFoMTguNzJ2NzYuMjZoLTE4Ljcydi03Ni4yNloiLz4KICAgIDxwYXRoIGQ9Ik0xMDAwLjExLDI3Ni4wMWw1LjI5LTEzLjI5YzguMTUsNi4wNCwxNy40Niw5LjA2LDI3Ljk0LDkuMDYsNC41MywwLDguMDMtLjc1LDEwLjUtMi4yNywyLjQ3LTEuNTEsMy43LTMuNjIsMy43LTYuMzQsMC0yLjMxLS44Ni00LjE1LTIuNTctNS41MS0xLjcxLTEuMzYtNC42My0yLjU0LTguNzYtMy41NWwtMTIuNjgtMi44N2MtMTMuODktMy4wMi0yMC44NC0xMC4xMi0yMC44NC0yMS4yOSwwLTQuNjMsMS4zMS04LjczLDMuOTMtMTIuMzEsMi42Mi0zLjU3LDYuMjktNi4zNywxMS4wMi04LjM4LDQuNzMtMi4wMSwxMC4yMi0zLjAyLDE2LjQ2LTMuMDIsNS40NCwwLDEwLjY3LjgzLDE1LjcxLDIuNDksNS4wMywxLjY2LDkuNDYsNC4wNSwxMy4yOSw3LjE3bC01LjU5LDEyLjg0Yy03LjY1LTUuNjQtMTUuNS04LjQ2LTIzLjU2LTguNDYtNC4zMywwLTcuNy44MS0xMC4xMiwyLjQyLTIuNDIsMS42MS0zLjYyLDMuODMtMy42Miw2LjY0LDAsMi4yMi43MywzLjk4LDIuMTksNS4yOSwxLjQ2LDEuMzEsMy45NSwyLjQyLDcuNDgsMy4zMmwxMi45OSwyLjg3YzcuNTUsMS43MSwxMy4wNiw0LjM2LDE2LjU0LDcuOTMsMy40NywzLjU3LDUuMjEsOC4yMyw1LjIxLDEzLjk3LDAsNy4wNS0yLjgyLDEyLjY0LTguNDYsMTYuNzYtNS42NCw0LjEzLTEzLjM0LDYuMTktMjMuMSw2LjE5LTEzLjc5LDAtMjQuNzctMy4yMi0zMi45Mi05LjY2WiIvPgogICAgPHBhdGggZD0iTTExMDQuMDEsMjIyLjR2MzQuMTNjMCw4Ljk2LDQuMTgsMTMuNDQsMTIuNTMsMTMuNDQsMi4zMSwwLDQuODMtLjQsNy41NS0xLjIxdjE0Ljk1Yy0zLjMyLDEuMjEtNy4zNSwxLjgxLTEyLjA4LDEuODEtOC42NiwwLTE1LjMtMi40Mi0xOS45My03LjI1LTQuNjMtNC44My02Ljk1LTExLjc4LTYuOTUtMjAuODR2LTM1LjAzaC0xNC42NXYtMTQuMTloMTQuNjV2LTE4LjU3bDE4Ljg4LTYuMzR2MjQuOTJoMjAuMjR2MTQuMTloLTIwLjI0WiIvPgogICAgPHBhdGggZD0iTTEyMTAuMTcsMjA4LjIxdjc2LjI2aC0xOC41N3YtMTIuMjNjLTIuMzIsNC4yMy01LjY0LDcuNTMtOS45Nyw5Ljg5LTQuMzMsMi4zNi05LjI2LDMuNTUtMTQuOCwzLjU1LTYuNjQsMC0xMi41My0xLjYxLTE3LjY3LTQuODMtNS4xMy0zLjIyLTkuMTEtNy44LTExLjkzLTEzLjc0LTIuODItNS45NC00LjIzLTEyLjg0LTQuMjMtMjAuNjlzMS40My0xNC44Miw0LjMtMjAuOTFjMi44Ny02LjA5LDYuODctMTAuODIsMTItMTQuMTksNS4xMy0zLjM3LDEwLjk3LTUuMDYsMTcuNTItNS4wNiw1LjU0LDAsMTAuNDcsMS4xOCwxNC44LDMuNTUsNC4zMywyLjM3LDcuNjUsNS42Niw5Ljk3LDkuODl2LTExLjQ4aDE4LjU3Wk0xMTg2LjQ2LDI2NC4zOGMzLjQyLTQuMzMsNS4xMy0xMC40Miw1LjEzLTE4LjI3cy0xLjcxLTE0LjI0LTUuMTMtMTguNTdjLTMuNDItNC4zMy04LjMxLTYuNDktMTQuNjUtNi40OXMtMTEuMSwyLjI0LTE0LjU3LDYuNzJjLTMuNDcsNC40OC01LjIxLDEwLjctNS4yMSwxOC42NXMxLjc0LDEzLjg5LDUuMjEsMTguMTJjMy40Nyw0LjIzLDguMzgsNi4zNCwxNC43Miw2LjM0czExLjA3LTIuMTYsMTQuNS02LjQ5WiIvPgogICAgPHBhdGggZD0iTTEzMDEuNjcsMjM3LjY2djQ2LjgxaC0xOC44OHYtNDUuOTFjMC02LjA0LTEuMTYtMTAuNDQtMy40Ny0xMy4yMS0yLjMyLTIuNzctNS44OS00LjE1LTEwLjcyLTQuMTUtNS43NCwwLTEwLjM3LDEuODQtMTMuODksNS41MS0zLjUyLDMuNjgtNS4yOSw4LjUzLTUuMjksMTQuNTd2NDMuMTloLTE4Ljcydi01NC42NmMwLTguMDUtLjQtMTUuMjUtMS4yMS0yMS41OWgxNy42N2wxLjM2LDEyLjUzYzIuNjItNC42Myw2LjE3LTguMiwxMC42NS0xMC43Miw0LjQ4LTIuNTIsOS41NC0zLjc3LDE1LjE4LTMuNzcsMTguMjIsMCwyNy4zMywxMC40NywyNy4zMywzMS40MVoiLz4KICAgIDxwYXRoIGQ9Ik0xMzQ1Ljc3LDIyMi40djM0LjEzYzAsOC45Niw0LjE4LDEzLjQ0LDEyLjUzLDEzLjQ0LDIuMzEsMCw0LjgzLS40LDcuNTUtMS4yMXYxNC45NWMtMy4zMiwxLjIxLTcuMzUsMS44MS0xMi4wOCwxLjgxLTguNjYsMC0xNS4zLTIuNDItMTkuOTMtNy4yNS00LjYzLTQuODMtNi45NS0xMS43OC02Ljk1LTIwLjg0di0zNS4wM2gtMTQuNjV2LTE0LjE5aDE0LjY1di0xOC41N2wxOC44OC02LjM0djI0LjkyaDIwLjI0djE0LjE5aC0yMC4yNFoiLz4KICA8L2c+Cjwvc3ZnPg==',dark:'data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiPz4KPHN2ZyBpZD0iTGF5ZXJfMSIgZGF0YS1uYW1lPSJMYXllciAxIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxNDE3LjMyIDQ2Ny43MiI+CiAgPGRlZnM+CiAgICA8c3R5bGU+CiAgICAgIC5jbHMtMSB7CiAgICAgICAgZmlsbDogIzNiM2EzYjsKICAgICAgfQoKICAgICAgLmNscy0yIHsKICAgICAgICBmaWxsOiAjMGE3OWM4OwogICAgICB9CgogICAgICAuY2xzLTMgewogICAgICAgIGZpbGw6ICNmZmY7CiAgICAgIH0KCiAgICAgIC5jbHMtNCB7CiAgICAgICAgZmlsbDogIzA0Njg5YTsKICAgICAgfQoKICAgICAgLmNscy01IHsKICAgICAgICBmaWxsOiAjOTdkOWVmOwogICAgICB9CgogICAgICAuY2xzLTYgewogICAgICAgIGZpbGw6ICM3NzhhYzU7CiAgICAgIH0KCiAgICAgIC5jbHMtNyB7CiAgICAgICAgZmlsbDogIzMyMzIzMzsKICAgICAgfQoKICAgICAgLmNscy04IHsKICAgICAgICBmaWxsOiAjZjY4NTIxOwogICAgICB9CiAgICA8L3N0eWxlPgogIDwvZGVmcz4KICA8Y2lyY2xlIGNsYXNzPSJjbHMtMyIgY3g9IjI3MS41NyIgY3k9IjIzMy44NiIgcj0iMjE2LjEyIi8+CiAgPHBhdGggY2xhc3M9ImNscy0yIiBkPSJNNDk1LjEzLDIzMy44NmMwLDMwLjE4LTUuOTEsNTkuNDYtMTcuNTcsODcuMDItMTEuMjYsMjYuNjItMjcuMzgsNTAuNTMtNDcuOTEsNzEuMDYtMjAuNTMsMjAuNTMtNDQuNDQsMzYuNjUtNzEuMDYsNDcuOTEtMjcuNTcsMTEuNjYtNTYuODUsMTcuNTctODcuMDIsMTcuNTdzLTU5LjQ2LTUuOTEtODcuMDItMTcuNTdjLTI2LjYzLTExLjI2LTUwLjUzLTI3LjM4LTcxLjA2LTQ3LjkxLTIwLjUzLTIwLjUzLTM2LjY1LTQ0LjQ0LTQ3LjkxLTcxLjA2LTExLjY2LTI3LjU3LTE3LjU3LTU2Ljg1LTE3LjU3LTg3LjAyczUuOTEtNTkuNDYsMTcuNTctODcuMDJjMTEuMjYtMjYuNjMsMjcuMzgtNTAuNTMsNDcuOTEtNzEuMDYsMjAuNTMtMjAuNTMsNDQuNDQtMzYuNjUsNzEuMDYtNDcuOTEsMjcuNTctMTEuNjYsNTYuODQtMTcuNTcsODcuMDItMTcuNTdzNTkuNDYsNS45MSw4Ny4wMiwxNy41N2MxNC4wNSw1Ljk0LDI3LjM0LDEzLjIzLDM5Ljc4LDIxLjgybC05LjE3LDIuODZjLTMzLjg1LTIyLjAxLTc0LjI1LTM0LjgtMTE3LjY0LTM0LjgtMTE5LjM2LDAtMjE2LjEyLDk2Ljc2LTIxNi4xMiwyMTYuMTJzOTYuNzYsMjE2LjExLDIxNi4xMiwyMTYuMTEsMjE2LjExLTk2Ljc2LDIxNi4xMS0yMTYuMTFjMC01Ny44My0yMi43MS0xMTAuMzYtNTkuNy0xNDkuMTRsMi45OC02LjkzLjUzLS4xNmMxOS42NSwyMC4xMSwzNS4xNSw0My4zOCw0Ni4wOCw2OS4yMSwxMS42NiwyNy41NiwxNy41Nyw1Ni44NCwxNy41Nyw4Ny4wMloiLz4KICA8Zz4KICAgIDxwYXRoIGNsYXNzPSJjbHMtNCIgZD0iTTIyNC44NiwxNDMuOTJ2NzUuNDdsMTAxLjczLTEwNS40OWgtNzIuMDZjLTE2LjM5LDAtMjkuNjcsMTMuNDQtMjkuNjcsMzAuMDJoMFoiLz4KICAgIDxwYXRoIGNsYXNzPSJjbHMtNCIgZD0iTTMyNi4wNCwzNTIuNGwtMTAxLjAxLTEwOS4yNXYzOC42M2MxMy42Ny44OSwyNC40OSwxMi4zOCwyNC40OSwyNi40M3MtMTAuODEsMjUuNTUtMjQuNDksMjYuNDNoMGMwLDkuOCw3Ljg1LDE3Ljc1LDE3LjU0LDE3Ljc1aDgzLjQ3WiIvPgogICAgPHBhdGggY2xhc3M9ImNscy03IiBkPSJNMjg4LjU3LDIwOC4wNGMtMTEuMTksNTcuODksMjQuNjIsMTIwLjk0LDg3LjU5LDE0NC4zNlYxMTMuOWMtNDQuOTksMTQuNTQtNzkuMTcsNTAuNTQtODcuNTksOTQuMTRaTTM2NS42NywyMzYuNTNoLTY4LjYzYy0xLjkxLjA0LTMuNDgtMS41NS0zLjQ0LTMuNDQuMDMtMS44NCwxLjU4LTMuMzUsMy40NC0zLjMxaDY4LjYzYzIuMzItLjA3LDQuMDIsMS45NCwzLjc5LDMuODItLjIsMS42My0xLjgyLDMuMDMtMy43OSwyLjkzaDBaIi8+CiAgICA8ZWxsaXBzZSBjbGFzcz0iY2xzLTEiIGN4PSIxODIuODkiIGN5PSIzMjguNTEiIHJ4PSIxNS45MiIgcnk9IjE2LjExIi8+CiAgICA8ZWxsaXBzZSBjbGFzcz0iY2xzLTgiIGN4PSIyMjMuMzIiIGN5PSIzMDguMjEiIHJ4PSIyMi40OSIgcnk9IjIyLjc2Ii8+CiAgICA8ZWxsaXBzZSBjbGFzcz0iY2xzLTYiIGN4PSIxODQuNDYiIGN5PSIyOTIuODQiIHJ4PSI5LjYiIHJ5PSI5LjcxIi8+CiAgICA8ZWxsaXBzZSBjbGFzcz0iY2xzLTUiIGN4PSIxNzMuMzMiIGN5PSIyNzYuMTQiIHJ4PSI0LjgiIHJ5PSI0Ljg1Ii8+CiAgPC9nPgogIDxwb2x5Z29uIGNsYXNzPSJjbHMtOCIgcG9pbnRzPSI0MjcuNTYgNTMuNzkgNDUyLjkxIDY0LjcgNDI2LjU2IDcyLjkxIDQxNS42NSA5OC4yNiA0MDcuNDQgNzEuOTIgMzgyLjA5IDYxLjAxIDQwOC40NCA1Mi43OSA0MTkuMzQgMjcuNDUgNDI3LjU2IDUzLjc5Ii8+CiAgPGc+CiAgICA8cGF0aCBjbGFzcz0iY2xzLTMiIGQ9Ik02MzEuMzYsMjg0LjQ3bC00OS45OC01MC4yOXY1MC4yOWgtMTkuNDh2LTEwNy41MmgxOS40OHY0OC4xN2w0OC4wMi00OC4xN2gyMy40MWwtNTIuMjUsNTEuNjQsNTQuNjcsNTUuODdoLTIzLjg2WiIvPgogICAgPHBhdGggY2xhc3M9ImNscy0zIiBkPSJNNzc1LjI3LDI1OS4yNWgtNTIuNTVsLTEwLjg3LDI1LjIyaC0xOS42M2w0OC42Mi0xMDcuNTJoMTUuODZsNDguNzgsMTA3LjUyaC0xOS40OGwtMTAuNzItMjUuMjJaTTc2OC43NywyNDQuMTVsLTE5Ljc4LTQ2LjA2LTE5Ljc4LDQ2LjA2aDM5LjU2WiIvPgogICAgPHBhdGggY2xhc3M9ImNscy0zIiBkPSJNODA5LjQsMjc2LjAxbDUuMjktMTMuMjljOC4xNSw2LjA0LDE3LjQ2LDkuMDYsMjcuOTQsOS4wNiw0LjUzLDAsOC4wMy0uNzUsMTAuNS0yLjI3LDIuNDctMS41MSwzLjctMy42MiwzLjctNi4zNCwwLTIuMzEtLjg2LTQuMTUtMi41Ny01LjUxLTEuNzEtMS4zNi00LjYzLTIuNTQtOC43Ni0zLjU1bC0xMi42OC0yLjg3Yy0xMy44OS0zLjAyLTIwLjg0LTEwLjEyLTIwLjg0LTIxLjI5LDAtNC42MywxLjMxLTguNzMsMy45My0xMi4zMSwyLjYyLTMuNTcsNi4yOS02LjM3LDExLjAyLTguMzgsNC43My0yLjAxLDEwLjIyLTMuMDIsMTYuNDYtMy4wMiw1LjQ0LDAsMTAuNjcuODMsMTUuNzEsMi40OSw1LjAzLDEuNjYsOS40Niw0LjA1LDEzLjI5LDcuMTdsLTUuNTksMTIuODRjLTcuNjUtNS42NC0xNS41LTguNDYtMjMuNTYtOC40Ni00LjMzLDAtNy43LjgxLTEwLjEyLDIuNDItMi40MiwxLjYxLTMuNjIsMy44My0zLjYyLDYuNjQsMCwyLjIyLjczLDMuOTgsMi4xOSw1LjI5LDEuNDYsMS4zMSwzLjk1LDIuNDIsNy40OCwzLjMybDEyLjk5LDIuODdjNy41NSwxLjcxLDEzLjA2LDQuMzYsMTYuNTQsNy45MywzLjQ3LDMuNTcsNS4yMSw4LjIzLDUuMjEsMTMuOTcsMCw3LjA1LTIuODIsMTIuNjQtOC40NiwxNi43Ni01LjY0LDQuMTMtMTMuMzQsNi4xOS0yMy4xLDYuMTktMTMuNzksMC0yNC43Ny0zLjIyLTMyLjkyLTkuNjZaIi8+CiAgICA8cGF0aCBjbGFzcz0iY2xzLTMiIGQ9Ik04ODUuMDUsMjc2LjAxbDUuMjktMTMuMjljOC4xNSw2LjA0LDE3LjQ2LDkuMDYsMjcuOTQsOS4wNiw0LjUzLDAsOC4wMy0uNzUsMTAuNS0yLjI3LDIuNDctMS41MSwzLjctMy42MiwzLjctNi4zNCwwLTIuMzEtLjg2LTQuMTUtMi41Ny01LjUxLTEuNzEtMS4zNi00LjYzLTIuNTQtOC43Ni0zLjU1bC0xMi42OC0yLjg3Yy0xMy44OS0zLjAyLTIwLjg0LTEwLjEyLTIwLjg0LTIxLjI5LDAtNC42MywxLjMxLTguNzMsMy45My0xMi4zMSwyLjYyLTMuNTcsNi4yOS02LjM3LDExLjAyLTguMzgsNC43My0yLjAxLDEwLjIyLTMuMDIsMTYuNDYtMy4wMiw1LjQ0LDAsMTAuNjcuODMsMTUuNzEsMi40OSw1LjAzLDEuNjYsOS40Niw0LjA1LDEzLjI5LDcuMTdsLTUuNTksMTIuODRjLTcuNjUtNS42NC0xNS41LTguNDYtMjMuNTYtOC40Ni00LjMzLDAtNy43LjgxLTEwLjEyLDIuNDItMi40MiwxLjYxLTMuNjIsMy44My0zLjYyLDYuNjQsMCwyLjIyLjczLDMuOTgsMi4xOSw1LjI5LDEuNDYsMS4zMSwzLjk1LDIuNDIsNy40OCwzLjMybDEyLjk5LDIuODdjNy41NSwxLjcxLDEzLjA2LDQuMzYsMTYuNTQsNy45MywzLjQ3LDMuNTcsNS4yMSw4LjIzLDUuMjEsMTMuOTcsMCw3LjA1LTIuODIsMTIuNjQtOC40NiwxNi43Ni01LjY0LDQuMTMtMTMuMzQsNi4xOS0yMy4xLDYuMTktMTMuNzksMC0yNC43Ny0zLjIyLTMyLjkyLTkuNjZaIi8+CiAgICA8cGF0aCBjbGFzcz0iY2xzLTMiIGQ9Ik05ODUuNDcsMTczLjYzdjE4LjU3aC0yMC45OXYtMTguNTdoMjAuOTlaTTk2NS42OSwyMDguMjFoMTguNzJ2NzYuMjZoLTE4Ljcydi03Ni4yNloiLz4KICAgIDxwYXRoIGNsYXNzPSJjbHMtMyIgZD0iTTEwMDAuMTEsMjc2LjAxbDUuMjktMTMuMjljOC4xNSw2LjA0LDE3LjQ2LDkuMDYsMjcuOTQsOS4wNiw0LjUzLDAsOC4wMy0uNzUsMTAuNS0yLjI3LDIuNDctMS41MSwzLjctMy42MiwzLjctNi4zNCwwLTIuMzEtLjg2LTQuMTUtMi41Ny01LjUxLTEuNzEtMS4zNi00LjYzLTIuNTQtOC43Ni0zLjU1bC0xMi42OC0yLjg3Yy0xMy44OS0zLjAyLTIwLjg0LTEwLjEyLTIwLjg0LTIxLjI5LDAtNC42MywxLjMxLTguNzMsMy45My0xMi4zMSwyLjYyLTMuNTcsNi4yOS02LjM3LDExLjAyLTguMzgsNC43My0yLjAxLDEwLjIyLTMuMDIsMTYuNDYtMy4wMiw1LjQ0LDAsMTAuNjcuODMsMTUuNzEsMi40OSw1LjAzLDEuNjYsOS40Niw0LjA1LDEzLjI5LDcuMTdsLTUuNTksMTIuODRjLTcuNjUtNS42NC0xNS41LTguNDYtMjMuNTYtOC40Ni00LjMzLDAtNy43LjgxLTEwLjEyLDIuNDItMi40MiwxLjYxLTMuNjIsMy44My0zLjYyLDYuNjQsMCwyLjIyLjczLDMuOTgsMi4xOSw1LjI5LDEuNDYsMS4zMSwzLjk1LDIuNDIsNy40OCwzLjMybDEyLjk5LDIuODdjNy41NSwxLjcxLDEzLjA2LDQuMzYsMTYuNTQsNy45MywzLjQ3LDMuNTcsNS4yMSw4LjIzLDUuMjEsMTMuOTcsMCw3LjA1LTIuODIsMTIuNjQtOC40NiwxNi43Ni01LjY0LDQuMTMtMTMuMzQsNi4xOS0yMy4xLDYuMTktMTMuNzksMC0yNC43Ny0zLjIyLTMyLjkyLTkuNjZaIi8+CiAgICA8cGF0aCBjbGFzcz0iY2xzLTMiIGQ9Ik0xMTA0LjAxLDIyMi40djM0LjEzYzAsOC45Niw0LjE4LDEzLjQ0LDEyLjUzLDEzLjQ0LDIuMzEsMCw0LjgzLS40LDcuNTUtMS4yMXYxNC45NWMtMy4zMiwxLjIxLTcuMzUsMS44MS0xMi4wOCwxLjgxLTguNjYsMC0xNS4zLTIuNDItMTkuOTMtNy4yNS00LjYzLTQuODMtNi45NS0xMS43OC02Ljk1LTIwLjg0di0zNS4wM2gtMTQuNjV2LTE0LjE5aDE0LjY1di0xOC41N2wxOC44OC02LjM0djI0LjkyaDIwLjI0djE0LjE5aC0yMC4yNFoiLz4KICAgIDxwYXRoIGNsYXNzPSJjbHMtMyIgZD0iTTEyMTAuMTcsMjA4LjIxdjc2LjI2aC0xOC41N3YtMTIuMjNjLTIuMzIsNC4yMy01LjY0LDcuNTMtOS45Nyw5Ljg5LTQuMzMsMi4zNi05LjI2LDMuNTUtMTQuOCwzLjU1LTYuNjQsMC0xMi41My0xLjYxLTE3LjY3LTQuODMtNS4xMy0zLjIyLTkuMTEtNy44LTExLjkzLTEzLjc0LTIuODItNS45NC00LjIzLTEyLjg0LTQuMjMtMjAuNjlzMS40My0xNC44Miw0LjMtMjAuOTFjMi44Ny02LjA5LDYuODctMTAuODIsMTItMTQuMTksNS4xMy0zLjM3LDEwLjk3LTUuMDYsMTcuNTItNS4wNiw1LjU0LDAsMTAuNDcsMS4xOCwxNC44LDMuNTUsNC4zMywyLjM3LDcuNjUsNS42Niw5Ljk3LDkuODl2LTExLjQ4aDE4LjU3Wk0xMTg2LjQ2LDI2NC4zOGMzLjQyLTQuMzMsNS4xMy0xMC40Miw1LjEzLTE4LjI3cy0xLjcxLTE0LjI0LTUuMTMtMTguNTdjLTMuNDItNC4zMy04LjMxLTYuNDktMTQuNjUtNi40OXMtMTEuMSwyLjI0LTE0LjU3LDYuNzJjLTMuNDcsNC40OC01LjIxLDEwLjctNS4yMSwxOC42NXMxLjc0LDEzLjg5LDUuMjEsMTguMTJjMy40Nyw0LjIzLDguMzgsNi4zNCwxNC43Miw2LjM0czExLjA3LTIuMTYsMTQuNS02LjQ5WiIvPgogICAgPHBhdGggY2xhc3M9ImNscy0zIiBkPSJNMTMwMS42NywyMzcuNjZ2NDYuODFoLTE4Ljg4di00NS45MWMwLTYuMDQtMS4xNi0xMC40NC0zLjQ3LTEzLjIxLTIuMzItMi43Ny01Ljg5LTQuMTUtMTAuNzItNC4xNS01Ljc0LDAtMTAuMzcsMS44NC0xMy44OSw1LjUxLTMuNTIsMy42OC01LjI5LDguNTMtNS4yOSwxNC41N3Y0My4xOWgtMTguNzJ2LTU0LjY2YzAtOC4wNS0uNC0xNS4yNS0xLjIxLTIxLjU5aDE3LjY3bDEuMzYsMTIuNTNjMi42Mi00LjYzLDYuMTctOC4yLDEwLjY1LTEwLjcyLDQuNDgtMi41Miw5LjU0LTMuNzcsMTUuMTgtMy43NywxOC4yMiwwLDI3LjMzLDEwLjQ3LDI3LjMzLDMxLjQxWiIvPgogICAgPHBhdGggY2xhc3M9ImNscy0zIiBkPSJNMTM0NS43NywyMjIuNHYzNC4xM2MwLDguOTYsNC4xOCwxMy40NCwxMi41MywxMy40NCwyLjMxLDAsNC44My0uNCw3LjU1LTEuMjF2MTQuOTVjLTMuMzIsMS4yMS03LjM1LDEuODEtMTIuMDgsMS44MS04LjY2LDAtMTUuMy0yLjQyLTE5LjkzLTcuMjUtNC42My00LjgzLTYuOTUtMTEuNzgtNi45NS0yMC44NHYtMzUuMDNoLTE0LjY1di0xNC4xOWgxNC42NXYtMTguNTdsMTguODgtNi4zNHYyNC45MmgyMC4yNHYxNC4xOWgtMjAuMjRaIi8+CiAgPC9nPgo8L3N2Zz4='};
  const activeTheme=()=>root.dataset.mode==='dark'?'dark':'light';
  let currentTheme;
  function syncLogo(){const theme=activeTheme();if(theme===currentTheme)return;currentTheme=theme;logo.src=logoPaths[theme];}
  logo.addEventListener('error',()=>{const fallback=logoFallback[currentTheme];if(logo.getAttribute('src')!==fallback)logo.src=fallback;});
  heading.replaceChildren(logo);syncLogo();
  new MutationObserver(syncLogo).observe(root,{attributes:true,attributeFilter:['data-mode']});
 }
 const glyph=(el,kind)=>{const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.8');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');const path=document.createElementNS(ns,'path');path.setAttribute('d',({reset:'M12 20H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9 M14 6l4 4 M10 14l1-4L19 2l3 3-8 8-4 1Z',close:'M6 6l12 12M18 6L6 18',send:'M12 19V5M5 12l7-7 7 7'})[kind]);svg.append(path);el.replaceChildren(svg);};
 const transcript=make('div','ka-chat-log');transcript.setAttribute('role','log');transcript.setAttribute('aria-live','polite');transcript.setAttribute('aria-label','Conversation');transcript.tabIndex=0;
 const tools=make('div','ka-chat-tools');const reset=make('button','ka-chat-reset ka-icon-control');reset.type='button';const close=assistantPanel.querySelector('[data-close]');close.className='ka-icon-control';glyph(close,'close');tools.append(reset,close);heading.after(tools);glyph(send,'send');send.className='ka-send';
 const status=make('p','ka-chat-status');status.setAttribute('role','status');
 assistantForm.before(transcript);assistantForm.after(status);if(answerNode)answerNode.hidden=true;if(oldRoute)oldRoute.hidden=true;
 let history=[],busy=false,controller,sequence=0;
 const safe=(raw,image=false)=>{try{if(typeof raw!=='string')return null;const u=new URL(raw,location.origin);return ['https://kamogartistry.com','https://www.kamogartistry.com'].includes(u.origin)&&(!image||u.pathname.startsWith('/assets/img/'))?u.href:null;}catch{return null;}};
 function message(role,text,links=[],mode,person){const bubble=make('div','ka-chat-message ka-chat-'+role);const who=make('span','ka-chat-who',role==='staff'?(person?.sender_name||'Kamog Artistry team'):role==='system'?'':tr()[role==='user'?'you':'assistant']);bubble.append(who,make('p','ka-chat-text',text));if(person?.created_at&&role!=='system'){const date=new Date(person.created_at);if(Number.isFinite(date.getTime())){const time=make('time','ka-message-time',date.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}));time.dateTime=date.toISOString();bubble.append(time);}}for(const item of links.slice(0,4)){const url=safe(item.url);if(!url)continue;const a=make('a','ka-chat-link');a.href=url;const image=safe(item.image,true);if(image){const img=make('img');img.src=image;img.alt='';img.loading='lazy';img.decoding='async';img.width=72;img.height=54;img.addEventListener('error',()=>img.remove(),{once:true});a.append(img);}a.append(make('span','',String(item.title||url).slice(0,180)));bubble.append(a);}const row=make('div','ka-message-row ka-row-'+role);if(role==='assistant')row.append(brandIcon());if(role==='staff'){const avatar=brandIcon();avatar.src=/^\/assets\/img\/assistant\/(?:hamudan-staff|staff-[a-z0-9-]+)\.(?:webp|png|jpe?g)$/i.test(person?.sender_avatar||'')?person.sender_avatar:'/assets/img/assistant/staff-default.svg';row.append(avatar);bubble.prepend(make('strong','ka-staff-name',person?.sender_name||'Kamog Artistry team'));}row.append(bubble);transcript.append(row);transcript.scrollTop=transcript.scrollHeight;return row;}
 function refresh(){const s=tr();field.placeholder=s.placeholder;field.maxLength=600;send.setAttribute('aria-label',s.send);send.title=s.send;reset.setAttribute('aria-label',s.reset);reset.title=s.reset;glyph(reset,'reset');close.setAttribute('aria-label',({fr:'Fermer',sw:'Funga'})[language]||'Close');close.title=close.getAttribute('aria-label');field.setAttribute('aria-label',s.placeholder);}
 const support=make('div','ka-support-controls');const human=make('button','ka-human','Talk to our team');human.type='button';const notice=make('div','ka-record-notice');const noticeText=make('span');notice.append(noticeText);const privacy=make('a','','Chat privacy');privacy.href='/admin/support-desk/privacy';privacy.target='_blank';privacy.rel='noopener';const controlRow=make('div','ka-support-row');controlRow.append(human,privacy);support.append(controlRow,notice);support.hidden=true;assistantForm.before(support);
 const labels={en:['Talk to our team','Chat privacy','Send & record','Chat without recording','Your messages and replies will be recorded for our team to assist you. AI may process messages. Avoid private or payment information.','Chat is not recorded by our support desk. AI may process messages.','To connect you with our team, we need to record new messages and staff replies. Continue?','Waiting for our team','Explore our work while you wait','No response time can be confirmed yet.','A staff dashboard was recently active. A reply time is not guaranteed.','No staff dashboard is currently active. You can leave a message or contact us.','Contact us'],fr:['Parler à notre équipe','Confidentialité','Envoyer et enregistrer','Discuter sans enregistrement','Vos messages et réponses seront enregistrés pour vous aider. L’IA peut traiter les messages. Évitez les données privées ou bancaires.','Le support n’enregistre pas cette discussion. L’IA peut traiter les messages.','Pour parler à notre équipe, autorisez l’enregistrement des nouveaux messages et réponses. Continuer ?','En attente de notre équipe','Découvrez nos réalisations','Le délai de réponse reste à confirmer.','Un tableau de bord du personnel était récemment actif. Aucun délai garanti.','Aucun tableau de bord du personnel actif. Laissez un message ou contactez-nous.','Contactez-nous'],sw:['Zungumza na timu yetu','Faragha','Tuma na hifadhi','Zungumza bila kuhifadhi','Ujumbe na majibu yatahifadhiwa ili timu yetu ikusaidie. AI inaweza kuchakata ujumbe. Usitume taarifa za siri au malipo.','Mazungumzo hayahifadhiwi na dawati letu. AI inaweza kuchakata ujumbe.','Ili kuzungumza na timu yetu, ruhusu kuhifadhi ujumbe mpya na majibu. Endelea?','Tunasubiri timu yetu','Tazama miradi yetu unaposubiri','Muda wa kujibu bado haujathibitishwa.','Dashibodi ya wafanyakazi ilikuwa hai hivi karibuni. Muda wa kujibu haujahakikishwa.','Hakuna dashibodi ya wafanyakazi iliyo hai sasa. Acha ujumbe au wasiliana nasi.','Wasiliana nasi']};
 const L=()=>labels[language]||labels.en;
 let session=null,polling=false,signature='',pendingMessage=null,recordingEnabled=false,choice='pending',waitingSince=0,waitingClock=null,waitingCard=null;
 const storageKey='ka-support-session-v1';try{session=JSON.parse(sessionStorage.getItem(storageKey)||'null');if(!session?.id||!session?.token)session=null;}catch{}if(session)choice='recorded';
 // The privacy page offers an explicit unrecorded alternative without cluttering chat.
 const privacyUrl=new URL(location.href);if(privacyUrl.searchParams.get('ka-chat')==='private'){session=null;choice='private';try{sessionStorage.removeItem(storageKey);}catch{}privacyUrl.searchParams.delete('ka-chat');window.history.replaceState(window.history.state,'',privacyUrl.href);}
 function syncChoice(){const l=L();privacy.textContent=l[1];notice.hidden=!!session||!recordingEnabled;noticeText.textContent=choice==='pending'?l[4]:l[5];const first=recordingEnabled&&!session&&choice==='pending';send.classList.toggle('ka-send-record',first);if(first){send.textContent=l[2];send.title=l[2];send.setAttribute('aria-label',l[2]);}else{glyph(send,'send');send.title=tr().send;send.setAttribute('aria-label',tr().send);}}
 const waitingProjects=[['Wenzo Fresh · branded apparel','/portfolio/idp-wenzo-fresh-institutional-supply-field-branding-uganda/branded-apparel-workwear/','/assets/img/portfolio/idp-wenzo-fresh-institutional-supply/01-Branded-Apparel-and-Workwear/04_thumbnail_idp_wenzo_fresh_branded_apparel_workwear_kamog_artistry_u_ltd.webp'],['Goodwill Ceramics · rooftop signage','/portfolio/goodwill-ceramics-hardware-signage/nakasero-rooftop-billboard/','/assets/img/portfolio/goodwill-ceramics-hardware-signage/nakasero-rooftop-billboard/thumb_goodwill-nakasero-rooftop-billboard-installation_kamog_artistry_u_ltd.webp'],['Chester Zoo · vehicle branding','/portfolio/chester-zoo-uganda-vehicle-branding-stationery-supplies/land-cruiser-vehicle-branding/','/assets/img/portfolio/chester-zoo-uganda-vehicle-branding-stationery-supplies/vehicle/04-thumb-vehicle-chester-zoo-kamog-artistry-u-ltd.webp'],["Tooke Run · event branding","/portfolio/tooke-run-2026-event-branding-bushenyi","/assets/img/portfolio/tooke-run-2026-event-branding-bushenyi/thumb.webp"],["Liberation Community Finance · signage & displays","/portfolio/liberation-community-finance-snapper-frames-teardrops-supply","/assets/img/portfolio/liberation-community-finance-snapper-frames-teardrops-supply/thumb.webp"],["Blue Crane · company profile","/portfolio/blue-crane-renewable-energy-company-profile-design","/assets/img/portfolio/blue-crane-renewable-energy-company-profile-design/thumb.webp"],["Masakaki Engineering · corporate branding","/portfolio/masakaki-engineering-company-branding-jinja","/assets/img/portfolio/masakaki-engineering-company-branding-jinja/thumb.webp"],["RBM Partnership · event branding","/portfolio/rbm-partnership-end-malaria-ministry-health-uganda-event-branding-kampala","/assets/img/portfolio/rbm-partnership-end-malaria-ministry-health-uganda-event-branding-kampala/thumb.webp"],["Equinox · menu design","/portfolio/equinox-restaurant-menu-design-kisasi-kulambiro/","/assets/img/portfolio/equinox-restaurant-menu-design-kisasi-kulambiro/thumb.webp"],["All Parents Primary School · vehicle branding","/portfolio/all-parents-primary-school-vehicle-branding-mubende","/assets/img/portfolio/all-parents-primary-school-vehicle-branding-mubende/thumb.webp"]];
 function tickWait(){
  if(!waitingClock||!waitingSince||!waitingCard?.isConnected)return;
  const elapsed=Math.max(0,Math.floor((Date.now()-waitingSince)/1000));
  const remaining=Math.max(0,59-elapsed);
  waitingClock.textContent='00:'+String(remaining).padStart(2,'0');
  const slides=waitingCard.querySelector('.ka-wait-projects');
  const quick=waitingCard.querySelector('.ka-wait-quick');
  if(!remaining){if(quick.hidden){quick.hidden=false;quick.setAttribute('role','status');}return;}
  if(!assistantPanel.open||document.hidden||window.matchMedia('(prefers-reduced-motion: reduce)').matches||slides.matches(':hover, :focus-within'))return;
  const slot=Math.floor(elapsed/3);if(slides.dataset.slot===String(slot))return;
  slides.dataset.slot=String(slot);const card=slides.children[slot%waitingProjects.length];
  if(card)slides.scrollTo({left:card.offsetLeft-slides.firstElementChild.offsetLeft,behavior:slot%waitingProjects.length===0?'instant':'smooth'});
 }

 function showWaiting(x){if(x.status!=='waiting'){waitingCard?.remove();waitingCard=null;waitingSince=0;waitingClock=null;return;}const last=[...x.messages].reverse().find(m=>m.sender_type==='system'&&/^Human assistance requested\./.test(m.content));waitingSince=Date.parse(last?.created_at)||waitingSince||Date.now();if(!waitingCard||!waitingCard.isConnected){const l=L();waitingCard=make('section','ka-wait-card');const top=make('div','ka-wait-head');waitingClock=make('span','ka-wait-clock','00:59');waitingClock.setAttribute('aria-label','Time until alternative contact option');top.append(make('strong','',l[7]),waitingClock);waitingCard.append(top,make('p','ka-wait-availability',l[9]),make('p','ka-wait-caption',l[8]));const slides=make('div','ka-wait-projects');for(const [title,url,img] of waitingProjects){const a=make('a','ka-wait-project');a.href=url;a.target='_blank';a.rel='noopener';const picture=make('img');picture.src=img;picture.alt='';picture.width=180;picture.height=100;picture.loading='lazy';picture.decoding='async';picture.addEventListener('error',()=>picture.remove(),{once:true});a.append(picture,make('span','',title));slides.append(a);}waitingCard.append(slides);const quick=make('div','ka-wait-quick');quick.hidden=true;const words=({fr:['Besoin d’une réponse rapide ?','Contactez-nous sur WhatsApp. Votre demande reste ouverte.','WhatsApp'],sw:['Unahitaji jibu la haraka?','Wasiliana nasi kupitia WhatsApp. Ombi lako bado liko wazi.','WhatsApp']})[language]||['Need a quicker response?','Get in touch on WhatsApp. Your support request remains open.','WhatsApp'];quick.append(make('strong','',words[0]),make('p','',words[1]));const wa=make('a','ka-wait-whatsapp',words[2]);wa.href='https://wa.me/256775251445';wa.target='_blank';wa.rel='noopener';const waIcon=make('img');waIcon.src='/assets/img/icons/whatsapp.svg';waIcon.alt='';waIcon.width=18;waIcon.height=18;wa.prepend(waIcon);quick.append(wa);waitingCard.append(quick);const contact=make('a','ka-wait-contact',l[12]);contact.href='/contact';contact.target='_blank';contact.rel='noopener';waitingCard.append(contact);transcript.append(waitingCard);transcript.scrollTop=transcript.scrollHeight;}const availability=waitingCard.querySelector('.ka-wait-availability');availability.textContent=x.staff_active===true?L()[10]:x.staff_active===false?L()[11]:L()[9];tickWait();}
 setInterval(()=>{if(assistantPanel.open&&!document.hidden)tickWait();},1000);
 const call=async(action,extra={},signal)=>{const r=await fetch('/api/support-desk',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...session,...extra}),signal:signal||AbortSignal.timeout(35000)});const data=await r.json();if(!r.ok)throw Error(data.error||'Support unavailable');return data;};
 const update=x=>{if(!x||!Array.isArray(x.messages))return;const sig=JSON.stringify([x.mode,x.status,x.pending,x.messages.map(m=>m.id)]);if(sig!==signature){signature=sig;transcript.replaceChildren();if(!x.messages.length)message('assistant',tr().welcome);for(const m of x.messages){if(m.sender_type==='system'&&/^Human assistance requested\./.test(m.content)){if(x.status!=='waiting')message('system',({fr:'Demande d’assistance envoyée.',sw:'Ombi la msaada limetumwa.'})[language]||'Support request sent.');continue;}message(m.sender_type==='visitor'?'user':m.sender_type,m.content,Array.isArray(m.links)?m.links:[],null,m);} }showWaiting(x);human.disabled=x.mode==='human'||x.status==='resolved';human.textContent=x.status==='resolved'?'Conversation closed':x.mode==='human'?'Team assistance':L()[0];field.disabled=x.status==='resolved';if(!recordingEnabled){human.disabled=true;field.disabled=true;}send.disabled=busy||field.disabled;status.textContent=x.pending?tr().wait:'';};
 async function ensure(){if(!recordingEnabled)throw Error('Recording is unavailable.');if(session)return;if(choice!=='recorded')throw Error('Recording permission required');const candidate={id:crypto.randomUUID(),token:Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('')};await call('start',{...candidate,consent:true,page:location.pathname,referrer:document.referrer,language});session=candidate;try{sessionStorage.setItem(storageKey,JSON.stringify(session));}catch{}syncChoice();}
 async function poll(){if(!session||polling||busy||!assistantPanel.open||document.hidden)return;polling=true;const seq=sequence,id=session.id;try{const x=await call('get',{},AbortSignal.timeout(8000));if(seq===sequence&&session?.id===id)update(x);}catch{if(seq===sequence)status.textContent='Connection interrupted. Retrying…';}finally{polling=false;}}
 function clear(){sequence++;controller?.abort();busy=false;session=null;pendingMessage=null;signature='';try{sessionStorage.removeItem(storageKey);}catch{}choice='pending';waitingSince=0;waitingCard=null;waitingClock=null;support.hidden=!recordingEnabled;human.disabled=false;human.textContent=(labels[language]||labels.en)[0];send.disabled=false;field.disabled=false;history=[];transcript.replaceChildren();status.textContent='';refresh();syncChoice();message('assistant',tr().welcome);}
 reset.addEventListener('click',()=>{if(busy)return;clear();field.focus();});
 async function capabilities(){try{const cfg=await call('capabilities',{},AbortSignal.timeout(5000));recordingEnabled=cfg.recording===true;}catch{recordingEnabled=false;}support.hidden=!recordingEnabled&&!session;human.hidden=!recordingEnabled;syncChoice();if(session&&!recordingEnabled){field.disabled=true;send.disabled=true;status.textContent='Recording is currently unavailable. You may start a new chat or see Chat privacy.';}if(!session){field.disabled=false;send.disabled=busy;}}
 document.querySelector('#assistant-open')?.addEventListener('click',async()=>{refresh();const l=labels[language]||labels.en;if(!session)human.textContent=l[0];syncChoice();if(!transcript.childElementCount)message('assistant',tr().welcome);await capabilities();poll();});
 setInterval(poll,5000);refresh();if(session)capabilities();
 human.addEventListener('click',async()=>{if(busy)return;if(!session){if(!recordingEnabled)return;if(!confirm(L()[6]))return;choice='recorded';}busy=true;send.disabled=true;reset.disabled=true;const seq=sequence;status.textContent=({fr:'Connexion à notre équipe…',sw:'Inaunganisha na timu yetu…'})[language]||'Connecting you to our team…';try{await ensure();const x=await call('human');if(seq===sequence)update(x);}catch(e){if(seq===sequence)status.textContent=e.message;}finally{if(seq===sequence){busy=false;if(!session&&choice==='recorded')choice='pending';syncChoice();reset.disabled=false;send.disabled=field.disabled;}}});
 assistantForm.addEventListener('submit',async event=>{event.preventDefault();const question=field.value.trim();if(!question||busy||field.disabled)return;const firstRecorded=recordingEnabled&&!session&&choice==='pending';if(firstRecorded)choice='recorded';else if(!session&&choice==='pending')choice='private';const current=++sequence;const optimistic=message('user',question);field.value='';busy=true;send.disabled=true;reset.disabled=true;status.textContent=tr().wait;controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),45000);try{if(session||(recordingEnabled&&choice==='recorded')){await ensure();if(!pendingMessage||pendingMessage.text!==question)pendingMessage={text:question,client_id:crypto.randomUUID()};const data=await call('send',{...pendingMessage,language},controller.signal);if(current!==sequence)return;pendingMessage=null;optimistic.remove();field.value='';update(data);}else{const response=await fetch('/api/kamog-assistant',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question,language,history:history.slice(-16)}),signal:controller.signal});if(!response.ok)throw Error('Assistant unavailable');const data=await response.json();if(current!==sequence)return;message('assistant',data.answer,Array.isArray(data.links)?data.links:[],data.mode);history.push({role:'user',content:question},{role:'assistant',content:data.answer.slice(0,800)});history=history.slice(-16);field.value='';status.textContent='';}}catch{if(current===sequence){optimistic.remove();field.value=question;status.textContent='Could not confirm delivery. Try again.';}}finally{clearTimeout(timeout);if(current===sequence){busy=false;if(!session&&choice==='recorded')choice='pending';syncChoice();reset.disabled=false;send.disabled=field.disabled;if(assistantPanel.open)field.focus({preventScroll:true});}}});
 // Coarse conversion events only for recorded sessions.
 function metric(event){if(!session||!recordingEnabled)return;fetch('/api/support-desk',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'event',...session,event,consent:true,page:location.pathname}),keepalive:true}).catch(()=>{});}
 document.addEventListener('click',e=>{if(!session||e.defaultPrevented)return;if(e.target.closest?.('[data-home-add-to-cart]')){metric('marketplace_add_attempt');return;}const a=e.target.closest?.('a[href]');if(!a)return;const href=a.getAttribute('href')||'';let event=/^(tel:)/i.test(href)?'telephone_click':/wa\.me|api\.whatsapp\.com/i.test(href)?'whatsapp_click':/request-quotation|quotation-request/i.test(href)?'quote_link':/\/marketplace(?:\/|$)/i.test(href)?'marketplace_click':'';if(event)metric(event);});
 document.addEventListener('submit',e=>{if(!e.defaultPrevented&&e.target?.matches?.('.contact-form')&&/request-quotation|quotation-request/.test(location.pathname))metric('quote_form_attempt');});
}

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

/* KA FESTIVE GLOBAL LOADER — seasonal, additive and deferred; does not touch existing UI. */
;(() => {
  'use strict';
  if (window.__kaFestiveLoaderQueued || window.__kaFestiveControllerStarted) return;
  const override = new URLSearchParams(location.search).get('ka-festive');
  if (override === 'off') return;
  if (/^\/(?:admin|api|payments|checkout|track-order)(?:\/|$)/.test(location.pathname) ||
      /^\/marketplace\/(?:checkout|cart|orders|payment)(?:\/|$)/.test(location.pathname)) return;
  if (override !== 'on' && override !== 'all') {
    try {
      const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Africa/Kampala', month: 'numeric', day: 'numeric'
      }).formatToParts(new Date());
      const month = Number(parts.find(p => p.type === 'month')?.value);
      const day = Number(parts.find(p => p.type === 'day')?.value);
      if (!(month === 12 || (month === 1 && day <= 5))) return;
    } catch (_) { return; }
  }
  window.__kaFestiveLoaderQueued = true;
  function mountController() {
    if (document.querySelector('script[data-ka-festive-controller]')) return;
    if (!document.querySelector('#global-header a.brand, header.header nav img.logo')) return;
    const script = document.createElement('script');
    script.src = '/assets/js/ka-festive.js';
    script.async = true;
    script.dataset.kaFestiveController = '';
    document.head.appendChild(script);
  }
  function schedule() {
    if ('requestIdleCallback' in window) requestIdleCallback(mountController, { timeout: 1800 });
    else setTimeout(mountController, 400);
  }
  if (document.readyState === 'complete') schedule();
  else window.addEventListener('load', schedule, { once: true });
})();
