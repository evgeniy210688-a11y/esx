'use client';

import { useMemo, useRef, useState } from 'react';
import { serviceCityGroups } from '@/lib/service-options';
import { locationParts, type ServiceListing } from '@/lib/service-directory';
import { homeLabels, type HomeLanguage } from '../design/homeLanguages';
import './location.css';

const whole = {kk:'Бүкіл қала',km:'ទូទាំងទីក្រុង',ru:'Весь город',ko:'시 전체',zh:'全市',en:'Entire city',uz:'Butun shahar',vi:'Toàn thành phố',tr:'Tüm şehir'};
const ko: Record<string,string> = {дунпхо:'둔포',паран:'발안',чоам:'조암',бундан:'분당',нери:'내리',посын:'포승',синдон:'신동',намян:'남양',хапток:'합덕',синчанг:'신창', 'сонгон-дон':'성건동','сосан-дон':'소산동'};
type Place = {name:string; label:string; areas:Map<string,string>};
function buildLocations(rows:ServiceListing[], lang:HomeLanguage) {
  const map=new Map<string,Place>();
  for(const group of serviceCityGroups) for(const city of group.cities){
    const {key}=locationParts(city.value);
    const label=lang==='ko'?city.label.split(' · ')[1]+(city.value.includes('(Кёнгидо)')?' (경기도)':''):city.value;
    map.set(key,{name:city.value,label,areas:new Map()});
  }
  for(const row of rows) for(const raw of [row.city,...(row.branches??[]).map(b=>b.city)].flatMap(c=>c.split(';'))){
    const {key,name,area,district}=locationParts(raw);
    if(!key || key==='город уточняйте по телефону') continue;
    if(!map.has(key))map.set(key,{name,label:name,areas:new Map()});
    const areas=map.get(key)!.areas;
    if(area && (!areas.has(area)||district.length<areas.get(area)!.length)) areas.set(area,district);
  }
  return [...map.values()].sort((a,b)=>a.label.localeCompare(b.label,lang));
}
export default function LocationPicker({rows,lang,value,change,field=false}:{rows:ServiceListing[];lang:HomeLanguage;value:string;change:(v:string)=>void;field?:boolean}) {
  const dialog=useRef<HTMLDialogElement>(null);
  const [query,setQuery]=useState('');
  const [open,setOpen]=useState('');
  const cities=useMemo(()=>buildLocations(rows,lang),[rows,lang]);
  const t=homeLabels[lang];
  const selected=locationParts(value);
  const areaLabel=(area:string,name:string)=>lang==='ko'?ko[area]||name:name;
  const label=cities.find(c=>c.name===selected.name)?.label||selected.name;
  function pick(next:string){change(next);dialog.current?.close()}
  const norm=(s:string)=>s.toLowerCase().replace(/ё/g,'е');
  const q=norm(query.trim());
  return <div className={field?'geo geo-field':'geo'}>
    <button className="geo-open" type="button" aria-label={t[8]+' · '+(value||t[9])} aria-haspopup="dialog" onClick={()=>{setOpen(selected.name);setQuery('');dialog.current?.showModal();dialog.current?.querySelector('.geo-list')?.scrollTo(0,0)}}>
      <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
      {(field||value)&&<strong>{selected.area?areaLabel(selected.area,selected.district):label||t[9]}</strong>}
    </button>
    <dialog ref={dialog} className="geo-sheet" aria-label={t[8]} onKeyDown={e=>e.stopPropagation()} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
      <div className="geo-inner">
        <div className="geo-title">{t[8]}<button type="button" aria-label={t[8]+' ×'} onClick={()=>dialog.current?.close()}>×</button></div>
        <input type="search" placeholder={t[8]} aria-label={t[8]} value={query} onChange={e=>{setQuery(e.target.value);setOpen('')}}/>
        <div className="geo-list">
          <button type="button" aria-pressed={!value} onClick={()=>pick('')}>{t[9]}</button>
          {cities.map(c=>{
            const areas=[...c.areas].sort((a,b)=>a[1].localeCompare(b[1],lang));
            const match=norm(c.label+' '+c.name).includes(q);
            if(!match&&!areas.some(([a,d])=>norm(areaLabel(a,d)+' '+d).includes(q)))return null;
            const expanded=open===c.name||!match;
            return <div key={c.name}>
              <button type="button" aria-expanded={areas.length?expanded:undefined} aria-pressed={selected.name===c.name} onClick={()=>areas.length?setOpen(expanded?'':c.name):pick(c.name)}>{c.label}{areas.length>0&&<strong aria-hidden="true">{expanded?'⌃':'⌄'}</strong>}</button>
              {expanded&&areas.length>0&&<div className="geo-areas">
                <button type="button" aria-pressed={value===c.name} onClick={()=>pick(c.name)}>{whole[lang]}</button>
                {areas.map(([a,d])=><button type="button" key={a} aria-pressed={selected.name===c.name&&selected.area===a} onClick={()=>pick(c.name+', '+d)}>{areaLabel(a,d)}</button>)}
              </div>}
            </div>
          })}
        </div>
      </div>
    </dialog>
  </div>
}
