export const BASE='https://kamogartistry.com';
const text=(description,maxLength=200)=>({type:'string',description,minLength:1,maxLength});
const schema=(properties={},required=[])=>({type:'object',properties,required,additionalProperties:false});
const query=schema({query:text('Search words or requirements'),limit:{type:'integer',minimum:1,maximum:25}},['query']);
const lookup=schema({url:text('Exact canonical page URL or site-relative path',500)},['url']);
export const tools=[
 ['search_services','Find published branding, design, print and signage services.',query],
 ['get_service_details','Read a published service record and its source URL.',lookup],
 ['search_projects','Find documented portfolio work by subject or client.',query],
 ['get_project_details','Read a published case study record and related media.',lookup],
 ['find_project_videos','Find published production videos and watch pages.',query],
 ['find_materials','Find published service references for materials and finishing.',query],
 ['get_company_details','Read public company information and service area.',schema()],
 ['get_compliance_details','Find public compliance and corporate profile pages.',schema()],
 ['prepare_rfq','Prepare an enquiry draft for human review; never sends or submits it.',schema({service:text('Requested service'),quantity:text('Quantity and unit',100),specifications:text('Sizes, materials, finishes and artwork requirements',1500),location:text('Delivery or installation location'),deadline:text('Requested deadline')},['service'])],
 ['get_contact_channels','Find official public enquiry and contact channels.',schema()]
].map(([name,description,inputSchema])=>({name,description,inputSchema,annotations:{readOnlyHint:true}}));
export function validate(tool,input){if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Expected an object');const s=tool.inputSchema;for(const k of s.required)if(!Object.hasOwn(input,k))throw Error('Missing '+k);for(const [k,v] of Object.entries(input)){const p=s.properties[k];if(!p)throw Error('Unknown field '+k);if(p.type==='string'&&(typeof v!=='string'||!v.trim()||v.length>p.maxLength))throw Error('Invalid '+k);if(p.type==='integer'&&(!Number.isInteger(v)||v<p.minimum||v>p.maximum))throw Error('Invalid '+k);}}
const words=s=>String(s||'').toLowerCase().match(/[a-z0-9]+/g)||[];
const stop=new Set(['in','the','a','for','and','of','to','me','find','uganda','kampala','with']);
function search(rows,q,limit=10){const terms=[...new Set(words(q).filter(x=>!stop.has(x)))];if(!terms.length)return rows.slice(0,limit);return rows.map(r=>{const n=words(r.name+' '+r.url).join(' '),d=words(r.description+' '+r.category).join(' ');return {r,score:terms.reduce((s,t)=>s+(n.includes(t)?3:0)+(d.includes(t)?1:0),0)}}).filter(x=>x.score).sort((a,b)=>b.score-a.score).slice(0,limit).map(x=>x.r);}
function canonical(url){const u=new URL(url,BASE);if(u.origin!==BASE)throw Error('Use a Kamog Artistry URL');return u.origin+(u.pathname.replace(/\/$/,'')||'/');}
export function execute(name,input,data){const tool=tools.find(t=>t.name===name);if(!tool)throw Error('Unknown tool');validate(tool,input);const {query:q,limit=10}=input;switch(name){case 'search_services':return search(data.services,q,limit);case 'search_projects':return search(data.projects,q,limit);case 'find_project_videos':return search(data.videos,q,limit);case 'find_materials':return search(data.materials,q,limit);case 'get_service_details':case 'get_project_details':{const r=(name==='get_service_details'?data.services:data.projects).find(x=>canonical(x.url)===canonical(input.url));if(!r)return {found:false,message:'No record for this URL in the published catalogue.'};return name==='get_project_details'?{...r,videos:data.videos.filter(v=>v.url.startsWith(r.url.replace(/\/$/,'')+'/'))}:r;}case 'get_company_details':return data.company;case 'get_compliance_details':return {pages:data.compliance,message:'Refer to the published pages for current documents and validity.'};case 'get_contact_channels':{const {email,telephone,whatsapp,contactUrl,rfqUrl}=data.company;return {email,telephone,whatsapp,contactUrl,rfqUrl};}case 'prepare_rfq':return {status:'draft_only',draft:Object.entries(input).map(([k,v])=>`${k}: ${v.trim()}`).join('\n'),reviewUrl:data.company.rfqUrl,missing:['quantity','specifications','location','deadline'].filter(k=>!input[k]),message:'Review and submit manually via the official enquiry page. No price, availability or order is confirmed.'};}}
