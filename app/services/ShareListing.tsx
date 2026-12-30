'use client';
import {useState} from 'react';
import {serviceProfilePath} from '@/lib/service-profile-path';
import type {InterfaceLanguage} from './serviceLabels';
import styles from './ShareListing.module.css';

const words={
 ru:['Поделиться','Ссылка скопирована'],ko:['공유하기','링크 복사됨'],en:['Share','Link copied'],
 zh:['分享','链接已复制'],uz:['Ulashish','Havola nusxalandi'],tr:['Paylaş','Bağlantı kopyalandı'],
 vi:['Chia sẻ','Đã sao chép liên kết'],km:['ចែករំលែក','បានចម្លងតំណ'],kk:['Бөлісу','Сілтеме көшірілді']
};
export default function ShareListing({data,language,compact=false}:{
 data:{id:string;name:string};language:InterfaceLanguage;compact?:boolean
}){
 const [label,done]=words[language];
 const [copied,setCopied]=useState(false);
 const url='https://www.88esx.com'+serviceProfilePath(data.id);
 async function share(){
  if(navigator.share){
   try{await navigator.share({title:data.name,text:data.name,url});return}
   catch(e){if(e instanceof Error && e.name==='AbortError')return}
  }
  try{
   await navigator.clipboard.writeText(url);
   setCopied(true);
   setTimeout(()=>setCopied(false),2200);
  }catch{window.prompt(label,url)}
 }
 return <button type="button" className={compact?styles.icon:styles.share}
  title={label} aria-label={copied?done:label+' · '+data.name} onClick={e=>{e.stopPropagation();void share()}}>
  <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
   {copied?<path d="m4 12 5 5L20 6"/>:<path d="M12 15V2m-5 5 5-5 5 5M6 10H4v11h16V10h-2"/>}
  </svg>
  {!compact&&<span aria-live="polite">{copied?done:label}</span>}
 </button>
}
