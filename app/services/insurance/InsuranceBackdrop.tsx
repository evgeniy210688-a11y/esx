'use client';

import {useEffect,useRef} from 'react';
import styles from './guide.module.css';

const icons = ['heart','car','shield','home','health','policy','tooth','bear'];
const depth = [36,58,66,38,44,62,54,31];

export default function InsuranceBackdrop(){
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
 return <div className={styles.backdrop} ref={layer} aria-hidden="true">
  {icons.map(icon=><span key={icon}/>)}
 </div>;
}
