// Delivery estimates never constitute a confirmed delivery commitment.
export function validateDeliveryPolicy(p){
 if(!p||typeof p.sameDayEnabled!=='boolean'||p.allProductsEligible!==true||p.timeZone!=='Africa/Kampala'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(p.cutoff)||!Array.isArray(p.workingDays)||!p.workingDays.length||p.workingDays.some(d=>!Number.isInteger(d)||d<0||d>6)||new Set(p.workingDays).size!==p.workingDays.length||typeof p.collectionFree!=='boolean'||!p.collectionAddress||p.deliveryFeeMode!=='confirm-with-order'||p.requireStaffConfirmation!==true||!Array.isArray(p.eligibleAreas))throw Error('Invalid marketplace delivery settings');
 return p;
}
export function cutoffLabel(p){validateDeliveryPolicy(p);const [h,m]=p.cutoff.split(':').map(Number);return `${h%12||12}${m?':'+String(m).padStart(2,'0'):''} ${h<12?'AM':'PM'}`;}
export function localDeliveryClock(p,at=new Date()){
 validateDeliveryPolicy(p);const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:p.timeZone,year:'numeric',month:'2-digit',day:'2-digit',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(at).map(x=>[x.type,x.value]));
 return {date:`${parts.year}-${parts.month}-${parts.day}`,weekday:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(parts.weekday),minutes:Number(parts.hour)*60+Number(parts.minute)};
}
export function sameDayWindow(p,at=new Date()){
 const c=localDeliveryClock(p,at),[h,m]=p.cutoff.split(':').map(Number);return p.sameDayEnabled&&p.workingDays.includes(c.weekday)&&c.minutes<h*60+m;
}
export function deliveryHeadline(p){return p.sameDayEnabled?'Collection and delivery · Same-day requests where feasible':'Collection and delivery by arrangement';}
export function deliveryPromise(p){return p.sameDayEnabled?`Same-day delivery for eligible orders confirmed and artwork approved before ${cutoffLabel(p)} (EAT), ${deliveryDays(p)}. Bulk orders are subject to agreed turnaround times.`:'We confirm your collection or delivery date and charges before accepting your order.';}
export function deliveryDays(p){return p.workingDays.join(',')==='1,2,3,4,5,6'?'Monday–Saturday':p.workingDays.map(x=>['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][x]).join(', ');}
export function validateDeliveryPreference(b,p,now=new Date()){
 validateDeliveryPolicy(p);const preference=b.deliveryPreference??(b.delivery==='pickup'?'collection':'earliest');const date=b.preferredDate??'';
 if(!['collection','earliest','same-day','scheduled'].includes(preference)||typeof date!=='string')throw Error('Select a valid delivery preference.');
 if((b.delivery==='pickup')!==(preference==='collection'))throw Error('Select collection or a delivery preference.');
 if(preference==='same-day'&&!p.sameDayEnabled)throw Error('Same-day delivery is currently unavailable. Select another preference.');
 if(preference==='scheduled'){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date))throw Error('Choose a preferred delivery date.');const d=new Date(date+'T00:00:00Z');if(!Number.isFinite(+d)||d.toISOString().slice(0,10)!==date||date<localDeliveryClock(p,now).date)throw Error('Choose a valid delivery date that is not in the past.');
 }else if(date)throw Error('Choose scheduled delivery to specify a date.');
 const label={collection:'Designated collection point',earliest:'Earliest available delivery', 'same-day':'Same-day delivery requested',scheduled:'Scheduled delivery requested'}[preference];
 return {preference,date,label,windowOpen:sameDayWindow(p,now)};
}
