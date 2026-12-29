'use client';

import {useEffect} from 'react';
import styles from './guide.module.css';

export default function GuideEntrance(){
 useEffect(()=>{
  const wrap=document.getElementById('advisors')?.parentElement;
  if(!wrap) return;
  const selector=[styles.benefits,styles.cases,styles.credit,styles.qa,styles.heading,styles.filters].map(c=>'.'+c).concat('#insurance-cards > article').join(',');

  let pending:HTMLElement[]=[];
  const reveal=()=>{

   const visible:HTMLElement[]=[];
   pending=pending.filter(item=>{
    const rect=item.getBoundingClientRect();
    if(!rect.width||rect.top>=innerHeight||rect.bottom<=0||rect.left>=innerWidth||rect.right<=0) return true;
    visible.push(item);
    return false;
   });
   visible.forEach((item,index)=>{
    item.style.setProperty('--entry-delay',Math.min(index,4)*75+'ms');
    item.classList.add(styles.enter);
   });
  };

  const refresh=()=>{
   pending=Array.from(wrap.querySelectorAll<HTMLElement>(selector)).filter(el=>!el.classList.contains(styles.enter));
   reveal();
  };
  const changes=new MutationObserver(refresh);
  changes.observe(wrap,{childList:true,subtree:true});
  const resize=new ResizeObserver(reveal);
  resize.observe(wrap);
  window.addEventListener('scroll',reveal,true);
  window.addEventListener('resize',reveal);
  refresh();
  return ()=>{
   changes.disconnect();
   resize.disconnect();

   window.removeEventListener('scroll',reveal,true);
   window.removeEventListener('resize',reveal);
  };
 },[]);
 return null;
}
