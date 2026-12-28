'use client';

import {useEffect,useRef,type ReactNode} from 'react';

export default function SmoothArticle({summary,children,className,id}:{summary:ReactNode;children:ReactNode;className?:string;id?:string}){
 const panel=useRef<HTMLDetailsElement>(null);
 const body=useRef<HTMLDivElement>(null);
 const motion=useRef<Animation|null>(null);
 useEffect(()=>()=>{motion.current?.cancel()},[]);
 return <details id={id} ref={panel} className={className}>
  <summary onClick={event=>{
   const box=panel.current, content=body.current;
   if(!box||!content||!content.animate) return;
   event.preventDefault();
   if(motion.current){
    motion.current.reverse();
    return;
   }
   const closing=box.open;
   box.open=true;
   const duration=Math.min(1150,750+content.scrollHeight*.3);
   const animation=content.animate([
    {height:'0px',opacity:0},
    {height:content.scrollHeight+'px',opacity:1}
   ],{duration,easing:'cubic-bezier(.4,0,.2,1)',fill:'both'});
   motion.current=animation;
   if(closing){
    animation.currentTime=duration;
    animation.reverse();
   }
   animation.onfinish=()=>{
    box.open=animation.playbackRate>0;
    animation.cancel();
    motion.current=null;
   };
  }}>{summary}</summary>
  <div ref={body} style={{overflow:'hidden'}}>{children}</div>
 </details>
}
