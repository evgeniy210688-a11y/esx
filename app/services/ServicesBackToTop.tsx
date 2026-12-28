'use client';
import {useEffect,useRef,useState} from 'react';
import type {InterfaceLanguage} from './serviceLabels';
import styles from './insurance/guide.module.css';

export function RevealTop({lang,directory=false}:{lang:InterfaceLanguage;directory?:boolean}){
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
  const content=document.querySelector(directory?'.directory-index > .services-main':'.'+styles.wrap);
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
 const label=labels[lang];
 return <><div ref={veil} aria-hidden="true" className={directory?'directory-veil':styles.veil}/>{visible&&<button type="button" className={directory?'services-back-to-top':styles.up} onClick={up} aria-label={label} title={label}>
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 11L12 4L19 11M12 4V20"/></svg>
 </button>}</>;
}

const labels: Record<InterfaceLanguage, string> = { kk:"Жоғары", km:"ទៅលើ",
  ru: 'Наверх', en: 'Back to top', ko: '맨 위로', uz: 'Yuqoriga',
  zh: '返回顶部', vi: 'Về đầu trang', tr: 'Başa dön',
};

export default function ServicesBackToTop({ language }: { language: InterfaceLanguage }) {
  return <button className="services-back-to-top" type="button" aria-label={labels[language]} title={labels[language]} onClick={() => {
    window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }}>
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 11L12 5L18 11M12 5V20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
  </button>;
}
