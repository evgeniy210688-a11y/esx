'use client';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import './admin-sidebar.css';

const icons = {
  overview:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
  company:'M3 21V4h12v17M15 10h6v11H2M7 8h1m3 0h.5M7 12h1m3 0h.5M8 21v-5h3v5',
  person:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21a8 7 0 0 1 16 0Z',
  newCompany:'M12 21H3V4h12v7M7 8h1m3 0h.5M7 12h1m-1 4h1M17 14v8m-4-4h8',
  newPerson:'M14 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M2 21q0-8 10-7M18 12v8m-4-4h8',
  duplicates:'M9 9h12v12H9z M5 15H3V3h12v2',
  statuses:'M3 5h18M6 12h12M10 19h4',
  arrow:'M14 6l-6 6 6 6',
  edit:'M4 16L17 3l4 4L8 20l-5 1z M14 6l4 4',
  open:'M14 3h7v7M21 3L10 14M9 5H4v15h15v-5',
};
function Glyph({name}:{name:keyof typeof icons}) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d={icons[name]}/></svg>;
}
type Props = {
  query:string; search:(text:string)=>void; busy:boolean; people:boolean;
  create:(person:boolean)=>void; browse:(type:'companies'|'specialists'|'all',status?:string)=>void;
  duplicates:()=>void; counts:Record<string,number>; statuses:Record<string,string>;
  selected:string; email:string;
};
export default function AdminSidebar(p:Props) {
  const [small,setSmall]=useState(false);
  const [expanded,setExpanded]=useState(true);
  const search=useRef<HTMLInputElement>(null);
  const focusSearch=()=>{ setSmall(false); requestAnimationFrame(()=>search.current?.focus()); };
  useEffect(()=>{
    const key=(e:KeyboardEvent)=>{
      if ((e.ctrlKey||e.metaKey)&&e.code==='KeyK'&&window.matchMedia('(min-width:1024px)').matches) {
        e.preventDefault();focusSearch();
      }
    };
    window.addEventListener('keydown',key);
    return ()=>window.removeEventListener('keydown',key);
  },[]);
  const row=(id:keyof typeof icons,label:string,click:()=>void,count?:number,disabled=false)=>(
    <button type="button" className="rail-item" aria-label={label} title={small?label:undefined}
      aria-current={p.selected===id?'true':undefined} disabled={disabled} onClick={click}>
      <Glyph name={id}/><span>{label}</span>{count!==undefined&&<b>{count}</b>}
    </button>);
  return <aside className="admin-rail" data-small={small} aria-label="Управление справочником">
    <button type="button" className="rail-toggle" aria-label={small?'Развернуть панель':'Свернуть панель'} aria-expanded={!small} onClick={()=>setSmall(!small)}><Glyph name="arrow"/></button>
    <div className="rail-body">
      <div className="rail-brand"><Image src="/esx-icon-192.png" alt="ESX" width={34} height={34} unoptimized /><span>ESX<small>Администратор</small></span></div>
      {small?<button type="button" className="rail-item" title="Поиск карточек" aria-label="Поиск карточек" onClick={focusSearch}><Glyph name="search"/></button>:
        <label className="rail-search"><Glyph name="search"/><input ref={search} type="search" aria-label="Поиск карточек в панели" placeholder="Найти карточку" value={p.query}
          onChange={e=>p.search(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();document.getElementById('admin-listings')?.scrollIntoView({block:'start'});}}}/>{!p.query&&<kbd>Ctrl K</kbd>}</label>}
      <div className="rail-group">Справочник</div>
      {row('overview','Все карточки',()=>p.browse('all'),p.counts.all)}
      {row('company','Компании',()=>p.browse('companies'),p.counts.companies)}
      {row('person','Специалисты',()=>p.browse('specialists'),p.counts.specialists)}
      {row('duplicates','Повторы',p.duplicates,p.counts.duplicates)}
      <div className="rail-group">Редактор</div>
      {row('newCompany','Новая компания',()=>p.create(false),undefined,p.busy)}
      {row('newPerson','Новый специалист',()=>p.create(true),undefined,p.busy||!p.people)}
      {row('edit','Текущая карточка',()=>document.getElementById('company-form')?.scrollIntoView({block:'start'}))}
      <div className="rail-group">Публикация</div>
      <button type="button" className="rail-item" title="Статусы" aria-label="Статусы" aria-expanded={!small&&expanded}
        onClick={()=>{if(small)setSmall(false);setExpanded(small||!expanded)}}>
        <Glyph name="statuses"/><span>Статусы</span><b>{expanded?'−':'+'}</b>
      </button>
      {expanded&&!small&&<div className="rail-status">{Object.entries(p.statuses).map(([key,label])=>
        <button key={key} type="button" className="rail-item" data-status={key} aria-current={p.selected===key?'true':undefined} onClick={()=>p.browse('all',key)}>
          <i/><span>{label}</span><b>{p.counts[key]}</b>
        </button>)}</div>}
      <a className="rail-item rail-link" href="/services" target="_blank" rel="noopener noreferrer" title="Открыть справочник"><Glyph name="open"/><span>Открыть справочник</span></a>
      <div className="rail-user" title={p.email}><b>{p.email[0]?.toUpperCase()||'A'}</b><span>{p.email}</span></div>
    </div>
  </aside>;
}
