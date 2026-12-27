import type {InterfaceLanguage} from '../services/serviceLabels';

const specialistViewLabels: Record<InterfaceLanguage, [string, string, string]> = { kk:["Көрініс","Тор","Карусель"], km:["ទិដ្ឋភាព","ក្រឡា","រង្វង់"],
    ru: ['Вид', 'Сетка', 'Карусель'], en: ['View', 'Grid', 'Carousel'], ko: ['보기', '그리드', '캐러셀'],
    uz: ['Ko‘rinish', 'Kataklar', 'Karusel'], zh: ['视图', '网格', '轮播'],
    vi: ['Hiển thị', 'Lưới', 'Băng chuyền'], tr: ['Görünüm', 'Izgara', 'Karusel'],
  };

export default function SpecialistView({language,title,grid,toggle,controls}:{
  language:InterfaceLanguage;title:string;grid:boolean;toggle:()=>void;controls:string;
}){
  const label = specialistViewLabels[language][grid ? 2 : 1];
  return <button type="button" className="services-specialist-view" title={label}
    aria-controls={controls} aria-label={title+' · '+label} onClick={toggle}>
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{!grid ? <><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></> : <><rect x="7" y="4" width="10" height="16" rx="2"/><path d="M3 7H1v10h2M21 7h2v10h-2"/></>}</svg></button>
}
