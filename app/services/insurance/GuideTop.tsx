'use client';
import {useEffect,useRef,useState} from 'react';
import type {Lang} from './content';
import styles from './guide.module.css';

export default function GuideTop({lang}:{lang:Lang}){
 const [visible,setVisible]=useState(false);
 const active=useRef<Animation|null>(null);
 const veil=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const update=()=>setVisible(window.scrollY>400);
  const stop=()=>{
   active.current?.cancel();
   active.current=null;
  };
  update();
  window.addEventListener('scroll',update,{passive:true});
  const events=['wheel','touchstart','keydown','pointerdown'];
  events.forEach(event=>window.addEventListener(event,stop,{passive:true}));
  return ()=>{
   stop();
   window.removeEventListener('scroll',update);
   events.forEach(event=>window.removeEventListener(event,stop));
  };
 },[]);
 const up=()=>{
  const layer=veil.current;
  const content=document.querySelector('.'+styles.wrap);
  const top=()=>window.scrollTo({top:0,behavior:'instant'});
  if(!layer || !content || !layer.animate) return top();
  const fade=layer.animate([{opacity:0},{opacity:1}],{duration:220,easing:'ease-in',fill:'forwards'});
  active.current=fade;
  fade.onfinish=()=>{
   if(active.current!==fade) return;
   top();
   fade.cancel();
   setVisible(false);
   const reveal=content.animate([
    {opacity:0,transform:'translateY(26px)'},
    {opacity:1,transform:'translateY(0)'}
   ],{duration:780,easing:'cubic-bezier(.22,.65,.3,1)'});
   active.current=reveal;
   reveal.onfinish=()=>{if(active.current===reveal) active.current=null};
  };
 };
 const label={ru:'Наверх',ko:'맨 위로',en:'Back to top',zh:'返回顶部'}[lang];
 return <><div ref={veil} aria-hidden="true" className={styles.veil}/>{visible&&<button type="button" className={styles.up} onClick={up} aria-label={label} title={label}>
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 11L12 4L19 11M12 4V20"/></svg>
 </button>}</>;
}
