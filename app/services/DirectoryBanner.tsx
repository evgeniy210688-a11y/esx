import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { serviceProfilePath } from '@/lib/service-profile-path';
import type { InterfaceLanguage } from './serviceLabels';
import styles from './DirectoryBanner.module.css';

const mikhailId = '896c7112-bb0a-4feb-8696-8e8323ea056c';
const titles: Record<InterfaceLanguage, string> = {
  ru: 'Михаил Ким — ведущий мероприятий. Свадьбы и юбилеи в Южной Корее',
  en: 'Mikhail Kim — wedding and event host in South Korea',
  ko: '미하일 김 — 한국 결혼식 및 행사 사회자',
  zh: '金米哈伊尔 — 韩国婚礼及活动主持人',
  uz: 'Mixail Kim — Janubiy Koreyada to‘y va tadbirlar boshlovchisi',
  vi: 'Mikhail Kim — MC đám cưới và sự kiện tại Hàn Quốc',
  tr: 'Mikhail Kim — Güney Kore’de düğün ve etkinlik sunucusu',
  km: 'Mikhail Kim — ពិធីករអាពាហ៍ពិពាហ៍ និងកម្មវិធីនៅកូរ៉េខាងត្បូង',
  kk: 'Михаил Ким — Оңтүстік Кореядағы той және іс-шара жүргізушісі',
};


const banners = [
  { id: mikhailId, name: 'Михаил Ким', file: 'mikhail-kim-banner', background: 'linear-gradient(90deg,#030610 45%,#412615)' },
  { id: 'cca69f4f-9497-4df7-88aa-3783e0a285a3', name: 'ACCENT WORLD PARTNER', file: 'accent-world-partner', background: 'linear-gradient(90deg,#fff2df 35%,#002961 65%)' },
  { id: 'b023b35a-c7a1-4b07-ac19-35a391f3b32e', name: 'Billiard Club Korea', file: 'billiard-club-korea', background: '#03250d' },
  { id: '58df8c48-314e-475f-aca1-734830cf5dba', name: 'Don Buton', file: 'don-buton-fresh', background: 'linear-gradient(90deg,#bec7a5 40%,#714435)' },
];

export default function DirectoryBanner({ language }: { language: InterfaceLanguage }) {

  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setActive(index => (index + 1) % banners.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [paused]);

  const current = banners[active];
  return (
    <Link className={styles.banner} href={serviceProfilePath(current.id)} prefetch={false}
      aria-label={current.id === mikhailId ? titles[language] : current.name}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
      onPointerDown={() => setPaused(true)} onPointerCancel={() => setPaused(false)}
      onPointerUp={() => setPaused(false)}>
      {banners.map((banner, index) => (
        <span key={banner.id} className={styles.layer} style={{ background: banner.background }}
          data-portrait={banner.id === mikhailId} data-active={index === active} aria-hidden="true">
          <Image src={'/services/' + banner.file + '.png'} alt="" fill sizes="calc(100vw - 32px)" loading="eager" draggable={false} />
        </span>
      ))}
    </Link>
  );
}
