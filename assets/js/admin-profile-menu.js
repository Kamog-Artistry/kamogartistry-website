/* Shared presentation only; original workspace auth/sign-out stays authoritative. */
(()=>{'use strict';
 const menu=document.querySelector('.ka-profile-menu');if(!menu)return;
 const wrapper=menu.parentElement,summary=menu.querySelector('summary'),name=menu.querySelector('#mp-staff-name,#staff-name'),role=menu.querySelector('#mp-staff-role,#staff-role'),avatar=menu.querySelector('img');
 const update=()=>{const n=name?.textContent.trim()||'Staff account',r=role?.textContent.trim()||'';menu.querySelector('[data-profile-name]').textContent=n;menu.querySelector('[data-profile-role]').textContent=r;menu.querySelector('.ka-profile-initials').textContent=n==='Staff account'?'KA':n.split(/\s+/).slice(0,2).map(v=>Array.from(v)[0]||'').join('').toUpperCase();if(wrapper.hidden)menu.open=false;};
 const observer=new MutationObserver(update);if(name)observer.observe(name,{childList:true,characterData:true,subtree:true});if(role)observer.observe(role,{childList:true,characterData:true,subtree:true});observer.observe(wrapper,{attributes:true,attributeFilter:['hidden']});
 avatar?.addEventListener('error',()=>avatar.dataset.profileError='true');avatar?.addEventListener('load',()=>delete avatar.dataset.profileError);if(avatar?.complete&&avatar.getAttribute('src')&&!avatar.naturalWidth)avatar.dataset.profileError='true';
 document.addEventListener('pointerdown',e=>{if(menu.open&&!menu.contains(e.target))menu.open=false;});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;summary.focus();}});menu.querySelector('#logout')?.addEventListener('click',()=>{menu.open=false;});update();
})();
