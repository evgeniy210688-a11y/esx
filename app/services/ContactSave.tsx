'use client';
import {useId,useRef,useState} from 'react';
import {QRCodeSVG} from 'qrcode.react';
import {companyPhones} from '@/lib/service-media';
import {serviceProfilePath} from '@/lib/service-profile-path';
import type {ServiceListing} from '@/lib/service-directory';
import type {InterfaceLanguage} from './serviceLabels';
import styles from './ContactSave.module.css';

const labels = {ru:'Добавить контакт',ko:'연락처 추가',en:'Add contact',zh:'添加联系人',uz:'Kontakt qo‘shish',tr:'Kişi ekle',vi:'Thêm liên hệ',km:'បន្ថែមទំនាក់ទំនង',kk:'Контакт қосу'};
function clean(s:string){
  return s.replace(/\\/g,'\\\\').replace(/\r\n?|\n/g,'\\n').replace(/[,;]/g,'\\$&');
}
function card(data:ServiceListing, compact=false){
  const name=clean(data.name);
  const phones=companyPhones(data).filter(p=>p.type!=='fax');
  return ['BEGIN:VCARD','VERSION:3.0','N:'+name+';;;;','FN:'+name,
    data.represented_company && !compact ? 'ORG:'+clean(data.represented_company) : '',
    ...(compact?phones.slice(0,1):phones).map(p=>'TEL;TYPE='+(p.type==='mobile'?'CELL':'WORK')+':'+clean(p.number)),
    data.email && (!compact||!phones.length)?'EMAIL:'+clean(data.email):'',
    data.address && !compact?'ADR;TYPE=WORK:;;'+clean(data.address)+';;;;':'',
    'URL:https://www.88esx.com'+serviceProfilePath(data.id),'END:VCARD'].filter(Boolean).join('\r\n')+'\r\n';
}
export default function ContactSave({data,language}:{data:ServiceListing;language:InterfaceLanguage}){
  const dialog=useRef<HTMLDialogElement>(null);
  const id='contact'+useId().replace(/[^a-zA-Z0-9]/g,'');
  const [open,setOpen]=useState(false);
  const value=card(data);
  const label=labels[language];
  return <div className={styles.row}>
    <a download={data.name.replace(/[\\/:*?"<>|]/g,'-')+'.vcf'} href={'data:text/vcard;charset=utf-8,'+encodeURIComponent(value)}>{label}</a>
    <button type="button" aria-label={'QR · '+data.name} onClick={()=>{setOpen(true);dialog.current?.showModal()}}>QR</button>
    <dialog ref={dialog} aria-label={data.name} onClose={()=>setOpen(false)} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close()}}>
      <button type="button" aria-label="Close" onClick={()=>dialog.current?.close()}>×</button>
      <strong>{data.name}</strong>
      {open && <><svg width="0" height="0" aria-hidden="true"><defs><linearGradient id={id} x2="100%" y2="100%"><stop stopColor="#0536b4"/><stop offset="1" stopColor="#6512aa"/></linearGradient></defs></svg>
      <QRCodeSVG value={new TextEncoder().encode(value).length>320?card(data,true):value} size={320} level="H" marginSize={4} fgColor={'url(#'+id+')'} imageSettings={{src:'/esx-wordmark-color.png',width:50,height:20,excavate:true}}/></>}
      <a download={data.name.replace(/[\\/:*?"<>|]/g,'-')+'.vcf'} href={'data:text/vcard;charset=utf-8,'+encodeURIComponent(value)}>{label}</a>
    </dialog>
  </div>
}
