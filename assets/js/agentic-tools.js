// Feature detection prevents any network or runtime overhead on unsupported browsers.
const context=document.modelContext;
if(context && typeof context.registerTool==='function'){
 const registration=(async()=>{
  const {tools,execute}=await import('./agentic-core.js');
  let dataPromise;
  function data(){return dataPromise??=(fetch('/assets/data/knowledge.json',{credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error('Catalogue unavailable');return r.json()}).catch(e=>{dataPromise=undefined;throw e}));}
  const path=location.pathname;
  const common=['get_company_details','get_contact_channels','search_services','prepare_rfq'];
  const names=new Set([...common,...(path.startsWith('/services')?['get_service_details','find_materials','search_projects']:path.startsWith('/portfolio')?['search_projects','get_project_details','find_project_videos']:path.startsWith('/compliance')||path.startsWith('/corporate-profile')?['get_compliance_details','search_projects']:['search_projects','get_project_details','find_project_videos','get_service_details','find_materials','get_compliance_details'])]);
  await Promise.allSettled(tools.filter(t=>names.has(t.name)).map(async t=>context.registerTool({...t,execute:async args=>JSON.stringify(execute(t.name,args,await data()))})));
 })();
 context.waitForToolsUntil?.(registration); registration.catch(e=>console.warn('Agent tools unavailable',e));
}
