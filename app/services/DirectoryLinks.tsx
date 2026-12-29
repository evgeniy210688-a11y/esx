import Link from 'next/link';
import {contactLabel, serviceLabels, type InterfaceLanguage} from './serviceLabels';
import {insuranceNames,insuranceURL} from './insuranceLink';

const copy={
 ru:'Справочник|О Корее|Профиль|Добавить компанию|О проекте|Обзор|Медицинское|Автострахование|Для детей|Страхование зубов',
 en:'Directory|About Korea|Profile|Add a company|About the project|Overview|Health insurance|Car insurance|For children|Dental insurance',
 ko:'생활 정보|한국 소개|프로필|업체 등록|프로젝트 소개|보험 안내|의료보험|자동차보험|어린이보험|치아보험',
 zh:'服务目录|韩国概况|个人资料|添加公司|关于项目|保险指南|医疗保险|汽车保险|儿童保险|牙齿保险',
 kk:'Анықтамалық|Корея туралы|Профиль|Компания қосу|Жоба туралы|Шолу|Медициналық|Автокөлік|Балаларға|Тіс сақтандыруы',
 uz:'Ma’lumotnoma|Koreya haqida|Profil|Kompaniya qo‘shish|Loyiha haqida|Umumiy|Tibbiy|Avtomobil|Bolalar uchun|Tish sug‘urtasi',
 tr:'Rehber|Kore hakkında|Profil|Şirket ekle|Proje hakkında|Genel bakış|Sağlık|Araç|Çocuklar için|Diş sigortası',
 vi:'Danh bạ|Về Hàn Quốc|Hồ sơ|Thêm công ty|Về dự án|Tổng quan|Y tế|Ô tô|Trẻ em|Bảo hiểm nha khoa',
 km:'បញ្ជីសេវាកម្ម|អំពីកូរ៉េ|ប្រវត្តិរូប|បន្ថែមក្រុមហ៊ុន|អំពីគម្រោង|ទិដ្ឋភាពទូទៅ|សុខភាព|រថយន្ត|កុមារ|ធានារ៉ាប់រងធ្មេញ'
};
export default function DirectoryLinks({lang,mobile}:{lang:InterfaceLanguage;mobile:boolean}){
 const [directory,korea,profile,register,about,overview,health,car,kids,dental]=copy[lang].split('|');
 const t=serviceLabels[lang];
 const base='/services/insurance/'+(['ru','ko','zh'].includes(lang)?lang:'en')+'/';
 const groups:[string,string[][]][]=[
 [directory,[[t[2],'/'],[directory,'/services'],[korea,'/korea']]],
 [insuranceNames[lang],[[overview,insuranceURL(lang)],[health,base+'medical'],[car,base+'car'],[kids,base+'children'],[dental,base+'dental']]],
 [profile,[[profile,'/account'],[register,'/services/register'],[t[3],'/chat']]],
 ['ESX',[[about,'/about'],[contactLabel[lang],'/contact']]]
 ];
 return <nav className="directory-links" aria-label={'ESX · '+directory}>{groups.map(([title,links])=>{
 const externalTab=title===insuranceNames[lang]?{target:"_blank",rel:"noopener noreferrer"}:{};
 const items=links.map(([label,path])=><Link key={path} href={path} {...externalTab} prefetch={false}>{label}</Link>);
 return mobile?<details key={title}><summary>{title}</summary>{items}</details>:<div key={title}><strong>{title}</strong>{items}</div>
 })}</nav>
}
