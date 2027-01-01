'use client';
import { useState } from 'react';
import type { InterfaceLanguage } from './serviceLabels';
import ContactIcon from './ContactIcon';
import { serviceProfilePath } from '@/lib/service-profile-path';
import {trackDirectoryEvent} from '../directory-events';
import styles from './MapAddress.module.css';

const copyLabels: Record<InterfaceLanguage, [string, string]> = { kk:["Мекенжай көшірілді","Мекенжайды қолмен көшіріңіз"], km:["បានចម្លងអាសយដ្ឋាន","សូមចម្លងអាសយដ្ឋានដោយដៃ"],
ru: ['Адрес скопирован', 'Не удалось скопировать адрес. Выделите его и скопируйте вручную.'],
en: ['Address copied', 'Could not copy. Select and copy the address manually.'],
ko: ['주소가 복사되었습니다', '주소를 선택하여 직접 복사해 주세요.'],
uz: ['Manzil nusxalandi', 'Manzilni qo‘lda nusxalang.'],
zh: ['地址已复制', '请手动选择并复制地址。'],
vi: ['Đã sao chép địa chỉ', 'Vui lòng sao chép địa chỉ thủ công.'],
tr: ['Adres kopyalandı', 'Lütfen adresi elle kopyalayın.'],
};
const actions: Record<InterfaceLanguage,string> = {
  ru:'Копировать адрес', en:'Copy address', ko:'주소 복사', zh:'复制地址',
  uz:'Manzilni nusxalash', vi:'Sao chép địa chỉ', tr:'Adresi kopyala',
  kk:'Мекенжайды көшіру', km:'ចម្លងអាសយដ្ឋាន'
};

export default function MapAddress({address, language, id, listingId=id}: {address:string; language:InterfaceLanguage; id?:string; listingId?:string}) {
  const [feedback,setFeedback] = useState<{address:string; ok:boolean}>();
  const query = encodeURIComponent(address.trim());
  const place = id ? '&place='+encodeURIComponent(serviceProfilePath(id)) : '';
  async function copy(){
    try {
      await navigator.clipboard.writeText(address.trim());
      setFeedback({address,ok:true});
    } catch {
      setFeedback({address,ok:false});
      return;
    }
    if (listingId) trackDirectoryEvent('address_copy',listingId);
  }
  return <div className={styles.block}>
    <div className={styles.row}>
      <a className={styles.address} href={'/map/index.html?lang='+language+place+'&address='+query} target="esxKoreaMap" data-map-listing={listingId} title="ESX Korea Map">
        <ContactIcon kind="address" /><span>{address} ↗</span>
      </a>
      <button type="button" onClick={copy} className={styles.copy}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="3"/><path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v9a1 1 0 0 0 1 1h1"/></svg>
        {actions[language]}
      </button>
    </div>
    <div role="status" className={styles.status}>{feedback?.address===address && copyLabels[language][feedback.ok?0:1]}</div>
    <div className={'services-map-links '+styles.links}>
      <a href={'https://map.kakao.com/link/search/'+query} target="_blank" rel="noopener noreferrer">Kakao Map ↗</a>
      <a href={'https://map.naver.com/p/search/'+query} target="_blank" rel="noopener noreferrer">Naver Map ↗</a>
    </div>
  </div>;
}
