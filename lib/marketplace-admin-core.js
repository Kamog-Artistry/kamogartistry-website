import {createHash} from 'node:crypto';
export const UUID=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
export const SKU=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const digest=x=>createHash('sha256').update(x).digest('hex');
export const error=(status,message)=>Object.assign(new Error(message),{status});
export function text(x,n=1000){if(typeof x!=='string'||x.length>n)throw error(400,'Invalid text field');return x.trim();}
export function amount(x,min=0,max=1000000000000){if(!Number.isSafeInteger(x)||x<min||x>max)throw error(400,'Invalid whole-number amount');return x;}
export function one(x,values){if(!values.includes(x))throw error(400,'Invalid selection');return x;}
export function id(x,re=UUID){if(typeof x!=='string'||!re.test(x))throw error(400,'Invalid identifier');return x;}
export function date(x){if(typeof x!=='string'||!Number.isFinite(Date.parse(x))||!/T.*(?:Z|[+-]\d\d:\d\d)$/.test(x))throw error(400,'Enter a date and timezone');return new Date(x).toISOString();}
export function bool(x){if(typeof x!=='boolean')throw error(400,'Invalid checkbox');return x;}
export const promotionPrice=(p,base)=>p.discount_type==='percentage'?Math.round(base*(1-Number(p.discount_value)/100)):p.discount_type==='fixed-amount'?base-Number(p.discount_value):Number(p.discount_value);
export function promotionCheck(p,base,cost,margin){const price=promotionPrice(p,base);if(!Number.isSafeInteger(price)||price<=0||price>=base)throw error(400,'Discount must reduce the price without making it zero');if(!Number.isSafeInteger(cost)||cost<=0||!Number.isFinite(margin)||margin<0||margin>=100||100*(price-cost)/price<margin)throw error(400,'Approved cost and minimum margin are required');return price;}
export const transitions={ 'not-started':['scheduled','on-hold'],'scheduled':['in-production','on-hold'],'in-production':['quality-inspection','on-hold'],'quality-inspection':['in-production','ready','on-hold'],'ready':['dispatched','collected','on-hold'],'dispatched':['delivered','on-hold'],'on-hold':['scheduled','in-production','quality-inspection','ready','dispatched'],delivered:[],collected:[]};
export function productionChange(old,next){if(!transitions[old]?.includes(next))throw error(409,'Invalid production transition');return next;}
