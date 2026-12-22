export const categories = ['أطقم بيبي','باكيج عبادة','توزيعات','أكواب مطبوعة','تيشيرتات مطبوعة','هودي مطبوع','أخرى'];
export const stages = ['new','progress','ready','courier','delivered'];
export const dateAmman = () => new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Amman',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
export function addDays(date,days){const d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10)}
export function integer(v,min,max,label){const n=Number(v);if(!Number.isInteger(n)||n<min||n>max)throw Object.assign(new Error(label),{status:400});return n}
export function str(v,max,label,required=false){const s=String(v??'').trim();if(s.length>max||(required&&!s))throw Object.assign(new Error(label),{status:400});return s}
export function validateDate(v){const date=str(v,10,'تاريخ غير صالح',true);if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||Number.isNaN(Date.parse(date))||new Date(date+'T12:00:00Z').toISOString().slice(0,10)!==date)throw Object.assign(new Error('تاريخ غير صالح'),{status:400});return date}
export function image(v){let s=String(v||'');if(!s)return '';if(s.length>1000000||!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(s))throw Object.assign(new Error('صورة غير صالحة أو كبيرة جداً'),{status:400});return s}
export const totals=(items)=>items.reduce((r,i)=>({subtotal:r.subtotal+i.price_fils*i.quantity,cost:r.cost+i.cost_fils*i.quantity}),{subtotal:0,cost:0});
export function deliveryFee(governorate,items){return items.every(i=>i.delivery_included)?0:governorate==='عمان'?2000:3000}
