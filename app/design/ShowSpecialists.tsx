import type {HomeLanguage} from './homeLanguages';
import styles from './ShowSpecialists.module.css';

const labels:Record<HomeLanguage,string>={
 ru:'Показать всех специалистов',en:'Show all specialists',ko:'전문가 전체 보기',zh:'查看所有专家',
 uz:'Barcha mutaxassislarni ko‘rsatish',kk:'Барлық мамандарды көрсету',vi:'Xem tất cả chuyên gia',
 tr:'Tüm uzmanları göster',km:'បង្ហាញអ្នកជំនាញទាំងអស់'
};

export default function ShowSpecialists({lang,controls,expand}:{lang:HomeLanguage;controls:string;expand:()=>void}){
 return <button type="button" className={styles.show} aria-controls={controls} onClick={expand}>
  <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
   {[2,11].flatMap(x=>[2,11].map(y=><rect key={x+'-'+y} x={x} y={y} width="7" height="7" rx="1.5"/>))}
  </svg>
  {labels[lang]}
 </button>
}
