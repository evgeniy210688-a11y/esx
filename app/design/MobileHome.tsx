'use client';

import ShareListing from '../services/ShareListing';
import InstallApp from './InstallApp';
import MapIntro from '../services/MapIntro';
import {insuranceNames,insuranceURL} from '../services/insuranceLink';
import { cardCity, cardRole } from '@/lib/card-localization';
import { useEffect, useRef, useState } from 'react';
import { useMobileDirectory } from '../services/useMobileDirectory';
import LocationPicker from '../services/LocationPicker';
import Image from 'next/image';
import { homeLanguages, homeLabels, type HomeLanguage } from './homeLanguages';
import { displayLocation, isPersonalListing, appliancesCategory, listingCategories, matchesService, serviceLanguages, type ServiceListing } from '@/lib/service-directory';
import { companyPhotos } from '@/lib/service-media';
import { serviceProfilePath } from '@/lib/service-profile-path';
import { categoryTranslation } from '@/lib/service-category-labels';
import { preparedTranslations, translationKey } from '@/lib/service-translations';
import { specialistRole } from '@/lib/service-description';
import PortraitControls from '../design/PortraitControls';
import ShowSpecialists from '../design/ShowSpecialists';
import SpecialistView from './SpecialistView';
import LanguageGrid from './LanguageGrid';
import './mobile-home.css';
const flags = {mn:'mn',ne:'np',hi:'in',ur:'pk',bn:'bd',th:'th',uz:'uz',ru:'ru',ko:'kr',en:'gb',zh:'cn',tr:'tr',vi:'vn',km:'kh',kk:'kz'} as const;

import MobileNavigation, { Icon, words } from './MobileNavigation';
const quick = ['Медицина и клиники','Юридические услуги','Авто и мототехника','Недвижимость','Красота и уход',''];
const icons = ['med','law','car','home','star','grid'] as const;
import { useSavedServices } from '../services/useSavedServices';
function LanguageBadge({code}: {code: HomeLanguage}) {
  return <><Image unoptimized src={"/flags/"+flags[code]+".svg"} alt="" width={24} height={16}/>
    <span>{code === 'en' ? 'EN' : flags[code].toUpperCase()}</span></>;
}

function LanguagePicker({lang, label, choose}: {lang: HomeLanguage; label: string; choose: (code: HomeLanguage) => void}) {
  const picker = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    function dismiss(event: Event) {
      const box = picker.current;
      if (box?.open && !box.contains(event.target as Node)) box.open = false;
    }
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
    };
  }, []);
  function close() {
    if (!picker.current) return;
    picker.current.open = false;
    picker.current.querySelector('summary')?.focus({preventScroll:true});
  }
  return <details className="mh-lang" ref={picker} onKeyDown={e => {if(e.key === 'Escape') close()}}>
    <summary aria-label={label + ' · ' + homeLanguages.find(item => item.code === lang)?.name}>
      <LanguageBadge code={lang}/><span aria-hidden="true">⌄</span>
    </summary>
    <div className="mh-lang-options">
      {homeLanguages.map(({code,name}) => <button type="button" key={code} aria-label={name} lang={code}
        aria-pressed={lang === code} onClick={() => {choose(code); close()}}>
        <LanguageBadge code={code}/>
      </button>)}
    </div>
  </details>;
}

export default function MobileHome({children}:{children:React.ReactNode}) {
 return useMobileDirectory() ? <MobileDirectoryHome /> : children;
}

function MobileDirectoryHome() {
 const [lang,setLang]=useState<HomeLanguage>('ru');
 const [rows,setRows]=useState<ServiceListing[]>([]);
 const [status,setStatus]=useState('loading');
 const {saved,bookmark}=useSavedServices();
 const [grid,setGrid]=useState(false);
 const [group,setGroup]=useState(1);
 const [manualFilter,setManualFilter]=useState<string | null>(null);
 const [category,setCategory]=useState('');
 const [city,setCity]=useState('');
 const [language,setLanguage]=useState('');
 const [interpreter,setInterpreter]=useState(false);
 const [query,setQuery]=useState('');
 const [extra,setExtra]=useState(false);
 const [limit,setLimit]=useState(12);
 const search=useRef<HTMLInputElement>(null);

 useEffect(()=>{

   const params = new URLSearchParams(location.search);
   if(params.has('saved'))setGroup(2);
   if(params.has('search'))search.current?.focus();
   try {
     const code=localStorage.getItem('esx-language');
     const found=homeLanguages.find(l=>l.code===code);
     if(found)setLang(found.code);
   }catch{}
   const controller=new AbortController();
   fetch('/api/services/directory?view=home',{signal:controller.signal}).then(async res=>{
     if(!res.ok)throw Error();
     const data=await res.json();
     if(!controller.signal.aborted){setRows(data);setStatus('ready')}
   }).catch(()=>{if(!controller.signal.aborted)setStatus('error')});
   return ()=>controller.abort();
 },[]);
 useEffect(()=>{document.documentElement.lang=lang},[lang]);
 const languageNames=new Intl.DisplayNames([lang],{type:'language'});
 const w=words[lang].split('|'),t=homeLabels[lang];
 const label=(c:string)=>categoryTranslation(c,lang)||c;
 const translated=(s:ServiceListing)=>preparedTranslations[translationKey(lang,s)];
 const categories=[...new Set([appliancesCategory, ...rows.flatMap(listingCategories)])].sort();
 const results=rows.filter(s=>matchesService(s,{city,category,language,interpreter,query,interpreterLanguage:''},translated(s)));
 const groups=[results.filter(s=>!isPersonalListing(s)),results.filter(isPersonalListing),results.filter(s=>saved.includes(s.id))];
 const filterKey=JSON.stringify([query,category,city,language,interpreter,lang]);
 const active=manualFilter!==filterKey&&group!==2&&!groups[group].length&&groups[1-group].length?1-group:group;
 const cards=groups[active];
 function chooseLanguage(code: HomeLanguage){
   try {
     localStorage.setItem('esx-language',code);
   } catch {}
   setLang(code);
 }
 function reset(){setManualFilter(null);setCategory('');setCity('');setLanguage('');setInterpreter(false);setQuery('');setLimit(12);setExtra(false)}
 return <main className="mh" lang={lang}>
 <header><div className="mh-logo"/><LanguagePicker lang={lang} label={t[0]} choose={chooseLanguage}/><a href="/account" aria-label={w[19]}><Icon name="user"/></a></header>
 <div className="esx-intro"><h1>{({ru:'Корея без языковых барьеров',en:'Korea without language barriers',ko:'언어 장벽 없는 한국',zh:'韩国生活，语言无界',uz:'Koreya til to‘siqlarisiz',kk:'Тілдік кедергісіз Корея',tr:'Dil engeli olmadan Kore',vi:'Hàn Quốc không rào cản ngôn ngữ',km:'កូរ៉េគ្មានរបាំងភាសា'})[lang]}</h1></div>
 <LanguageGrid lang={lang} choose={chooseLanguage} label={t[0]}/>
 <div className="mh-actions"><a href="/chat"><Icon name="qr"/><span>{w[1]}<small>{w[2]}</small></span><Icon name="arrow"/></a>
 <button onClick={()=>{reset();setCategory('Переводчики');setGroup(1)}}><Icon name="translate"/><span>{w[3]}<small>{w[4]}</small></span><Icon name="arrow"/></button>
 <a className="mh-directory" href="/services"><Icon name="grid"/><span>{lang==="ru" ? "Справочник" : w[17]}</span><Icon name="arrow"/></a><InstallApp lang={lang} quick /></div>
 <div className="mh-search"><LocationPicker rows={rows} lang={lang} value={city} change={v=>{setCity(v);setLimit(12)}}/><input ref={search} type="search" aria-label={w[5]} placeholder={w[5]} value={query} onChange={e=>{setQuery(e.target.value);setLimit(12)}}/></div>
 <div className="mh-quick">{quick.map((c,i)=><button key={c} aria-pressed={!!c&&category===c} onClick={()=>{setCategory(category===c?'':c);setLimit(12);if(!c){reset();const picker=document.querySelector<HTMLSelectElement>('.mh-filters > select');picker?.focus();picker?.showPicker?.()}}}><Icon name={icons[i]}/>{w[6+i]}</button>)}</div>
 <div className="mh-tabs">{groups.map((_,i)=><button key={i} aria-pressed={i===active} onClick={()=>{setGroup(i);setManualFilter(filterKey);setLimit(12);if(i===2)reset()}}>{w[12+i]}</button>)}</div>
 <div className="mh-filters">
 <select aria-label={t[10]} value={category} onChange={e=>setCategory(e.target.value)}><option value="">{t[11]}</option>{categories.map(c=><option key={c} value={c}>{label(c)}</option>)}</select>
 <button aria-label={t[7]} aria-expanded={extra} aria-pressed={extra||!!language||interpreter} onClick={()=>setExtra(!extra)}><Icon name="filter"/></button></div>
 {extra&&<section className="mh-extra"><label>{t[12]}<select value={language} onChange={e=>setLanguage(e.target.value)}><option value="">{t[13]}</option>{Object.keys(serviceLanguages).map(c=><option value={c} key={c}>{homeLanguages.find(l=>l.code===c)?.name}</option>)}</select></label><label><input type="checkbox" checked={interpreter} onChange={e=>setInterpreter(e.target.checked)}/> {t[15]}</label></section>}
 {(category||city||query||language||interpreter)&&<button type="button" className="esx-reset" onClick={reset}>{lang==='ru'?'Сбросить фильтр':t[16]}</button>}
 <div className="mh-heading"><h1>{w[12+active]}</h1>{active===1&&<SpecialistView title={w[13]} language={lang} grid={grid} controls="home-cards" toggle={()=>setGrid(v=>!v)}/>}<a href="/services">{lang==='ru'?'Справочник':w[17]} <Icon name="arrow"/></a></div>
 {status!=='ready'?<p role="status">{status==='error'?t[19]:t[18]} {status==='error'&&<button onClick={()=>location.reload()}>{t[21]}</button>}</p>:!cards.length&&<p role="status">{active===2&&!saved.length?w[21]:t[23]} </p>}
 <div id="home-cards" className="mh-list" data-portrait-grid={active===1&&grid} data-showcase={active===1} key={active}>
 {cards.slice(0,limit).map(s=>{
   const photo=companyPhotos(s)[0],v=translated(s);
   const role=cardRole(lang,specialistRole(s.description,v?.description).role);
   return <article key={s.id}><a href={serviceProfilePath(s.id)}>
   {photo?<Image unoptimized width={62} height={62} src={photo} alt=""/>:<b>{s.name.slice(0,1)}</b>}
   <div><h2>{s.name}</h2><p>{(lang==='kk'||lang==='km')?label(listingCategories(s)[0]):role||label(listingCategories(s)[0])}</p>
   <div className="mh-meta">{s.city&&<span><Icon name="pin"/>{displayLocation(cardCity(lang,s.city,v?.city))}</span>}{[...new Set(s.service_languages ?? [])].filter(c=>Object.hasOwn(flags,c)).map(c=><Image key={c} className="mh-service-flag" unoptimized src={'/flags/'+flags[c]+'.svg'} width={21} height={14} alt={languageNames.of(c)??c} title={languageNames.of(c)??c}/>)}{s.has_interpreter&&<small>{t[15]}</small>}</div></div></a>
   <ShareListing compact language={lang} data={s}/><button aria-label={w[14]+' · '+s.name} aria-pressed={saved.includes(s.id)} onClick={()=>bookmark(s.id)}><Icon name="save"/></button></article>
 })}
 </div>
 {active===1&&!grid&&Math.min(limit,cards.length)>1&&<PortraitControls id="home-cards" lang={lang} count={Math.min(limit,cards.length)}/>}
  {active===1&&cards.length>1&&(!grid||limit<cards.length)&&<ShowSpecialists lang={lang} controls="home-cards" expand={()=>{setGrid(true);setLimit(cards.length)}}/>}
 {active!==1&&limit<cards.length&&<button className="mh-next" onClick={()=>setLimit(limit+12)}>{w[18]}</button>}
 <MapIntro language={lang} />
 <a href={insuranceURL(lang)} target="_blank" rel="noopener noreferrer" style={{display:'block',textAlign:'center',padding:'16px 0',textDecoration:'underline'}}>{lang==='ru'?'Страховка в Южной Корее':insuranceNames[lang]}</a>
 <MobileNavigation lang={lang} active={active} onGroup={index=>{reset();setGroup(index);window.scrollTo(0,0)}} onSearch={()=>{window.scrollTo(0,0);search.current?.focus()}}/>
 </main>
}
