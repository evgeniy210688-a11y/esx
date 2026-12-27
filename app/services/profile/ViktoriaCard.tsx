import type { ReactNode } from 'react';
import type { InterfaceLanguage } from '../serviceLabels';
import { cardLabels } from './viktoriaCardLabels';
import styles from './ViktoriaProfile.module.css';

const benefits = [
  ['10%', 'Покупки и топливо', 'Универмаги, гипермаркеты, онлайн-магазины и заправки из списка программы. До 10 000 баллов в месяц в каждой из четырёх категорий.'],
  ['3%', 'Образование', 'Учебные центры, онлайн-курсы и учебные материалы у партнёров. До 5 000 баллов в месяц.'],
  ['3%', 'Дом и связь', 'Автоплатежи за обслуживание дома (관리비) и мобильную связь. Общий лимит — 5 000 баллов в месяц.'],
  ['1%', 'Samsung Pay и зарубежные покупки', 'Оплата через Samsung Pay в обычных магазинах Кореи и покупки за рубежом. Без требования к расходам за прошлый месяц.'],
];

export default function ViktoriaCard({contacts,language}: {contacts: ReactNode;language: InterfaceLanguage}) {
  const l = language === 'ru' ? null : cardLabels[language];
  return <section className={styles.credit} lang={language} aria-label="Samsung Card iD ONE">
    <div className={styles.creditHead}>
      <div>
        <small>{l?.[0] ?? 'Кредитная карта'}</small>
        <h2>Samsung Card <b>iD ONE</b></h2>
        {!l && <p>Сравните бонусы со своими обычными расходами на покупки, учёбу и связь.</p>}
      </div>
      <span aria-hidden="true" className={styles.plastic}>Samsung Card<b>iD ONE</b></span>
    </div>
    <div className={styles.benefits}>
      {benefits.map(([rate,title,detail],i)=><div key={title}>
        <strong>{rate}</strong>
        <h3>{l?.[i+1] ?? title}</h3>
        {!l ? <p>{detail}</p> : i<3 && <p>{l[6]} · {i===0?'4 × 10 000':'5 000'} P</p>}
        {i<3 && <small>{l ? l[5]+' ≥' : 'Расходы за прошлый месяц от'} {i===0?'1 000 000':'500 000'} ₩</small>}
      </div>)}
    </div>
    <div className={styles.terms}>
      {l ? <>
        <h3>{l[7]} · 50 000 ₩</h3>
        <p>{l[8]}<br/>≥ 15 000 000 ₩ → −30 000 ₩<br/>≥ 25 000 000 ₩ → −50 000 ₩</p>
      </> : <>
      <h3>Годовое обслуживание — 50 000 ₩</h3>
      <p>При учитываемых расходах от 15 млн ₩ за год скидка на следующий год составит 30 000 ₩, от 25 млн ₩ — 50 000 ₩.</p>
      <p>Проценты обозначают начисление баллов Big Point. Действуют исключения. Перед оформлением проверьте условия у Samsung Card, включая комиссии и доступность беспроцентной рассрочки.</p>
      </>}
      <a href="https://card-lounge.toss.im/card/11225?filters=SAMSUNG&tab=ARTICLE" target="_blank" rel="noopener noreferrer">{l?.[9] ?? 'Условия карты на корейском'} ↗</a>
      <h3>{l?.[10] ?? 'Обсудить оформление с Викторией'}</h3>
      <p>{l ? 'Pak Viktoria' : 'Пак Виктория'} · SKYBLUE ASSET<br/>충청북도 청주시 서원구 성봉로 178</p>
      <div className={styles.links}>{contacts}</div>
    </div>
  </section>;
}
