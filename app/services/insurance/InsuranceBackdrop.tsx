'use client';

import {useEffect,useRef,useState} from 'react';
import styles from './guide.module.css';

const icons = ['heart','car','shield','home','health','policy','tooth','bear'];
const depth = [36,58,66,38,44,62,54,31];

const labels={
 ru:'Сердце|Автомобиль|Щит|Дом|Медицинский крест|Полис|Зуб|Медвежонок',
 en:'Heart|Car|Shield|House|Medical cross|Policy|Tooth|Teddy bear',
 ko:'하트|자동차|방패|집|의료 십자|보험증권|치아|곰 인형',
 zh:'爱心|汽车|盾牌|房屋|医疗十字|保单|牙齿|小熊'
};

function BackdropIcon({label}:{label:string}){
 const [pinned,setPinned]=useState(false);
 const [hover,setHover]=useState(false);
 return <button type="button" aria-label={label} aria-pressed={pinned} data-zoom={pinned||hover}
  onPointerEnter={e=>{if(e.pointerType==='mouse') setHover(true)}}
  onPointerLeave={()=>setHover(false)}
  onClick={()=>{setHover(false);setPinned(value=>!value)}}/>;
}

export default function InsuranceBackdrop({lang}:{lang:keyof typeof labels}){
 const names=labels[lang].split('|');
 const layer=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const root=layer.current;
  if(!root) return;
  const wide=window.matchMedia('(min-width:1280px)');
  let frame=0;
  const draw=()=>{
   frame=0;
   if(!wide.matches) return;
   const distance=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
   const progress=Math.min(1,Math.max(0,window.scrollY/distance));
   const offset=progress*Math.min(1,window.innerHeight/800);
   depth.forEach((px,index)=>{
    const icon=root.children[index] as HTMLElement;
    icon.style.translate='0 '+(-px*offset)+'px';
   });
  };
  const schedule=()=>{if(!frame) frame=requestAnimationFrame(draw)};
  const observer=new ResizeObserver(schedule);
  observer.observe(document.body);
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule);
  draw();
  return ()=>{
   cancelAnimationFrame(frame);
   observer.disconnect();
   window.removeEventListener('scroll',schedule);
   window.removeEventListener('resize',schedule);
  };
 },[]);
 return <div className={styles.backdrop} ref={layer}>
  {icons.map((icon,i)=><BackdropIcon key={icon} label={names[i]}/>)}
 </div>;
}
