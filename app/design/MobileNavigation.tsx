'use client';
import { useRef } from 'react';
import { homeLabels, type HomeLanguage } from './homeLanguages';
import './mobile-navigation.css';
import {insuranceNames,insuranceURL} from '../services/insuranceLink';
import InstallApp from './InstallApp';
import { contactLabel } from '../services/serviceLabels';
export const words = {
 kk:'Кореядағы қызметтер|QR-чат|Аудармасы бар чат|Аударма|Маман табу|Компания немесе маман іздеу|Медицина|Заңгер|Көлік|Баспана|Сұлулық|Барлығы|Компаниялар|Мамандар|Таңдаулы|Іздеу|Тағы|Анықтамалық|Тағы көрсету|Профиль|QR сканерлеу|Сақтау үшін бетбелгіні басыңыз|Корея туралы',
 km:'សេវាកម្មនៅកូរ៉េ|ជជែក QR|ជជែកជាមួយការបកប្រែ|អ្នកបកប្រែ|ស្វែងរកអ្នកជំនាញ|ស្វែងរកក្រុមហ៊ុន ឬអ្នកជំនាញ|សុខភាព|ច្បាប់|រថយន្ត|លំនៅឋាន|សម្រស់|ទាំងអស់|ក្រុមហ៊ុន|អ្នកជំនាញ|ចំណូលចិត្ត|ស្វែងរក|ផ្សេងទៀត|បញ្ជីសេវា|បង្ហាញបន្ថែម|ប្រវត្តិរូប|ស្កេន QR|ចុចសញ្ញាចំណាំដើម្បីរក្សាទុក|អំពីកូរ៉េ',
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
export function Icon({name}:{name:keyof typeof paths}) {
 return <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>;
}

export default function MobileNavigation({lang,active,onGroup,onSearch}:{lang:HomeLanguage;active?:number;onGroup?:(index:number)=>void;onSearch:()=>void}) {
 const menu=useRef<HTMLDialogElement>(null);
 const w=words[lang].split('|'),t=homeLabels[lang];
 return <div className="esx-mobile-nav">
 <nav><button onClick={()=>onGroup ? onGroup(0) : window.location.assign('/')} aria-pressed={active!==undefined && active!==2}><Icon name="home"/>{t[2]}</button><button onClick={onSearch}><Icon name="search"/>{w[15]}</button><a href="/scan" aria-label={w[20]}><Icon name="qr"/></a><button aria-pressed={active===2} onClick={()=>onGroup ? onGroup(2) : window.location.assign('/?saved=1')}><Icon name="save"/>{w[14]}</button><button onClick={()=>menu.current?.showModal()}><Icon name="more"/>{w[16]}</button></nav>
 <dialog aria-label={w[16]} ref={menu} onClick={e=>{if(e.target===menu.current)menu.current.close()}}><button onClick={()=>menu.current?.close()}>×</button><a href="/services">{lang==="ru" ? "Справочник" : w[17]}</a><a href={insuranceURL(lang)} target="_blank" rel="noopener noreferrer">{insuranceNames[lang]}</a><a href="/account">{w[19]}</a><a href="/korea">{w[22]}</a><a href="/contact">{contactLabel[lang]}</a><InstallApp lang={lang}/></dialog>
 </div>
}
