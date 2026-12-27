import {useEffect,useState} from 'react';
import type {HomeLanguage} from './homeLanguages';

const labels={ru:['Запустить показ','Пауза'],en:['Play','Pause'],uz:['Boshlash','Pauza'],ko:['재생','일시 정지'],zh:['播放','暂停'],tr:['Oynat','Duraklat'],km:['ចាក់','ផ្អាក'],kk:['Ойнату','Кідірту'],vi:['Phát','Tạm dừng']};

function move(id:string,index:number){
  const track=document.getElementById(id);
  const card=track?.children[index];
  if(!track||!card)return;
  const box=card.getBoundingClientRect();
  track.scrollBy({left:box.left+box.width/2-track.getBoundingClientRect().left-track.clientWidth/2,
    behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}

export default function PortraitControls({id,count,lang}:{id:string;count:number;lang:HomeLanguage}){
  const [active,setActive]=useState(0);
  const [playing,setPlaying]=useState(false);
  useEffect(()=>{
    const track=document.getElementById(id);
    if(!track)return;
    const sync=()=>{
      const step=(track.scrollWidth-track.clientWidth)/(count-1);
      if(step>0)setActive(Math.max(0,Math.min(count-1,Math.round(track.scrollLeft/step))));
    };
    const stop=()=>setPlaying(false);
    const observer=new ResizeObserver(sync);
    observer.observe(track);
    track.addEventListener('scroll',sync);
    track.addEventListener('pointerdown',stop);
    track.addEventListener('wheel',stop);
    track.addEventListener('focusin',stop);
    return ()=>{
      observer.disconnect();
      track.removeEventListener('scroll',sync);
      track.removeEventListener('pointerdown',stop);
      track.removeEventListener('wheel',stop);
      track.removeEventListener('focusin',stop);
    };
  },[id,count]);
  useEffect(()=>{
    if(!playing)return;
    const timer=setInterval(()=>{if(!document.hidden)move(id,(active+1)%count)},5000);
    return ()=>clearInterval(timer);
  },[playing,id,active,count]);
  const first=Math.max(0,Math.min(active-2,count-5));
  return <div className="portrait-controls">
    {Array.from({length:Math.min(5,count)},(_,i)=>{
      const index=first+i;
      return <button key={index} type="button" aria-controls={id} aria-current={active===index} aria-label={(index+1)+' / '+count}
        onClick={()=>{setPlaying(false);move(id,index)}}><span style={{opacity:active===index?1:0.6-Math.abs(index-active)*0.06}}/></button>
    })}
    <button className="portrait-play" type="button" aria-controls={id} aria-label={labels[lang][playing?1:0]} onClick={()=>setPlaying(!playing)}>
      <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true"><path d={playing?'M3 2h4v12H3zm6 0h4v12H9z':'M4 2L14 8 4 14Z'}/></svg>
    </button>
  </div>
}
