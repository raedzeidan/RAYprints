import React,{useLayoutEffect,useRef,useState} from 'react';

export const reducedMotion=()=>typeof window!=='undefined'&&window.matchMedia?.('(prefers-reduced-motion: reduce)').matches===true;
const canAnimate=node=>!reducedMotion()&&typeof node?.animate==='function';

// Vibration is optional and never required for an action. iOS Safari does not
// expose this API; the visual press/success feedback works independently.
export function haptic(duration=10){
 if(reducedMotion())return;
 try{if(navigator.maxTouchPoints>0&&typeof navigator.vibrate==='function')navigator.vibrate(duration)}catch{}
}
export function interactionHaptic(e){
 if(!e.isTrusted&&!e.nativeEvent?.isTrusted)return;
 const button=e.target.closest?.('button');
 if(!button||button.disabled)return;
 if(button.matches('.nav button,.stepper button,.order-color-option,.option,.chips button,.select-field'))haptic();
}

// Keep outgoing overlays mounted only during their short exit. They are
// immediately inert, so rapid taps or navigation cannot activate hidden actions.
export function MotionPresence({active,children}){
 const last=useRef(null),wrapper=useRef(null),[retained,setRetained]=useState(active);
 useLayoutEffect(()=>{
  if(active){last.current=children;if(!retained)setRetained(true)}
 },[active,children,retained]);
 useLayoutEffect(()=>{
  if(active||!retained)return;
  if(wrapper.current?.contains(document.activeElement))document.activeElement?.blur?.();
  if(reducedMotion()){setRetained(false);return}
  const timer=setTimeout(()=>setRetained(false),190);
  return()=>clearTimeout(timer);
 },[active,retained]);
 if(!active&&!retained)return null;
 return React.createElement('div',{ref:wrapper,className:'motion-presence','data-exiting':!active?'true':undefined,inert:!active||undefined,'aria-hidden':!active||undefined},active?children:last.current);
}

// Animate the existing scroll viewport rather than remounting pages/forms.
// No transforms on the viewport: absolute sheets remain positioned to the app.
export function usePageMotion(main,route){
 useLayoutEffect(()=>{
  const node=main.current;
  if(!canAnimate(node))return;
  const animation=node.animate([{opacity:.68},{opacity:1}],{duration:180,easing:'cubic-bezier(.2,.65,.3,1)'});
  return()=>animation.cancel();
 },[main,route]);
}

export function motionDelta(old,next){
 if(!old)return null;
 const x=old.x-next.x,y=old.y-next.y;
 return Math.abs(x)>1||Math.abs(y)>1?{x,y}:null;
}

// FLIP, limited to visible catalog/order cards. Only layout changes on the
// same screen animate; scrolling and route changes don't masquerade as motion.
export function useListMotion(main,route,changes){
 const previous=useRef(null),animations=useRef([]);
 useLayoutEffect(()=>{
  const root=main.current;
  if(!root||!canAnimate(root)){previous.current=null;return}
  const before=previous.current;
  const bounds=root.getBoundingClientRect(),scroll=root.scrollTop,positions=new Map();
  for(const animation of animations.current)animation.cancel();
  animations.current=[];
  for(const node of root.querySelectorAll('[data-motion-id]')){
   const rect=node.getBoundingClientRect();
   if(rect.bottom<bounds.top-30)continue;
   if(rect.top>bounds.bottom+30)break;
   const id=node.getAttribute('data-motion-id');positions.set(id,{x:rect.x,y:rect.y});
   if(before?.route!==route||Math.abs(before.scroll-scroll)>2)continue;
   const old=before.positions.get(id);
   if(!old){
    animations.current.push(node.animate([{opacity:.65,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],{duration:200,easing:'cubic-bezier(.2,.7,.25,1)'}));
   }else{
    const delta=motionDelta(old,{x:rect.x,y:rect.y});
    if(delta)animations.current.push(node.animate([{transform:'translate('+delta.x+'px,'+delta.y+'px)'},{transform:'translate(0,0)'}],{duration:220,easing:'cubic-bezier(.2,.7,.25,1)'}));
   }
  }
  previous.current={route,scroll,positions};
  return()=>{for(const animation of animations.current)animation.cancel();animations.current=[]};
 },[main,route,...changes]);
}
