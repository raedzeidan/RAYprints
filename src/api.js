import {API_BASE} from './config.js';
const KEY='ray.session.v1';
export const getToken=()=>localStorage.getItem(KEY);
export const setToken=t=>t?localStorage.setItem(KEY,t):localStorage.removeItem(KEY);
export async function api(path,method='GET',data){
 if(!API_BASE)throw new Error('لم يتم ضبط رابط الخادم. راجع إعداد VITE_API_URL.');
 const headers={Accept:'application/json'};const token=getToken();if(token)headers.Authorization='Bearer '+token;if(data!==undefined)headers['Content-Type']='application/json';
 let res;try{res=await fetch(API_BASE+path,{method,headers,body:data===undefined?undefined:JSON.stringify(data)})}catch{throw new Error('تعذّر الاتصال بالخادم. تحقق من الإنترنت وحاول مجدداً.')}
 const result=await res.json().catch(()=>({error:'استجابة غير صالحة من الخادم'}));if(!res.ok){if(res.status===401&&path!=='/auth/login'){setToken(null);window.dispatchEvent(new Event('ray-logout'))}throw new Error(result.error||'تعذّر إتمام العملية')};return result
}
