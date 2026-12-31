import styles from './MapIntro.module.css';

const copy: Record<string, [string,string]> = {
  ru: ['Что рядом?', 'Найдите компании, Daiso и входы в метро на 3D-карте Кореи.'],
  en: ['What’s nearby?', 'Find businesses, Daiso stores and subway entrances on a 3D map of Korea.'],
  ko: ['주변에 뭐가 있을까요?', '한국 3D 지도에서 업체, 다이소 매장, 지하철 출입구를 찾아보세요.'],
  zh: ['附近有什么？', '在韩国 3D 地图上查找商家、Daiso 门店和地铁出入口。'],
  vi: ['Gần đây có gì?', 'Tìm doanh nghiệp, cửa hàng Daiso và lối vào tàu điện trên bản đồ 3D Hàn Quốc.'],
  uz: ['Yaqinda nima bor?', 'Koreyaning 3D xaritasida kompaniyalar, Daiso va metro kirish joylarini toping.'],
  kk: ['Жақын жерде не бар?', 'Кореяның 3D картасынан компанияларды, Daiso дүкендерін және метроға кіреберістерді табыңыз.'],
  tr: ['Yakında neler var?', 'Kore’nin 3D haritasında işletmeleri, Daiso mağazalarını ve metro girişlerini bulun.'],
  km: ['មានអ្វីនៅជិតអ្នក?', 'ស្វែងរកអាជីវកម្ម ហាង Daiso និងច្រកចូលរថភ្លើងក្រោមដីនៅលើផែនទី 3D នៃប្រទេសកូរ៉េ។'],
};

export default function MapIntro({language}: {language:string}) {
  const [title, description] = copy[language] ?? copy.en;
  return <a className={styles.banner} href={'/map/index.html?lang='+language} target="_blank" rel="noopener">
    <span><small>{language==='ru'?'Открыть ESX Korea Map':'ESX Korea Map'} ↗</small><strong>{title}</strong>{description}</span>
    <svg aria-hidden="true" viewBox="0 0 150 112" fill="none">
      <path d="M4 54 50 36 96 50 146 31v59l-50 19-46-14-46 17Z" fill="#cde7ff"/>
      <path d="M50 36 96 50v59L50 95Z" fill="#9cc2ff"/>
      <path d="m5 90 45-18 46 14 49-19M23 47l7 33 12 18m78-57-8 39 6 20" stroke="white" strokeWidth="5"/>
      <ellipse cx="77" cy="80" rx="17" ry="5" fill="#173d95" opacity=".34"/>
      <path d="M77 80S48 50 48 32a29 29 0 0 1 58 0c0 18-29 48-29 48Z" fill="#ff516d" stroke="white" strokeWidth="4"/>
      <circle cx="77" cy="32" r="10" fill="white"/>
    </svg>
  </a>;
}
