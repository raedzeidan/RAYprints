export const categories = ['أطقم بيبي','باكيج عبادة','توزيعات','أكواب مطبوعة','تيشيرتات مطبوعة','هودي مطبوع','أخرى'];
export const stages = ['new','progress','ready','courier','delivered'];
export const dateAmman = () => new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Amman',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
export function addDays(date,days){const d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10)}
export function integer(v,min,max,label){const n=Number(v);if(!Number.isInteger(n)||n<min||n>max)throw Object.assign(new Error(label),{status:400});return n}
export function str(v,max,label,required=false){const s=String(v??'').trim();if(s.length>max||(required&&!s))throw Object.assign(new Error(label),{status:400});return s}
export function validateDate(v){const date=str(v,10,'تاريخ غير صالح',true);if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||Number.isNaN(Date.parse(date))||new Date(date+'T12:00:00Z').toISOString().slice(0,10)!==date)throw Object.assign(new Error('تاريخ غير صالح'),{status:400});return date}
export function image(v){let s=String(v||'');if(!s)return '';if(s.length>1000000||!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(s))throw Object.assign(new Error('صورة غير صالحة أو كبيرة جداً'),{status:400});return s}
export const totals=(items)=>items.reduce((r,i)=>({subtotal:r.subtotal+i.price_fils*i.quantity,cost:r.cost+i.cost_fils*i.quantity}),{subtotal:0,cost:0});
export const defaultDelivery={delivery_amman_fils:2000,delivery_outside_fils:3000};
export function deliveryFee(governorate,items,rates=defaultDelivery){return !governorate||!items.length||items.every(i=>i.delivery_included)?0:governorate==='عمان'?rates.delivery_amman_fils:rates.delivery_outside_fils}
export function deliveryInput(b){return [integer(b.delivery_amman_fils,0,10000000,'رسوم التوصيل داخل عمان غير صالحة'),integer(b.delivery_outside_fils,0,10000000,'رسوم التوصيل خارج عمان غير صالحة')]}
export function usernameInput(value){const username=str(value,60,'اسم المستخدم غير صالح',true).normalize('NFKC').toLowerCase();if(!/^[\p{L}\p{N}_.-]{3,60}$/u.test(username))throw Object.assign(new Error('اسم المستخدم 3 أحرف على الأقل، بدون مسافات'),{status:400});return username}
export function categoryInput(b,previous={}){const name=str(b.name??previous.name,70,'اسم التصنيف مطلوب',true);if(name==='الكل')throw Object.assign(new Error('هذا الاسم مخصص لعرض جميع التصنيفات'),{status:400});const photo=b.image===undefined||b.image===previous.image?(previous.image||''):image(b.image);const days=integer(b.prep_days===''||b.prep_days==null?(previous.prep_days??7):b.prep_days,0,365,'مدة التجهيز غير صالحة');return [name,photo,days]}

export function optionalPhone(v){const phone=str(v,35,'رقم الهاتف غير صالح').replace(/[\s-]/g,'');if(phone&&!/^\+?[0-9]{7,15}$/.test(phone))throw Object.assign(new Error('رقم هاتف غير صالح'),{status:400});return phone}
export function productInput(b,catalog=categories.map(name=>({name,prep_days:({'أطقم بيبي':7,'باكيج عبادة':4,'توزيعات':10}[name]??7),is_default:name==='أخرى'}))){const requested=str(b.category,70,'تصنيف غير صالح');const selected=requested?catalog.find(c=>c.name===requested):catalog.find(c=>c.is_default)||catalog[0];if(!selected)throw Object.assign(new Error('تصنيف غير صالح'),{status:400});const category=selected.name;return [str(b.name,150,'اسم الصنف طويل'),category,str(b.description,1000,'الوصف طويل'),str(b.color,100,'اللون طويل'),image(b.image),integer(b.cost_fils??0,0,100000000,'التكلفة غير صالحة'),integer(b.price_fils??0,0,100000000,'السعر غير صالح'),integer(b.prep_days===''||b.prep_days==null?selected.prep_days??7:b.prep_days,0,365,'مدة التجهيز غير صالحة'),b.delivery_included===true,b.active!==false]}
export function customerInput(b,previous={}){return [str(b.customer??previous.customer,150,'اسم الزبون طويل'),optionalPhone(b.phone??previous.phone),str(b.governorate??previous.governorate,60,'المحافظة طويلة'),str(b.area??previous.area,120,'المنطقة طويلة'),str(b.address??previous.address,500,'العنوان طويل'),str(b.notes??previous.notes,2000,'الملاحظات طويلة')]}


// The catalog color names and their inventory must describe the same set.
export function colorNames(value){return [...new Map(String(value??'').split(/[,،;\n\r]+/).map(c=>c.trim()).filter(Boolean).map(c=>[c.toLowerCase(),c])).values()]}
export function colorInventoryInput(value,colors,previous=[],makeId){
 const names=colorNames(colors);
 if(!Array.isArray(value)||!names.length||value.length!==names.length)throw Object.assign(new Error('حدد كمية المخزون لكل لون'),{status:400});
 const map=new Map();
 for(const v of value){const name=str(v?.color,100,'اسم اللون غير صالح',true),key=name.toLowerCase();if(map.has(key)||!names.some(n=>n.toLowerCase()===key)||v.quantity==null||v.quantity===''||typeof v.quantity==='boolean')throw Object.assign(new Error('حدد كمية صحيحة لكل لون دون تكرار'),{status:400});map.set(key,integer(v.quantity,0,1000000000,'كمية اللون غير صالحة'))}
 const result=names.map(color=>({id:(previous||[]).find(v=>v.color.toLowerCase()===color.toLowerCase())?.id||makeId(),color,quantity:map.get(color.toLowerCase())}));
 integer(result.reduce((n,v)=>n+v.quantity,0),0,1000000000,'إجمالي المخزون كبير جداً');
 return result;
}
export const inventoryTotal=variants=>variants.reduce((n,v)=>n+v.quantity,0);
export const inventorySignature=p=>JSON.stringify([p.stock_quantity??null,(p.color_stock||[]).map(v=>[v.id,v.color,v.quantity])]);
