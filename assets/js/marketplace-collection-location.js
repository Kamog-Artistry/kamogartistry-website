// A collection point is not a registered branch or a promise of walk-in service.
export const collectionDirections='https://www.google.com/maps/dir/?api=1&destination=Kamog+Artistry+%28U%29+Ltd%2C+Kampala&destination_place_id=ChIJGw8IEti9fRcRaYlEc9Ckumc';
export const collectionMap='https://maps.google.com/maps?cid=7474467746768783721';
export const collectionAddress='Nasser Business Centre, Nasser Road, Kampala, Uganda';
export const collectionPoints=Object.freeze([
 {id:'nasser',name:'Nasser Business Centre, Kampala',free:true,directions:collectionDirections},
 {id:'luzira',name:'Luzira Port Bell'},
 {id:'gayaza',name:'Gayaza Manyangwa'},
 {id:'nansana',name:'Nansana Gganda'},
 {id:'kasengeje',name:'Wakiso Kasengeje'},
 {id:'bakka',name:'Wakiso Bakka'},
 {id:'bombo',name:'Bombo, Luwero'},
 {id:'aduku',name:'Aduku, Northern Uganda'}
].map(Object.freeze));
export function findCollectionPoint(value){return collectionPoints.find(p=>p.id===value||p.name===value)||null;}
export function requireCollectionPoint(value){const p=findCollectionPoint(value);if(!p)throw Error('Choose a designated collection point.');return p;}
