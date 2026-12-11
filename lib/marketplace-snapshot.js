import {createHash} from 'node:crypto';
export function canonicalJSON(x){if(Array.isArray(x))return '['+x.map(canonicalJSON).join(',')+']';if(x!==null&&typeof x==='object')return '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonicalJSON(x[k])).join(',')+'}';return JSON.stringify(x);}
export const snapshotHash=x=>createHash('sha256').update(canonicalJSON(x)).digest('hex');
