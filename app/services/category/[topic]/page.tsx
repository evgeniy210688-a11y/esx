import MapIntro from '../../MapIntro';
import ShareListing from '../../ShareListing';
import Guide,{insuranceMetadata} from '../../insurance/Guide';
import Link from 'next/link';
import { connection } from 'next/server';
import { getPublishedServices } from '@/lib/service-live';
import { notFound } from 'next/navigation';
import { directoryTopics, topicListings } from '@/lib/directory-topics';
import { publicPageMetadata, siteOrigin } from '@/lib/site-seo';
import { serviceProfilePath } from '@/lib/service-profile-path';
import TopicLinks from '../../TopicLinks';

type Props = { params: Promise<{ topic: string }> };
export function generateStaticParams() { return directoryTopics.map(topic => ({ topic: topic.slug })); }
export async function generateMetadata({ params }: Props) {
  const { topic: slug } = await params;
  const topic = directoryTopics.find(item => item.slug === slug);
  if (!topic) notFound();
  if (slug==='insurance') return insuranceMetadata('ru','overview');
  return publicPageMetadata('/services/category/' + topic.slug, topic.title + ' | ESX', topic.description);
}
export default async function TopicPage({ params }: Props) {
  const { topic: slug } = await params;
  const topic = directoryTopics.find(item => item.slug === slug);
  if (!topic) notFound();
  await connection();
  const listings = topicListings(topic, await getPublishedServices());
  if (slug==="insurance") return <Guide lang="ru" topic="overview" listings={listings}/>;
  const related: Record<string, [string,string][]> = {
    'auto-moto': [['car','Как сравнить автостраховки перед покупкой машины']],
    medicine: [['medical','Возмещение расходов на лечение'],['dental','Страхование зубов и имплантов'],['children','Страховка для ребёнка']],
    interpreters: [['russian-agents','Обсудить страхование на русском языке']],
  };
  const groceries = slug === 'russian-groceries' || Boolean(topic.city);
  const path='/services/category/'+slug;
  const schema={
    '@context':'https://schema.org','@type':'CollectionPage',
    name:topic.title,url:siteOrigin+path, inLanguage:'ru',
    mainEntity:{'@type':'ItemList',itemListElement:listings.map((row,i)=>({
      '@type':'ListItem',position:i+1,name:row.name,url:siteOrigin+serviceProfilePath(row.id)
    }))}
  };
  return <main lang="ru" style={{ maxWidth: 1200, width: '100%', margin: '0 auto', padding: '32px 20px', color: '#18365c' }}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,'\\u003c')}}/>
    <nav aria-label="Навигация"><Link href="/">ESX</Link> / <Link href="/services">Справочник</Link></nav>
    <h1 style={{ fontSize: 'clamp(26px, 5vw, 40px)', margin: '24px 0', fontWeight: 700 }}>{topic.title}</h1>
    <p style={{ fontSize: 18, lineHeight: 1.7 }}>{topic.intro}</p>
    <section style={{ margin: '24px 0', padding: 20, background: '#edf4ff', borderRadius: 16 }}><h2 style={{ fontSize: 21, fontWeight: 600 }}>{topic.city ? 'Какой магазин выбрать' : 'Что уточнить перед обращением'}</h2><p style={{ lineHeight: 1.7 }}>{topic.advice}</p></section>
    {groceries && <nav aria-label="Магазины по городам" style={{display:'flex',flexWrap:'wrap',gap:10,marginBottom:20}}>
      {directoryTopics.filter(item=>item.city || item.slug==='russian-groceries').map(item=>
        <Link key={item.slug} href={'/services/category/'+item.slug} aria-current={slug===item.slug?'page':undefined}
          style={{padding:'10px 16px',borderRadius:24,background:slug===item.slug?'#174393':'#edf4ff',color:slug===item.slug?'white':'#174393'}}>
          {item.city || 'Вся Корея'}
        </Link>)}
    </nav>}
    {groceries && <MapIntro language="ru" />}
    {topic.city && <nav aria-label="Адреса магазинов" style={{display:'grid',gap:10}}>
      {listings.filter(row=>row.address).map(row=><a key={row.id} href={'#place-'+row.id}
        style={{display:'flex',flexWrap:'wrap',justifyContent:'space-between',gap:8,padding:'14px 18px',borderRadius:14,background:'#f0f4ff',color:'#174393'}}>
        <strong>{row.name}</strong><span lang="ko">{row.address} ↓</span></a>)}
    </nav>}
    <h2 style={{ fontSize: 24, margin: '24px 0' }}>{groceries ? 'Магазины и контакты' : 'Компании и специалисты'}</h2>
    <ul style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: 20, padding: 0, listStyle: 'none' }}>
      {listings.map(listing => <li id={"place-"+listing.id} key={listing.id} style={{ scrollMarginTop: 60, padding: 24, background: '#fff', border: '1px solid #d4e1f2', borderRadius: 20 }}>
        <h3 style={{ fontSize: 22, fontWeight: 600 }}><Link href={serviceProfilePath(listing.id)}>{listing.name}</Link></h3>
        <p>{topic.city || listing.city || 'Город уточняйте у специалиста'} · {listing.category}</p>
        <p style={{ lineHeight: 1.6, margin: '12px 0', whiteSpace: 'pre-line' }}>{listing.description.replace(/\*\*/g, '').slice(0, 350)}{listing.description.length > 350 ? '…' : ''}</p>
        {listing.address && <p style={{ overflowWrap: 'anywhere' }}>{listing.address}
          {groceries && <a href={'/map/index.html?lang=ru&place='+encodeURIComponent(serviceProfilePath(listing.id))} target="_blank" rel="noopener" style={{display:'block',marginTop:14,color:'#174393',fontWeight:600}}>Открыть в ESX Korea Map ↗</a>}
          {groceries && <a href={'https://map.naver.com/p/search/' + encodeURIComponent(listing.address)} target="_blank" rel="noopener noreferrer" style={{display:'block',marginTop:12,color:'#154bb5',textDecoration:'underline'}}>Показать на карте Naver</a>}</p>}
        <ShareListing data={{id:listing.id,name:listing.name}} language="ru"/> <Link href={serviceProfilePath(listing.id)} style={{ display: 'inline-block', marginTop: 16, textDecoration: 'underline' }}>{groceries ? "Контакты магазина "+listing.name : "Услуги и контакты"} →</Link>
      </li>)}
    </ul>
    {slug === 'russian-groceries' && <Link href="/services/category/russian-groceries-seoul" style={{display:'inline-block',paddingBlock:22,textDecoration:'underline'}}>Русские магазины в Сеуле на карте и их ассортимент →</Link>}
    {slug === 'russian-groceries-seoul' && <section style={{marginBlock:32,lineHeight:1.7}}>
      <h2 style={{fontSize:22,fontWeight:600}}>Как найти магазин на карте Сеула?</h2>
      <p>Нажмите «Показать на карте Naver» в карточке магазина. Если ищете вручную, скопируйте корейский адрес целиком. На улице 마른내로 несколько магазинов, поэтому сверяйте номер дома. Обозначение 1층 означает первый этаж.</p>
      <p>Чтобы уточнить наличие товара, отправьте продавцу фото и вопрос <span lang="ko">오늘 이 제품 있나요?</span> («Этот товар сегодня есть?»).</p>
      <Link href="/services/category/russian-groceries" style={{textDecoration:'underline'}}>Русские магазины в других городах Кореи →</Link>
    </section>}
    {related[slug] && <nav aria-label="Статьи о страховании" style={{display:'grid',gap:12,marginBlock:24,padding:22,background:'#edf4ff',borderRadius:18}}>
      <h2 style={{fontSize:20,fontWeight:600}}>Страхование в Южной Корее</h2>
      {related[slug].map(([key,label])=><Link key={key} href={'/services/insurance/ru/'+key} style={{textDecoration:'underline'}}>{label} →</Link>)}
    </nav>}
    <TopicLinks />
  </main>;
}
