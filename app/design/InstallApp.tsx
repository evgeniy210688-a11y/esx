'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { InterfaceLanguage } from '../services/serviceLabels';

type Prompt = Event & { prompt(): Promise<void> };
declare global {
  interface Window { esxInstall?: Prompt }
}

const labels = {
  ru: ['Установить приложение','Откройте сайт в Safari. Нажмите «Поделиться» → «На экран Домой» → «Добавить».','В меню Chrome ⋮ выберите «Добавить на главный экран» → «Установить».','Закрыть'],
  en: ['Install app','In Safari, tap Share → Add to Home Screen → Add.','In Chrome, choose ⋮ → Add to Home screen → Install.','Close'],
  ko: ['앱 설치','Safari에서 공유 → 홈 화면에 추가 → 추가를 누르세요.','Chrome에서 ⋮ → 홈 화면에 추가 → 설치를 선택하세요.','닫기'],
  zh: ['安装应用','在 Safari 中选择分享 → 添加到主屏幕 → 添加。','在 Chrome 中选择 ⋮ → 添加到主屏幕 → 安装。','关闭'],
  vi: ['Cài ứng dụng','Safari → Chia sẻ → Thêm vào MH chính → Thêm.','Chrome ⋮ → Thêm vào màn hình chính → Cài đặt.','Đóng'],
  uz: ['Ilovani o‘rnatish','Safari → Ulashish → Bosh ekranga qo‘shish → Qo‘shish.','Chrome ⋮ → Bosh ekranga qo‘shish → O‘rnatish.','Yopish'],
  kk: ['Қолданбаны орнату','Safari → Бөлісу → Басты экранға қосу → Қосу.','Chrome ⋮ → Басты экранға қосу → Орнату.','Жабу'],
  tr: ['Uygulamayı yükle','Safari → Paylaş → Ana Ekrana Ekle → Ekle.','Chrome ⋮ → Ana ekrana ekle → Yükle.','Kapat'],
  km: ['ដំឡើងកម្មវិធី','Safari → ចែករំលែក → បន្ថែមទៅអេក្រង់ដើម → បន្ថែម','Chrome ⋮ → បន្ថែមទៅអេក្រង់ដើម → ដំឡើង','បិទ'],
};

export default function InstallApp({lang,quick=false,directory=false}:{lang:InterfaceLanguage;quick?:boolean;directory?:boolean}) {
  const [platform,setPlatform] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const text = labels[lang];
  useEffect(()=>{
    const standalone = matchMedia('(display-mode: standalone)');
    const hide = () => setPlatform(0);
    const detect = () => {
      if (standalone.matches || ('standalone' in navigator && navigator.standalone)) return hide();
      setPlatform(/iPhone|iPad|iPod/.test(navigator.userAgent) ||
        (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1) ? 1 : 2);
    };
    detect();
    standalone.addEventListener('change',detect);
    window.addEventListener('appinstalled',hide);
    return ()=>{
      standalone.removeEventListener('change',detect);
      window.removeEventListener('appinstalled',hide);
    };
  },[]);
  if (!platform) return null;
  async function install(){
    const event = window.esxInstall;
    if(event){
      delete window.esxInstall;
      try { await event.prompt(); return; } catch {}
    }
    dialog.current?.showModal();
  }
  return <>
    <a href="#esx-install" onClick={e=>{e.preventDefault();void install()}} className={directory?"esx-install insurance-guide-link":"esx-install"} style={quick?undefined:{color:'#a9caff',fontWeight:600}}>{!quick && '↓ '}{text[0]}</a>
    {createPortal(<dialog ref={dialog} aria-label={text[0]} style={{margin:'auto',width:'min(88vw,360px)',padding:26,borderRadius:24,background:'#111c37',color:'white',lineHeight:1.55}}>
      <strong style={{fontSize:19}}>ESX · {text[0]}</strong>
      <p style={{margin:'16px 0 22px'}}>{platform===2 && !/Android/i.test(navigator.userAgent) && lang==='ru' ? 'В Chrome или Edge нажмите значок установки в адресной строке или выберите установку приложения в меню браузера.' : text[platform]}</p>
      <button type="button" onClick={()=>dialog.current?.close()} style={{width:'100%',padding:12,borderRadius:14,background:'linear-gradient(110deg,#1855dc,#6534cf)',color:'white'}}>{text[3]}</button>
    </dialog>,document.body)}
  </>;
}
