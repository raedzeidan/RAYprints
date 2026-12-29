export const categories=['أطقم بيبي','باكيج عبادة','توزيعات','أكواب مطبوعة','تيشيرتات مطبوعة','هودي مطبوع','أخرى'];
export const pics={
 'أطقم بيبي':'/assets/dc95dec65a82cc9e.png','باكيج عبادة':'/assets/e72a70e9cf9c3249.png','توزيعات':'/assets/08b80904cdc936df.png','أكواب مطبوعة':'/assets/0478815a8424b4ee.png'
};
export const stages=['new','progress','ready','courier','delivered'];
export const labels={new:'جديد',progress:'قيد التجهيز',ready:'جاهز للتسليم',courier:'مع المندوب',delivered:'تم التسليم',late:'متأخر'};
export const smallStages=['تثبيت','تجهيز','جاهز','مندوب','تسليم'];
export const dateToday=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Amman',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
export function addDays(d,n){const a=new Date(d+'T12:00:00Z');a.setUTCDate(a.getUTCDate()+n);return a.toISOString().slice(0,10)}
export const dateLabel=(d)=>d?new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Amman'}).format(new Date(d.length===10?d+'T12:00:00Z':d)):'—';
export const shortDate=(d)=>d?new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',timeZone:'Asia/Amman'}).format(new Date(d+'T12:00:00Z')):'—';
export const money=n=>new Intl.NumberFormat('en-US',{minimumFractionDigits:2,maximumFractionDigits:3}).format((Number(n)||0)/1000)+' JD';
export const fils=n=>Math.round(Number(n||0)*1000);
export const orderNumber=o=>'RAY-'+String(o.number).padStart(4,'0');
export const total=o=>o.subtotal_fils-o.discount_fils+o.delivery_fils;
export const profit=o=>o.subtotal_fils-o.discount_fils-o.cost_fils;
export const late=o=>o.due_date<dateToday()&&!['delivered','courier'].includes(o.status);
export const sum=items=>items.reduce((a,i)=>({subtotal:a.subtotal+i.price_fils*i.quantity,cost:a.cost+i.cost_fils*i.quantity}),{subtotal:0,cost:0});
export const defaultDelivery={delivery_amman_fils:2000,delivery_outside_fils:3000};
export const fee=(g,items,rates=defaultDelivery)=>!g||!items.length||items.every(i=>i.delivery_included)?0:g==='عمان'?rates.delivery_amman_fils:rates.delivery_outside_fils;
export const categoryName=(item,list)=>list.find(c=>c.id===item.category_id)?.name||item.category||'';
export const categoryPrepDays=(name,value,list)=>value===''||value==null?(list.find(c=>c.name===name)||list.find(c=>c.is_default))?.prep_days??7:Number(value);

export const productName=p=>p?.name?.trim()||'صنف بدون اسم';
export const customerName=o=>o?.customer?.trim()||'زبون بدون اسم';
export const customerKey=o=>o.phone?.trim()?'phone:'+o.phone:'order:'+o.id;
export const addressLabel=o=>[o.governorate,o.area,o.address].filter(Boolean).join(' · ')||'—';
export const prepDays=(category,value)=>value===''||value==null?({'أطقم بيبي':7,'باكيج عبادة':4,'توزيعات':10}[category]??7):Number(value);

export const areaMap={
 'عمان':['ناعور','عبدون','الصويفية','خلدا','تلاع العلي','الجبيهة','الشميساني','العبدلي','صويلح','مرج الحمام','شفا بدران','أبو نصير','الجندويل','دير غبار','طبربور','جبل عمان','جبل الحسين','وسط البلد','المقابلين','البنيات','الياسمين','القويسمة','سحاب','ماركا','البيادر','وادي السير','أم السماق','الرابية','الجاردنز','إسكان أبو نصير','أم أذينة','الجويدة','الموقر','الجيزة'],
 'إربد':['إربد','الحصن','الرمثا','بيت راس','الأغوار الشمالية','بني كنانة','الكورة','الطيبة','المزار الشمالي'],
 'الزرقاء':['الزرقاء','الرصيفة','الهاشمية','بيرين','الأزرق','الضليل'],
 'البلقاء':['السلط','الفحيص','ماحص','عين الباشا','دير علا','الشونة الجنوبية'],
 'مادبا':['مادبا','ماعين','ذيبان','مليح'],
 'جرش':['جرش','سوف','ساكب','برما'],
 'عجلون':['عجلون','كفرنجة','عنجرة','صخرة'],
 'المفرق':['المفرق','رحاب','الخالدية','البادية الشمالية','أم الجمال'],
 'الكرك':['الكرك','المزار الجنوبي','مؤتة','القصر','غور الصافي'],
 'الطفيلة':['الطفيلة','بصيرا','الحسا','القادسية'],
 'معان':['معان','وادي موسى','الشوبك','الحسينية'],
 'العقبة':['العقبة','القويرة','وادي رم','الديسة']
};

// Oldest confirmed order first, then insertion time and order number to break ties.
export const preparationQueue=orders=>orders.filter(o=>o.status==='new'||o.status==='progress').sort((a,b)=>String(a.confirmed_date||'9999-12-31').localeCompare(String(b.confirmed_date||'9999-12-31'))||String(a.created_at||'').localeCompare(String(b.created_at||''))||Number(a.number)-Number(b.number));

// Catalog color inventory and quantity remaining after other draft items.
export const colorOptions=value=>[...new Map(String(value??'').split(/[,،;\n\r]+/).map(c=>c.trim()).filter(Boolean).map(c=>[c.toLocaleLowerCase(),c])).values()];
export const sameColor=(a,b)=>a.toLocaleLowerCase()===b.toLocaleLowerCase();
export const initialColorStock=p=>colorOptions(p.color).map(color=>({color,quantity:p.color_stock?.find(v=>sameColor(v.color,color))?.quantity??(colorOptions(p.color).length===1&&p.stock_quantity!=null?p.stock_quantity:'')}));
export const managedStock=p=>Array.isArray(p?.color_stock);
export const colorAvailable=(p,color,items=[],exclude=-1)=>{
 if(!p)return 0;
 const available=managedStock(p)?p.color_stock.find(v=>sameColor(v.color,color||''))?.quantity??0:p.stock_quantity;
 if(available==null)return 10000;
 return Math.max(0,available-items.reduce((n,i,index)=>n+(index!==exclude&&i.product_id===p.id&&(!managedStock(p)||sameColor(i.color||'',color||''))?Number(i.quantity)||0:0),0));
};
export const totalColorStock=rows=>rows.reduce((n,v)=>n+(Number(v.quantity)||0),0);
export const unallocatedStock=p=>managedStock(p)?Math.max(0,(p.stock_quantity||0)-totalColorStock(p.color_stock)):0;

// Keep the optional phone field aligned with the server's length/character
// validation, and catch incomplete Jordanian mobile numbers before advancing.
export const normalizePhoneDigits=value=>String(value??'').replace(/[٠-٩۰-۹]/g,d=>String(d.charCodeAt(0)-(d.charCodeAt(0)>=0x06f0?0x06f0:0x0660)));
export function phoneIssue(value){
 const raw=normalizePhoneDigits(value).trim();
 if(!raw)return '';
 const phone=raw.replace(/[\s-]/g,'');
 if(raw.length>35||!/^\+?[0-9]{7,15}$/.test(phone))return 'أدخل رقم هاتف صحيحاً من 7 إلى 15 رقماً، بدون حروف.';
 if(/^07/.test(phone)&&!/^07[0-9]{8}$/.test(phone))return 'رقم الموبايل الأردني يجب أن يتكون من 10 أرقام (مثال: 079 000 0000).';
 if(/^(?:\+962|00962)7/.test(phone)&&!/^(?:\+962|00962)7[0-9]{8}$/.test(phone))return 'أكمل رقم الموبايل بعد مفتاح الأردن +962 (9 أرقام).';
 return '';
}
