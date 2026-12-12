import {randomBytes} from 'node:crypto';
const scopes=new Set(['enquiry','support']);
export const IDLE_SECONDS=600;
const fail=(status,message)=>Object.assign(Error(message),{status});
const cookieName=scope=>{if(!scopes.has(scope))throw Error('Invalid workspace');return '__Host-kamog_'+scope;};
const sessionId=(req,scope)=>String(req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(cookieName(scope)+'='))?.slice(cookieName(scope).length+1)||'';
const valid=s=>/^[a-f0-9]{64}$/.test(s);
const key=(scope,id)=>'kamog:staff:'+scope+':'+id;
async function redis(args){const {UPSTASH_REDIS_REST_URL:url,UPSTASH_REDIS_REST_TOKEN:token}=process.env;if(!url||!token)throw fail(503,'Session service unavailable');const r=await fetch(url,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(args),signal:AbortSignal.timeout(5000)});const j=await r.json();if(!r.ok||j.error)throw fail(503,'Session service unavailable');return j.result;}
function cookie(res,scope,id,age){res.setHeader('Set-Cookie',`${cookieName(scope)}=${id}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=${age}`);}
export async function createWorkspaceSession(req,res,scope,token){if(typeof token!=='string'||!token)throw fail(401,'Sign in required');const old=sessionId(req,scope),id=randomBytes(32).toString('hex');if(await redis(['SET',key(scope,id),token,'EX',IDLE_SECONDS])!=='OK')throw fail(503,'Session service unavailable');if(valid(old))await redis(['DEL',key(scope,old)]);cookie(res,scope,id,28800);return IDLE_SECONDS;}
export async function workspaceSession(req,scope,{touch=false}={}){const id=sessionId(req,scope);if(!valid(id))throw fail(401,'Sign in required');const k=key(scope,id);const result=await redis(['EVAL',"local token=redis.call('GET',KEYS[1]); if not token then return {} end; if ARGV[1]=='1' then redis.call('EXPIRE',KEYS[1],ARGV[2]) end; return {token,redis.call('TTL',KEYS[1])}",1,k,touch?'1':'0',IDLE_SECONDS]);if(!Array.isArray(result)||typeof result[0]!=='string'||Number(result[1])<=0)throw fail(401,'Session expired. Sign in again.');return {token:result[0],remaining:Number(result[1])};}
export async function clearWorkspaceSession(req,res,scope){const id=sessionId(req,scope);let token=null;if(valid(id))token=await redis(['EVAL',"local token=redis.call('GET',KEYS[1]); redis.call('DEL',KEYS[1]); return token",1,key(scope,id)]);cookie(res,scope,'',0);return typeof token==='string'?token:null;}
