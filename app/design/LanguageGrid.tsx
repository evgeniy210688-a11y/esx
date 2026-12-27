import Image from 'next/image';
import { homeLanguages, type HomeLanguage } from './homeLanguages';
import './language-grid.css';

const flags = {uz:'uz',ru:'ru',ko:'kr',en:'gb',zh:'cn',tr:'tr',vi:'vn',km:'kh',kk:'kz'};
export default function LanguageGrid({lang,choose,label}:{lang:HomeLanguage;choose:(code:HomeLanguage)=>void;label:string}){
 return <section className="esx-languages" aria-label={label}>
  {homeLanguages.map(l=><button key={l.code} type="button" lang={l.code} aria-pressed={lang===l.code} onClick={()=>choose(l.code)}>
   <Image unoptimized src={'/flags/'+flags[l.code]+'.svg'} alt="" width={24} height={16}/>{l.name}
  </button>)}
 </section>
}
