'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useMobileDirectory } from '../services/useMobileDirectory';
import { interfaceLanguages, serviceLabels, type InterfaceLanguage } from '../services/serviceLabels';
import { isPersonalListing, listingCategories, matchesService, serviceCities, serviceLanguages, type ServiceListing } from '@/lib/service-directory';
import { companyPhotos } from '@/lib/service-media';
import { serviceProfilePath } from '@/lib/service-profile-path';
import { categoryTranslation } from '@/lib/service-category-labels';
import { preparedTranslations, translationKey } from '@/lib/service-translations';
import { specialistRole } from '@/lib/service-description';
import './mobile-home.css';

const words = {
 ru:'Услуги в Корее|QR-чат|Чат с переводом|Переводчики|Найти специалиста|Найти компанию или специалиста|Медицина|Юристы|Авто|Жильё|Красота|Все|Компании|Специалисты|Избранное|Поиск|Ещё|Каталог|Показать ещё|Профиль|Сканировать QR|Сохраните карточку с помощью закладки|О Корее',
 en:'Services in Korea|QR chat|Translated chat|Interpreters|Find an expert|Search companies, people, services|Health|Legal|Cars|Housing|Beauty|All|Companies|Specialists|Saved|Search|More|Directory|Show more|Profile|Scan QR|Bookmark a listing to save it here|Korea',
 ko:'한국 생활 서비스|QR 채팅|번역 채팅|통역사|전문가 찾기|업체, 전문가, 서비스 검색|의료|법률|자동차|부동산|미용|전체|업체|전문가|즐겨찾기|검색|더보기|서비스 목록|더 보기|프로필|QR 스캔|북마크로 관심 항목을 저장하세요|한국 소개',
 zh:'韩国生活服务|二维码聊天|翻译聊天|翻译人员|查找专家|搜索公司、专家和服务|医疗|法律|汽车|住房|美容|全部|公司|专家|收藏|搜索|更多|服务目录|加载更多|个人资料|扫描二维码|点击书签添加收藏|韩国介绍',
 uz:'Koreyada xizmatlar|QR chat|Tarjimali chat|Tarjimonlar|Mutaxassis topish|Kompaniya va xizmatlarni qidiring|Tibbiyot|Huquq|Avto|Uy-joy|Go‘zallik|Barchasi|Kompaniyalar|Mutaxassislar|Saqlangan|Qidirish|Yana|Katalog|Yana ko‘rish|Profil|QR skanerlash|Saqlash uchun xatcho‘pni bosing|Koreya',
 vi:'Dịch vụ tại Hàn Quốc|Chat QR|Trò chuyện có dịch|Phiên dịch|Tìm chuyên gia|Tìm công ty, chuyên gia, dịch vụ|Y tế|Luật|Ô tô|Nhà ở|Làm đẹp|Tất cả|Công ty|Chuyên gia|Đã lưu|Tìm kiếm|Thêm|Danh bạ|Xem thêm|Hồ sơ|Quét QR|Nhấn dấu trang để lưu|Hàn Quốc',
 tr:'Kore’de hizmetler|QR sohbet|Çevirili sohbet|Tercümanlar|Uzman bul|Şirket, uzman ve hizmet ara|Sağlık|Hukuk|Araç|Konut|Bakım|Tümü|Şirketler|Uzmanlar|Favoriler|Ara|Diğer|Rehber|Daha fazla|Profil|QR tara|Kaydetmek için yer imine dokunun|Kore'
};
const paths = {
 qr:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h3v3h4v4h-3 M14 20v1 M21 14v1',
 translate:'M2 4h13M8 2v2M4 7c2 4 5 6 9 7M12 4C11 10 6 14 2 15M12 21l5-12 5 12M14 17h6',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
 user:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M15.5 9a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M5 19q7-8 14 0',
 med:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
 law:'M12 2v19M6 21h12M3 6h18M5 6l-4 9h8L5 6M19 6l-4 9h8l-4-9',
 car:'M3 18v-7l3-6h12l3 6v7H3M3 11h18M6 14h2m8 0h2M5 18v3m14-3v3',
 home:'M2 11l10-9 10 9M5 9v12h5v-7h4v7h5V9',
 star:'M10 3Q9 11 2 12q7 1 8 9 1-8 8-9-7-1-8-9M19 2v6m-3-3h6',
 grid:'M3 3h6v6H3zM15 3h6v6h-6zM3 15h6v6H3zM15 15h6v6h-6z',
 save:'M5 3h14v18l-7-5-7 5z',more:'M3 6h18M3 12h18M3 18h18',
 filter:'M3 7h4m5 0h9M3 17h9m5 0h4M12 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M17 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 pin:'M19 10q0 5-7 12-7-7-7-12a7 7 0 1 1 14 0M14 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 arrow:'M9 5l7 7-7 7'
};
function Icon({name}:{name:keyof typeof paths}) {
 return <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>;
}
const quick = ['Медицина и клиники','Юридические услуги','Авто и мототехника','Недвижимость','Красота и уход',''];
const icons = ['med','law','car','home','star','grid'] as const;
const storage='esx-saved-services';
export default function MobileHome({children}:{children:React.ReactNode}) {
 const mobile=useMobileDirectory();
 const [classic,setClassic]=useState(false);
 const [lang,setLang]=useState<InterfaceLanguage>('ru');
 const [rows,setRows]=useState<ServiceListing[]>([]);
 const [status,setStatus]=useState('loading');
 const [saved,setSaved]=useState<string[]>([]);
 const [group,setGroup]=useState(0);
 const [category,setCategory]=useState('');
 const [city,setCity]=useState('');
 const [language,setLanguage]=useState('');
 const [interpreter,setInterpreter]=useState(false);
 const [query,setQuery]=useState('');
 const [extra,setExtra]=useState(false);
 const [limit,setLimit]=useState(12);
 const search=useRef<HTMLInputElement>(null);
 const menu=useRef<HTMLDialogElement>(null);
 useEffect(()=>{
   if(!mobile)return;
   if(new URLSearchParams(location.search).has('classic')){setClassic(true);return}
   try {
     const code=localStorage.getItem('esx-services-language');
     const found=interfaceLanguages.find(l=>l.code===code);
     if(found)setLang(found.code);
     const ids=JSON.parse(localStorage.getItem(storage)||'[]');
     if(Array.isArray(ids))setSaved(ids);
   }catch{}
   const controller=new AbortController();
   fetch('/api/services/directory?view=home',{signal:controller.signal}).then(async res=>{
     if(!res.ok)throw Error();
     const data=await res.json();
     if(!controller.signal.aborted){setRows(data);setStatus('ready')}
   }).catch(()=>{if(!controller.signal.aborted)setStatus('error')});
   return ()=>controller.abort();
 },[mobile]);
 if(!mobile||classic)return children;
 const w=words[lang].split('|'),t=serviceLabels[lang];
 const label=(c:string)=>categoryTranslation(c,lang)||c;
 const translated=(s:ServiceListing)=>preparedTranslations[translationKey(lang,s)];
 const cities=[...new Set(rows.flatMap(serviceCities).filter(Boolean))].sort();
 const categories=[...new Set(rows.flatMap(listingCategories))].sort();
 const results=rows.filter(s=>matchesService(s,{city,category,language,interpreter,query,interpreterLanguage:''},translated(s)));
 const groups=[results.filter(s=>!isPersonalListing(s)),results.filter(isPersonalListing),results.filter(s=>saved.includes(s.id))];
 const active=group!==2&&!groups[group].length&&groups[1-group].length?1-group:group;
 const cards=groups[active];
 function reset(){setCategory('');setCity('');setLanguage('');setInterpreter(false);setQuery('');setLimit(12);setExtra(false)}
 function bookmark(id:string){
   const next=saved.includes(id)?saved.filter(v=>v!==id):[...saved,id];
   setSaved(next);try{localStorage.setItem(storage,JSON.stringify(next))}catch{}
 }
 return <main className="mh" lang={lang}>
 <header><div className="mh-logo"/><strong>{w[0]}</strong><label className="mh-lang">{lang.toUpperCase()} ⌄<select aria-label={t[0]} value={lang} onChange={e=>{const code=e.target.value as InterfaceLanguage;setLang(code);try{localStorage.setItem('esx-services-language',code)}catch{}}}>{interfaceLanguages.map(l=><option key={l.code} value={l.code}>{l.name}</option>)}</select></label><a href="/account" aria-label={w[19]}><Icon name="user"/></a></header>
 <div className="mh-actions"><a href="/chat"><Icon name="qr"/><span>{w[1]}<small>{w[2]}</small></span><Icon name="arrow"/></a>
 <button onClick={()=>{reset();setCategory('Переводчики');setGroup(1)}}><Icon name="translate"/><span>{w[3]}<small>{w[4]}</small></span><Icon name="arrow"/></button></div>
 <label className="mh-search"><Icon name="search"/><input ref={search} type="search" aria-label={w[5]} placeholder={w[5]} value={query} onChange={e=>{setQuery(e.target.value);setLimit(12)}}/></label>
 <div className="mh-quick">{quick.map((c,i)=><button key={c} aria-pressed={!!c&&category===c} onClick={()=>{setCategory(category===c?'':c);setLimit(12);if(!c){reset();const picker=document.querySelector<HTMLSelectElement>('.mh-filters > select');picker?.focus();picker?.showPicker?.()}}}><Icon name={icons[i]}/>{w[6+i]}</button>)}</div>
 <div className="mh-tabs">{groups.map((_,i)=><button key={i} disabled={i!==2 && !groups[i].length && !!groups[1-i].length} aria-pressed={i===active} onClick={()=>{setGroup(i);setLimit(12);if(i===2)reset()}}>{w[12+i]}</button>)}</div>
 <div className="mh-filters">
 <label><Icon name="pin"/><select aria-label={t[8]} value={city} onChange={e=>setCity(e.target.value)}><option value="">{t[9]}</option>{cities.map(c=><option key={c}>{c}</option>)}</select></label>
 <select aria-label={t[10]} value={category} onChange={e=>setCategory(e.target.value)}><option value="">{t[11]}</option>{categories.map(c=><option key={c} value={c}>{label(c)}</option>)}</select>
 <button aria-label={t[7]} aria-expanded={extra} aria-pressed={extra||!!language||interpreter} onClick={()=>setExtra(!extra)}><Icon name="filter"/></button></div>
 {extra&&<section className="mh-extra"><label>{t[12]}<select value={language} onChange={e=>setLanguage(e.target.value)}><option value="">{t[13]}</option>{Object.keys(serviceLanguages).map(c=><option value={c} key={c}>{interfaceLanguages.find(l=>l.code===c)?.name}</option>)}</select></label><label><input type="checkbox" checked={interpreter} onChange={e=>setInterpreter(e.target.checked)}/> {t[15]}</label><button onClick={reset}>{t[16]}</button></section>}
 <div className="mh-heading"><h1>{w[12+active]}</h1><a href="/services">{w[17]} <Icon name="arrow"/></a></div>
 {status!=='ready'?<p role="status">{status==='error'?t[19]:t[18]} {status==='error'&&<button onClick={()=>location.reload()}>{t[21]}</button>}</p>:!cards.length&&<p>{active===2&&!saved.length?w[21]:t[23]} <button onClick={reset}>{t[16]}</button></p>}
 {cards.slice(0,limit).map(s=>{
   const photo=companyPhotos(s)[0],v=translated(s);
   const role=specialistRole(s.description,v?.description).role;
   return <article key={s.id}><a href={serviceProfilePath(s.id)}>
   {photo?<Image unoptimized width={62} height={62} src={photo} alt=""/>:<b>{s.name.slice(0,1)}</b>}
   <div><h2>{s.name}</h2><p>{role||label(listingCategories(s)[0])}</p>
   <div className="mh-meta">{s.city&&<span><Icon name="pin"/>{v?.city||s.city}</span>}{s.service_languages.map(c=><em key={c}>{c.toUpperCase()}</em>)}{s.has_interpreter&&<small>{t[15]}</small>}</div></div></a>
   <button aria-label={w[14]+' · '+s.name} aria-pressed={saved.includes(s.id)} onClick={()=>bookmark(s.id)}><Icon name="save"/></button></article>
 })}
 {limit<cards.length&&<button className="mh-next" onClick={()=>setLimit(limit+12)}>{w[18]}</button>}
 <nav><button onClick={()=>{reset();setGroup(0);window.scrollTo(0,0)}} aria-pressed={active!==2}><Icon name="home"/>{t[2]}</button><button onClick={()=>{window.scrollTo(0,0);search.current?.focus()}}><Icon name="search"/>{w[15]}</button><a href="/scan" aria-label={w[20]}><Icon name="qr"/></a><button aria-pressed={active===2} onClick={()=>{reset();setGroup(2);window.scrollTo(0,0)}}><Icon name="save"/>{w[14]}</button><button onClick={()=>menu.current?.showModal()}><Icon name="more"/>{w[16]}</button></nav>
 <dialog ref={menu} onClick={e=>{if(e.target===menu.current)menu.current.close()}}><button onClick={()=>menu.current?.close()}>×</button><a href="/services">{w[17]}</a><a href="/account">{w[19]}</a><a href="/korea">{w[22]}</a><a href="/?classic">ESX · {t[2]}</a></dialog>
 </main>
}
