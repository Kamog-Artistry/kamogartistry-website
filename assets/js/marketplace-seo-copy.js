// Shared between the product editor and static catalogue builder.
export const seoText=s=>String(s??'').replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim();
const brand='Kamog Artistry (U) Ltd';
function shorten(s,max){if(s.length<=max)return s;const end=s.slice(0,max-1);const n=end.lastIndexOf(' ');return (n>max*.65?end.slice(0,n):end).replace(/[,:;\s]+$/,'')+'…';}
export function suggestedProductMetadata(p){const name=seoText(p.name)||'Product';const local=/\b(?:Uganda|Kampala)\b/i.test(name)?name:name+' in Uganda';let description=seoText(p.description)||name; if(!/\b(?:Uganda|Kampala)\b/i.test(description))description=description.replace(/[.!?]?$/,'.')+' Request a quotation in Kampala, Uganda.';return {title:local+' | '+brand,description:shorten(description,160)};}
