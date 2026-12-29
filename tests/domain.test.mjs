import {test} from 'node:test';import assert from 'node:assert/strict';
import {addDays,totals,deliveryFee,integer,validateDate,productInput,customerInput,optionalPhone,deliveryInput,usernameInput,categoryInput} from '../backend/model.mjs';
import {total,profit,fee,sum,money,customerKey,productName,prepDays,preparationQueue,categoryName,categoryPrepDays} from '../src/domain.js';
test('Amman delivery and outside delivery; included delivery is zero',()=>{assert.equal(deliveryFee('عمان',[{delivery_included:false}]),2000);assert.equal(deliveryFee('إربد',[{delivery_included:false}]),3000);assert.equal(deliveryFee('عمان',[{delivery_included:true}]),0);assert.equal(fee('إربد',[{delivery_included:false}]),3000)});
test('calculate currency in fils, shipping margin zero',()=>{const items=[{price_fils:35000,cost_fils:18000,quantity:2}];assert.deepEqual(totals(items),{subtotal:70000,cost:36000});assert.deepEqual(sum(items),{subtotal:70000,cost:36000});const o={subtotal_fils:70000,cost_fils:36000,discount_fils:1000,delivery_fils:3000,deposit_fils:10000};assert.equal(total(o),72000);assert.equal(profit(o),33000);assert.equal(total(o)-o.deposit_fils,62000);assert.equal(money(1500),'1.50 JD')});
test('automatic deadline is calendar-day based',()=>{assert.equal(addDays('2026-12-22',7),'2026-12-29');assert.equal(addDays('2026-12-29',10),'2027-01-08');assert.throws(()=>validateDate('2026-02-30'));assert.throws(()=>integer(1.5,1,20,'invalid'))});

test('blank business inputs are allowed and receive deliberate defaults',()=>{assert.deepEqual(customerInput({}),['','','','','','']);assert.equal(optionalPhone(''),'');assert.equal(optionalPhone('079 123 4567'),'0791234567');assert.throws(()=>optionalPhone('not a number'));assert.deepEqual(productInput({}),['','أخرى','','','',0,0,7,false,true]);assert.equal(productInput({category:'باكيج عبادة',prep_days:''})[7],4);assert.equal(productInput({category:'توزيعات',prep_days:0})[7],0);assert.equal(prepDays('توزيعات',''),10);assert.equal(productName({name:''}),'صنف بدون اسم');assert.equal(fee('',[{delivery_included:false}]),0);assert.equal(deliveryFee('',[{delivery_included:false}]),0)});
test('anonymous customers stay separate; later editing can fill or clear values',()=>{assert.notEqual(customerKey({id:'a',phone:''}),customerKey({id:'b',phone:''}));assert.equal(customerKey({id:'a',phone:'0791234567'}),customerKey({id:'b',phone:'0791234567'}));assert.deepEqual(customerInput({customer:'',area:'ناعور'},{customer:'قديم',phone:'0791234567',governorate:'عمان'}),['','0791234567','عمان','ناعور','',''])});

test('preparation queue includes new and in-progress orders only; oldest confirmation first',()=>{const rows=[{number:7,status:'new',confirmed_date:'2026-12-23',created_at:'2026-12-23T05:00:00Z'},{number:2,status:'progress',confirmed_date:'2026-12-21',created_at:'2026-12-21T08:00:00Z'},{number:1,status:'new',confirmed_date:'2026-12-21',created_at:'2026-12-21T06:00:00Z'},{number:3,status:'ready',confirmed_date:'2026-12-19'},{number:4,status:'courier',confirmed_date:'2026-12-18'},{number:5,status:'delivered',confirmed_date:'2026-12-17'},{number:6,status:'new',confirmed_date:'2026-12-22',created_at:'2026-12-22T07:00:00Z',due_date:'2026-12-27'}];assert.deepEqual(preparationQueue(rows).map(x=>x.number),[1,2,6,7]);assert.equal(rows[0].number,7)});

test('editable delivery defaults apply to new orders, not to stored totals',()=>{const rates={delivery_amman_fils:2500,delivery_outside_fils:4000};assert.equal(deliveryFee('عمان',[{}],rates),2500);assert.equal(fee('إربد',[{}],rates),4000);assert.equal(fee('عمان',[{delivery_included:true}],rates),0);assert.deepEqual(deliveryInput(rates),[2500,4000]);assert.throws(()=>deliveryInput({delivery_amman_fils:-1,delivery_outside_fils:0}));assert.equal(total({subtotal_fils:10000,discount_fils:0,delivery_fils:2000}),12000)});
test('dynamic categories keep stable references when renamed and use configurable lead times',()=>{const catalog=[{id:'a',name:'تصنيف جديد',prep_days:12,is_default:false},{id:'b',name:'بدون تصنيف',prep_days:7,is_default:true}];assert.equal(categoryName({category_id:'a',category:'اسم قديم'},catalog),'تصنيف جديد');assert.equal(productInput({category:'تصنيف جديد'},catalog)[7],12);assert.equal(productInput({},catalog)[1],'بدون تصنيف');assert.equal(categoryPrepDays('تصنيف جديد','',catalog),12);assert.deepEqual(categoryInput({name:'تصنيف جديد',image:'',prep_days:10}),['تصنيف جديد','',10]);assert.throws(()=>categoryInput({name:'الكل'}));assert.equal(usernameInput(' Raed.Admin '),'raed.admin');assert.throws(()=>usernameInput('a b'))});

import {colorNames,colorInventoryInput,inventoryTotal,inventorySignature} from '../backend/model.mjs';
import {colorOptions,initialColorStock,colorAvailable,totalColorStock,unallocatedStock} from '../src/domain.js';
test('normalize selected colors and validate stock per color, retaining existing IDs',()=>{
 const old=[{id:'white-id',color:'أبيض',quantity:5}];
 const colors='أبيض، أزرق; أبيض';
 assert.deepEqual(colorNames(colors),['أبيض','أزرق']);
 assert.deepEqual(colorOptions(colors),colorNames(colors));
 const rows=colorInventoryInput([{color:'أبيض',quantity:5},{color:'أزرق',quantity:3}],colors,old,()=> 'blue-id');
 assert.deepEqual(rows,[...old,{id:'blue-id',color:'أزرق',quantity:3}]);
 assert.equal(inventoryTotal(rows),8);
 assert.throws(()=>colorInventoryInput([{color:'أبيض',quantity:''},{color:'أزرق',quantity:3}],colors,old,()=> 'blue-id'));
 assert.throws(()=>colorInventoryInput([{color:'أبيض',quantity:1},{color:'أبيض',quantity:2}],colors,old,()=> 'blue-id'));
 assert.throws(()=>colorInventoryInput([{color:'أبيض',quantity:-1},{color:'أزرق',quantity:3}],colors,old,()=> 'blue-id'));
 assert.notEqual(inventorySignature({stock_quantity:8,color_stock:rows}),inventorySignature({stock_quantity:7,color_stock:rows}));
});
test('draft inventory separates colors and can edit a line without double counting it',()=>{
 const p={id:'p',color:'أبيض، أزرق',stock_quantity:10,color_stock:[{id:'w',color:'أبيض',quantity:5},{id:'b',color:'أزرق',quantity:3}]};
 const items=[{product_id:'p',color:'أبيض',quantity:2},{product_id:'p',color:'أزرق',quantity:1},{product_id:'else',color:'أبيض',quantity:99}];
 assert.equal(colorAvailable(p,'أبيض',items),3);assert.equal(colorAvailable(p,'أزرق',items),2);
 assert.equal(colorAvailable(p,'أبيض',items,0),5);assert.equal(colorAvailable(p,'أسود',items),0);
 assert.equal(totalColorStock(p.color_stock),8);assert.equal(unallocatedStock(p),2);
 assert.deepEqual(initialColorStock({color:p.color,stock_quantity:10}),[{color:'أبيض',quantity:''},{color:'أزرق',quantity:''}]);
 assert.deepEqual(initialColorStock({color:'أبيض',stock_quantity:4}),[{color:'أبيض',quantity:4}]);
});

import {phoneIssue,normalizePhoneDigits} from '../src/domain.js';
test('phone is optional, supports Arabic digits and rejects incomplete or invalid numbers before advancing',()=>{
 for(const value of ['', '  ', '079 123 4567', '078-123-4567', '+962791234567','00962791234567','065555555','+442079460123','٠٧٩١٢٣٤٥٦٧','۰۷۹۱۲۳۴۵۶۷']){
  assert.equal(phoneIssue(value),'',value);
  assert.doesNotThrow(()=>optionalPhone(normalizePhoneDigits(value)));
 }
 for(const value of ['123','abc','07912','079123456','07912345678','+96279123456','+9627912345678','0096279123456','07912a4567','+12+345678','---','1234567890123456']){
  assert.notEqual(phoneIssue(value),'',value);
 }
 assert.equal(normalizePhoneDigits('٠٧٩ ۱۲۳ ٤٥٦٧'),'079 123 4567');
});
