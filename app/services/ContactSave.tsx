'use client';
import ShareListing from './ShareListing';
import {useId,useRef,useState} from 'react';
import {QRCodeSVG} from 'qrcode.react';
import ContactIcon from './ContactIcon';
import {companyPhones} from '@/lib/service-media';
import {card} from '@/lib/contact-vcard';
import type {ServiceListing} from '@/lib/service-directory';
import type {InterfaceLanguage} from './serviceLabels';
import styles from './ContactSave.module.css';

const callLabels = {ru:'Позвонить',ko:'전화하기',en:'Call',zh:'拨打电话',uz:'Qo‘ng‘iroq qilish',tr:'Ara',vi:'Gọi điện',km:'ហៅទូរសព្ទ',kk:'Қоңырау шалу'};
const labels = {ru:'Добавить контакт',ko:'연락처 추가',en:'Add contact',zh:'添加联系人',uz:'Kontakt qo‘shish',tr:'Kişi ekle',vi:'Thêm liên hệ',km:'បន្ថែមទំនាក់ទំនង',kk:'Контакт қосу'};
export default function ContactSave({data,language}:{data:ServiceListing;language:InterfaceLanguage}){
  const dialog=useRef<HTMLDialogElement>(null);
  const id='contact'+useId().replace(/[^a-zA-Z0-9]/g,'');
  const [open,setOpen]=useState(false);
  const phone=companyPhones(data)
    .filter(p=>p.type!=='fax')
    .map(p=>p.number.replace(/[ ()-]/g,''))
    .find(number=>/^\+?\d{3,15}$/.test(number));
  const value=card(data);
  const label=labels[language];
  const href='/api/services/contact/'+encodeURIComponent(data.id)+'/contact.vcf';
  return <div className={styles.row}>
    {phone&&<a className={styles.call} href={'tel:'+phone} data-contact-id={data.id}>
      <ContactIcon kind="phone" />{callLabels[language]}
    </a>}
    <a data-contact-save={data.id} href={href}>{label}</a>
    <button data-contact-qr={data.id} type="button" aria-label={'QR · '+data.name} onClick={()=>{setOpen(true);dialog.current?.showModal()}}>QR</button>
    <ShareListing data={data} language={language} />
    <dialog ref={dialog} aria-label={data.name} onClose={()=>setOpen(false)} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close()}}>
      <button type="button" aria-label="Close" onClick={()=>dialog.current?.close()}>×</button>
      <strong>{data.name}</strong>
      {open && <><svg width="0" height="0" aria-hidden="true"><defs><linearGradient id={id} x2="100%" y2="100%"><stop stopColor="#0536b4"/><stop offset="1" stopColor="#6512aa"/></linearGradient></defs></svg>
      <QRCodeSVG value={new TextEncoder().encode(value).length>320?card(data,true):value} size={320} level="H" marginSize={4} fgColor={'url(#'+id+')'} imageSettings={{src:'/esx-wordmark-color.png',width:50,height:20,excavate:true}}/></>}
      <a data-contact-save={data.id} href={href}>{label}</a>
    </dialog>
  </div>
}
