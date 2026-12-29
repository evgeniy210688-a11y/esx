import {specialistDisplayRole} from '@/lib/specialist-role';
import {preparedTranslations,translationKey} from '@/lib/service-translations';
import Link from 'next/link';
import Image from 'next/image';
import {siteOrigin, publicPageMetadata} from '@/lib/site-seo';
import {serviceProfilePath} from '@/lib/service-profile-path';
import {companyPhotos} from '@/lib/service-media';
import {isPersonalListing,type ServiceListing} from '@/lib/service-directory';
import {guidePath, guides, languages, languageNames, topics, ui, vocabulary, type Lang, type Topic} from './content';
import DirectoryFooter from '../DirectoryFooter';
import GuideTop from './GuideTop';
import GuideEntrance from './GuideEntrance';
import InsuranceBackdrop from './InsuranceBackdrop';
import InsuranceBenefits from './InsuranceBenefits';
import InsuranceCases from './InsuranceCases';
import CreditArticle from './CreditArticle';
import Advisors from './Advisors';
import styles from './guide.module.css';

import InsuranceArticle,{articles} from './InsuranceArticle';
const sources = {
 dental:['NHIS · 치과임플란트','https://www.nhis.or.kr/static/html/wbma/c/wbmac0221.html'],
 nhis:['NHIS · 외국인','https://www.nhis.or.kr/english/wbheaa02900m01.do'],
 benefits:['NHIS · Insurance benefits','https://www.nhis.or.kr/english/wbheaa02600m01.do'],
 terms:['Easy Law · 보험가입 시 확인사항','https://m.easylaw.go.kr/MOB/CsmInfoRetrieve.laf?ccfNo=2&cciNo=1&cnpClsNo=2&csmSeq=2588'],
 car:['Easy Law · 자동차보험','https://m.easylaw.go.kr/MOB/CsmInfoRetrieve.laf?ccfNo=1&cciNo=1&cnpClsNo=3&csmSeq=675']
};
const art={overview:0,medical:1,foreigners:10,'russian-agents':2,car:11,children:5,dental:0,cancer:4};
const matchers = {
 dental:/стоматолог|зубн|зубов|치아보험|치과보험|dental|牙齿保险/i,
 medical:/медицин|здоров|лечени|의료|건강/i,
 foreigners:/иностран|мигрант|외국인/i,
 car:/автострах|автомобил|машин[ыу]|자동차/i,
 children:/детей|детск|реб[её]н|어린이/i,
 cancer:/онкол|рака(?:[^а-яё]|$)|раковых|암보험/i
};
export function insuranceMetadata(lang:Lang,topic:Topic){
 const [title,summary]=guides[lang][topic];
 const path=guidePath(lang,topic);
 const alternates=Object.fromEntries(languages.map(l=>[l,siteOrigin+guidePath(l,topic)]));
 const searchTitle=lang==='ru'&&topic==='overview'?'Страховка в Южной Корее — виды страхования и консультации':title;
 return {...publicPageMetadata(path,searchTitle+' | ESX',summary),alternates:{canonical:siteOrigin+path,languages:{...alternates,'x-default':alternates.ru}}};
}

export default function Guide({lang,topic,listings}:{lang:Lang;topic:Topic;listings:ServiceListing[]}){
 const [title,summary,q1,a1,q2,a2]=guides[lang][topic];
 const t=ui[lang],url=siteOrigin+guidePath(lang,topic);
 const people=listings.filter(isPersonalListing).filter(x=>topic==='overview'||(topic==='russian-agents'?x.service_languages.includes('ru'):matchers[topic].test(x.description)))
   .sort((a,b)=>Number(b.service_languages.includes(lang))-Number(a.service_languages.includes(lang)))
   .map(x=>({id:x.id,role:specialistDisplayRole(x,lang,preparedTranslations[translationKey(lang,x)]),name:x.name,city:x.city,langs:x.service_languages,href:serviceProfilePath(x.id),photo:companyPhotos(x)[0] || ''}));
 const refs=topic==='dental'?[sources.dental,sources.terms]:topic==='car'?[sources.car,sources.terms]:topic==='medical'?[sources.benefits,sources.terms]:topic==='russian-agents'||topic==='cancer'?[sources.terms]:[sources.nhis,sources.terms];
 const schema={'@context':'https://schema.org','@type':'CollectionPage',name:title,description:summary,url,inLanguage:lang,
   mainEntity:{'@type':'ItemList',numberOfItems:people.length,itemListElement:people.map((p,i)=>({'@type':'ListItem',position:i+1,name:p.name,url:siteOrigin+p.href}))}};
 const index=art[topic];
 const questions=[[q1,a1],[q2,a2]];
 if(lang==='ru' && articles[topic]) questions.push(articles[topic].question);
 return <><main lang={lang} className={styles.page}>
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,'\\u003c')}}/>
  <GuideEntrance key={lang+topic}/><InsuranceBackdrop lang={lang}/><div className={styles.wrap}>
    <header><Link href="/" aria-label="ESX"><Image unoptimized src="/esx-wordmark-color.png" alt="ESX" width={94} height={38}/></Link>
      <nav>{languages.map(l=><Link key={l} lang={l} aria-label={languageNames[l]} hrefLang={l} prefetch={false} aria-current={l===lang?'page':undefined} href={guidePath(l,topic)}><Image unoptimized src={'/flags/'+({ru:'ru',ko:'kr',en:'gb',zh:'cn'})[l]+'.svg'} alt="" width={20} height={14}/>{l==='ko'?'KR':l.toUpperCase()}</Link>)}</nav>
    </header>
    <nav className={styles.crumb}><Link href={'/'+lang+'/services'}>← {t[0]}</Link> / <Link href={guidePath(lang,'overview')}>{t[1]}</Link></nav>
    <section className={styles.hero}>
      <div><h1>{title}</h1><p>{summary}</p><a href="#advisors">{t[5]} ↓</a></div>
      <div aria-hidden="true" className={styles.art}><div style={topic==='dental'?{background:'url(/services/insurance-tooth.webp) center / 70% auto no-repeat'}:{backgroundPosition:(index%4*100/3)+'% '+Math.floor(index/4)*50+'%'}}/></div>
    </section>
    {lang==='ru'&&<InsuranceArticle topic={topic}/>}
    <h2>{t[2]}</h2>
    <nav className={styles.topics}>{topics.filter(k=>k!==topic).map((k,i)=><Link href={guidePath(lang,k)} prefetch={false} key={k}><small>0{i+1}</small>{guides[lang][k][0]}<span>↗</span></Link>)}</nav>
    {topic==='overview'&&<><InsuranceBenefits lang={lang}/><InsuranceCases lang={lang}/><CreditArticle lang={lang}/></>}
    <section id="faq" className={styles.qa}><h2>{t[3]}</h2>{questions.map(([q,a])=><div key={q}><h3>{q}</h3><p>{a}</p></div>)}
    <dl className={styles.terms}>{vocabulary[topic].map(([term,...definitions])=><div key={term}><dt lang="ko">{term}</dt><dd>{definitions[languages.indexOf(lang)]}</dd></div>)}</dl>
    <p>{t[8]}</p><footer>{t[4]} · {refs.map(([label,href])=><a key={href} href={href} target="_blank" rel="noopener noreferrer">{label} ↗</a>)}</footer></section>
    <section id="advisors">
    <Advisors lang={lang} people={people}/>
    {topic!=='overview'&&<Link className={styles.all} href={guidePath(lang,'overview')+'#advisors'}>{t[10]} →</Link>}</section>
  </div>
 </main><DirectoryFooter language={lang}/><GuideTop lang={lang}/></>
}
