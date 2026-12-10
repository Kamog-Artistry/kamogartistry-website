import {createHmac,timingSafeEqual} from 'node:crypto';
const allowed=new Set(['email.sent','email.delivered','email.delivery_delayed','email.bounced','email.complained','email.failed','email.suppressed']);
export function validSignature(raw,headers,secret,now=Date.now()){
 const id=headers['svix-id'],ts=headers['svix-timestamp'],sig=headers['svix-signature'];
 if(typeof id!=='string'||id.length>200||typeof ts!=='string'||!/^\d+$/.test(ts)||Math.abs(now/1000-Number(ts))>300||typeof sig!=='string'||!secret?.startsWith('whsec_'))return false;
 const key=Buffer.from(secret.slice(6),'base64');if(key.length<16)return false;
 const expected=createHmac('sha256',key).update(id+'.'+ts+'.').update(raw).digest();
 return sig.split(' ').some(v=>{const [version,value]=v.split(',');if(version!=='v1'||!value)return false;const b=Buffer.from(value,'base64');return b.length===expected.length&&timingSafeEqual(b,expected);});
}
export default async function handler(req,res){res.setHeader('Cache-Control','no-store');res.setHeader('X-Robots-Tag','noindex, nofollow');if(req.method!=='POST')return res.status(405).json({error:'Use POST'});try{
 let chunks=[],size=0;for await(const chunk of req){const b=Buffer.from(chunk);size+=b.length;if(size>262144)return res.status(413).json({error:'Too large'});chunks.push(b);}const raw=Buffer.concat(chunks);
 if(!validSignature(raw,req.headers,process.env.RESEND_WEBHOOK_SECRET))return res.status(401).json({error:'Invalid signature'});
 const e=JSON.parse(raw.toString('utf8'));if(!allowed.has(e.type))return res.status(200).json({ok:true});const id=e.data?.email_id;if(typeof id!=='string'||!/^[-a-zA-Z0-9]{1,120}$/.test(id)||!Number.isFinite(Date.parse(e.created_at)))return res.status(400).json({error:'Invalid event'});
 const url=new URL(process.env.SUPABASE_URL),key=process.env.SUPABASE_SECRET_KEY;if(url.protocol!=='https:'||!key)throw Error('configuration');const r=await fetch(url.origin+'/rest/v1/rpc/kamog_enquiry_record_delivery',{method:'POST',headers:{apikey:key,...(key.startsWith('eyJ')?{Authorization:'Bearer '+key}:{}),'Content-Type':'application/json'},body:JSON.stringify({p_event:req.headers['svix-id'],p_message:id,p_type:e.type,p_occurred:new Date(e.created_at).toISOString()}),signal:AbortSignal.timeout(8000)});if(!r.ok)throw Error('database');return res.status(200).json({ok:true});
 }catch{console.warn('Enquiry delivery webhook not recorded');return res.status(503).json({error:'Retry later'});}}
