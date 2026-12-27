import ViktoriaCard from './ViktoriaCard';
import Image from 'next/image';
import { useRef, useState, type ReactNode } from 'react';
import type { InterfaceLanguage } from '../serviceLabels';
import { profileLabel } from '../tkhay-alina/profileCopy';
import { panelText } from './viktoriaPanels';
import { topics } from './viktoriaTopics';
import styles from './ViktoriaProfile.module.css';

type Props = {
  name: string; photo?: string; role: string; city: string; language: InterfaceLanguage;
  contacts: ReactNode; description: string; items: string[]; originals: string[];
};

const number = (i: number) => String(i + 1).padStart(2, '0');

export default function ViktoriaProfile({name,photo,role,city,language,contacts,description,items,originals}: Props) {
  const [page, setPage] = useState(0);
  const start = useRef<{x:number;y:number} | null>(null);
  const deck = useRef<HTMLElement>(null);
  const t = (s:string) => profileLabel(language,s);
  const services = items.length === originals.length ? items : originals;
  const count = services.length;
  const position = page < count ? page : 0;
  const art = topics.findIndex(topic => topic.title === originals[position]);
  const tile = Math.max(0,art);
  const prev = (position + count - 1) % count;
  const next = (position + 1) % count;
  const [intro,...more] = description.trim().split(/\n+/);
  const copy = panelText[language];
  const openTopic = (i: number) => {
    setPage(i);
    deck.current?.scrollIntoView({block:'start'});
  };
  return <div className={styles.profile}>
    <aside className={styles.family}>
      <div>
        <small>{copy[0]}</small>
        <h2>{copy[1]}</h2>
        <p>{copy[2]}</p>
      </div>
    </aside>
    <div className={styles.center}>
    <header className={styles.hero}>
      {photo && <Image src={photo} width={280} height={280} unoptimized alt={name} className={styles.photo} />}
      <div className={styles.bio}>
        <div className={styles.meta}>{role} · {city}</div>
        <h1>{name}</h1>
        <p>{intro}</p>
      </div>
      <div className={styles.links}>{contacts}</div>
    </header>
    {count > 0 && <section ref={deck} aria-label={t('Услуги')} className={styles.deck}>
      <div className={styles.bar}>
        <h2>{t('Услуги')}</h2>
        <span>{number(position)} / {count}</span>
        <button type="button" aria-label={'← ' + services[prev]} onClick={()=>setPage(prev)}>←</button>
        <button type="button" aria-label={services[next] + ' →'} onClick={()=>setPage(next)}>→</button>
      </div>
      <div className={styles.slide} tabIndex={0} aria-live="polite" aria-atomic="true"
        onKeyDown={e=>{
          if(e.key==='ArrowLeft' || e.key==='ArrowRight'){
            e.preventDefault();
            setPage(e.key==='ArrowLeft'?prev:next);
          }
        }}
        onTouchStart={e=>{start.current=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null;}}
        onTouchCancel={()=>{start.current=null;}}
        onTouchEnd={e=>{
          const point=start.current;
          start.current=null;
          if(!point || e.touches.length) return;
          const dx=e.changedTouches[0].clientX-point.x;
          if(Math.abs(dx)>40 && Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-point.y)*1.5) setPage(dx<0?next:prev);
        }}>
        <div key={position} className={styles.art} aria-hidden="true"
          style={{backgroundPosition: (tile%4)*100/3+'% '+Math.floor(tile/4)*50+'%'}}/>
        <div className={styles.text} key={'text'+position}>
          <strong>{number(position)}</strong>
          <h3>{services[position]}</h3>
          {language==='ru' && art>=0 && <p>{topics[art].question}</p>}
        </div>
      </div>
      <div className={styles.menu}>
        {services.map((title,i)=><button key={i} type="button" aria-pressed={i===position} onClick={()=>openTopic(i)}>
          <span>{number(i)}</span>{title}
        </button>)}
      </div>
    </section>}
    <ViktoriaCard language={language} contacts={contacts} />
    {more.length>0 && <section className={styles.about}><h2>{t('Описание')}</h2>
      {more.map((line,i)=><p key={i}>{line}</p>)}
    </section>}
    </div>
    <aside className={styles.guide}>
      <svg width="58" height="62" viewBox="0 0 58 62" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" aria-hidden="true">
        <path d="M29 3Q17 11 5 12v15q0 21 24 32 24-11 24-32V12Q41 11 29 3Z"/>
        <path d="M29 41 18 30c-7-9 5-16 11-8 6-8 18-1 11 8Z"/>
      </svg>
      <h2>{copy[3]}</h2>
      <p>{copy[4]}</p>
      {[6,5,11].map((topic, i)=>{
        const target = originals.indexOf(topics[topic].title);
        return target < 0 ? null : <button key={topic} type="button" aria-pressed={position===target} onClick={()=>openTopic(target)}>
          {copy[5+i]}<span aria-hidden="true">→</span>
        </button>;
      })}
      <strong>{t('Контакты')} · {name}</strong>
      <div className={styles.links}>{contacts}</div>
    </aside>
  </div>;
}
