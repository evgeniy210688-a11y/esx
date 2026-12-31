'use client';
import ShareListing from '../ShareListing';
import SpecialistView from '../../design/SpecialistView';
import PortraitControls from '../../design/PortraitControls';
import ShowSpecialists from '../../design/ShowSpecialists';
import {Icon,words} from '../../design/MobileNavigation';
import {useSavedServices} from '../useSavedServices';
import {useMobileDirectory} from '../useMobileDirectory';
import {useState} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {ui,type Lang} from './content';
import styles from './guide.module.css';

const cities:Record<string,string[]> = {
 'Вся Южная Корея':['대한민국 전역','Nationwide','全韩国'],'Ансан':['안산','Ansan','安山'],'Ансонг':['안성','Anseong','安城'],
 'Сувон':['수원','Suwon','水原'],'Кванджу':['광주','Gwangju','光州'],'Тэгу':['대구','Daegu','大邱'],
 'Чонджу':['청주','Cheongju','清州'],'Сеул':['서울','Seoul','首尔'],'Инчхон':['인천','Incheon','仁川'],'Тэджон':['대전','Daejeon','大田']
};
const filters={ru:['Все города','Все языки','Сбросить фильтры'],ko:['모든 지역','모든 언어','필터 초기화'],en:['All cities','All languages','Clear filters'],zh:['全部城市','全部语言','清除筛选']};
const flags:Record<string,string>={ru:'ru',en:'gb',ko:'kr',zh:'cn',uz:'uz',tr:'tr',kk:'kz',vi:'vn',th:'th',mn:'mn',ne:'np',hi:'in',ur:'pk',bn:'bd'};
type Person={id:string;role:string;name:string;city:string;langs:string[];href:string;photo:string};
export default function Advisors({people,lang}:{people:Person[];lang:Lang}){
 const {saved,bookmark}=useSavedServices();
 const mobile=useMobileDirectory();
 const [view,setView]=useState<boolean|null>(null);
 const grid=view??!mobile;
 const [city,setCity]=useState(''),[language,setLanguage]=useState('');
 const label=(s:string)=>cities[s]?.[['ko','en','zh'].indexOf(lang)]??s;
 const names=new Intl.DisplayNames([lang],{type:'language'});
 const rows=people.filter(p=>(!city||p.city===city)&&(!language||p.langs.includes(language)));
 const [all,any,reset]=filters[lang];
 const t=ui[lang];
 return <>
 <div className={styles.heading}><h2>{t[5]}</h2>
 <SpecialistView language={lang} title={t[5]} controls="insurance-cards" grid={grid} toggle={()=>setView(!grid)}/></div>
 <div className={styles.filters}>
 <select value={city} aria-label={all} onChange={e=>setCity(e.target.value)}><option value="">{all}</option>
 {[...new Set(people.map(p=>p.city).filter(Boolean))].map(c=><option key={c} value={c}>{label(c)}</option>)}</select>
 <select value={language} aria-label={t[6]} onChange={e=>setLanguage(e.target.value)}><option value="">{any}</option>
 {[...new Set(people.flatMap(p=>p.langs))].map(c=><option key={c} value={c}>{names.of(c)}</option>)}</select>
 {(city||language)&&<button type="button" onClick={()=>{setCity('');setLanguage('')}}>{reset}</button>}
 </div>
 <p aria-live="polite">{!rows.length?({ru:'По этим фильтрам никого не нашли.',ko:'검색 결과가 없습니다.',en:'No matches for these filters.',zh:'没有符合条件的结果。'})[lang]:!city&&!language&&people.some(p=>p.langs.includes(lang))?t[9]:null}</p>
 <div className={styles.gallery} key={[city,language,grid].join(':')}>
  <div className={styles.cards} data-grid={grid} id="insurance-cards" role="region" aria-label={t[5]}>
   {rows.map(p=><article key={p.id}>
    <Link href={p.href} prefetch={false}>
     {p.photo?<Image src={p.photo} alt="" width={520} height={520} unoptimized/>:<b>{p.name.slice(0,1)}</b>}
     <div>
      {p.city&&<small>{label(p.city)}</small>}
      <h3>{p.name}</h3>
      <p>{p.role}</p>
      <span>{[...new Set(p.langs)].map(l=><Image key={l} width={20} height={14} src={'/flags/'+flags[l]+'.svg'} alt={names.of(l)??l} title={names.of(l)} unoptimized/>)}</span>
     </div>
    </Link>
    <ShareListing compact language={lang} data={p}/><button type="button" aria-label={words[lang].split('|')[14]+' · '+p.name} aria-pressed={saved.includes(p.id)} onClick={()=>bookmark(p.id)}><Icon name="save"/></button>
   </article>)}
  </div>
  {!grid&&rows.length>1&&<PortraitControls id="insurance-cards" count={rows.length} lang={lang}/>}
   {mobile&&!grid&&rows.length>1&&<ShowSpecialists lang={lang} controls="insurance-cards" expand={()=>setView(true)}/>}
 </div>
 </>
}
