'use client';
import {useEffect,useRef,useState} from 'react';
import type {Lang} from './content';
import styles from './guide.module.css';

export default function GuideTop({lang}:{lang:Lang}){
 const [visible,setVisible]=useState(false);
 const frame=useRef(0);
 useEffect(()=>{
  const update=()=>setVisible(window.scrollY>400);
  const stop=()=>cancelAnimationFrame(frame.current);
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
  cancelAnimationFrame(frame.current);
  const start=window.scrollY, began=performance.now();
  const duration=Math.min(1650,850+start*.15);
  const move=(now:number)=>{
   const t=Math.min(1,Math.max(0,(now-began)/duration));
   window.scrollTo({top:start*(1+Math.cos(Math.PI*t))/2,behavior:'instant'});
   if(t<1) frame.current=requestAnimationFrame(move);
  };
  frame.current=requestAnimationFrame(move);
 };
 const label={ru:'Наверх',ko:'맨 위로',en:'Back to top',zh:'返回顶部'}[lang];
 return visible?<button type="button" className={styles.up} onClick={up} aria-label={label} title={label}>
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 11L12 4L19 11M12 4V20"/></svg>
 </button>:null;
}
