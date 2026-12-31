import Image from 'next/image';
import styles from './MapIntro.module.css';

const copy: Record<string, [string,string]> = {
  ru: ['Открыть карту', 'Компании, Daiso и входы в метро на 3D-карте.'],
  en: ['Open map', 'Find businesses, Daiso stores and subway entrances on a 3D map of Korea.'],
  ko: ['지도 열기', '한국 3D 지도에서 업체, 다이소 매장, 지하철 출입구를 찾아보세요.'],
  zh: ['打开地图', '在韩国 3D 地图上查找商家、Daiso 门店和地铁出入口。'],
  vi: ['Mở bản đồ', 'Tìm doanh nghiệp, cửa hàng Daiso và lối vào tàu điện trên bản đồ 3D Hàn Quốc.'],
  uz: ['Xaritani ochish', 'Koreyaning 3D xaritasida kompaniyalar, Daiso va metro kirish joylarini toping.'],
  kk: ['Картаны ашу', 'Кореяның 3D картасынан компанияларды, Daiso дүкендерін және метроға кіреберістерді табыңыз.'],
  tr: ['Haritayı aç', 'Kore’nin 3D haritasında işletmeleri, Daiso mağazalarını ve metro girişlerini bulun.'],
  km: ['បើកផែនទី', 'ស្វែងរកអាជីវកម្ម ហាង Daiso និងច្រកចូលរថភ្លើងក្រោមដីនៅលើផែនទី 3D នៃប្រទេសកូរ៉េ។'],
};

export default function MapIntro({language}: {language:string}) {
  const [action, description] = copy[language] ?? copy.en;
  return <a className={styles.banner} href={'/map/index.html?lang='+language} target="_blank" rel="noopener">
    <span className={styles.content}>
      <strong>
        <span className={styles.brand}>
          <Image unoptimized src="/esx-wordmark-color.png" alt="ESX" width={140} height={56} />
          <Image unoptimized src="/esx-wordmark-color.png" alt="" width={140} height={56} />
        </span>
        <span className={styles.mapText}>map</span>
      </strong>
      <span className={styles.description}>{description}</span>
      <span className={styles.action}>{action} <span aria-hidden="true">↗</span></span>
    </span>
    <small>OpenFreeMap · OpenMapTiles · © OpenStreetMap</small>
  </a>;
}
