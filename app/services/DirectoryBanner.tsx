import Link from 'next/link';
import type { InterfaceLanguage } from './serviceLabels';
import styles from './DirectoryBanner.module.css';

const messages: Record<InterfaceLanguage, [string, string]> = {
  ru: ['Ваша реклама здесь', 'Как разместить'],
  en: ['Your ad here', 'How to advertise'],
  ko: ['이곳에 광고하세요', '광고 안내'],
  zh: ['在这里投放广告', '了解详情'],
  uz: ['Reklamangiz shu yerda', 'Qanday joylashtirish mumkin'],
  vi: ['Quảng cáo tại đây', 'Cách đăng quảng cáo'],
  tr: ['Reklamınız burada', 'Nasıl yayınlanır?'],
  km: ['ផ្សាយពាណិជ្ជកម្មនៅទីនេះ', 'របៀបផ្សាយពាណិជ្ជកម្ម'],
  kk: ['Жарнамаңызды осында орналастырыңыз', 'Толығырақ'],
};

export default function DirectoryBanner({ language }: { language: InterfaceLanguage }) {
  const [title, action] = messages[language];
  return (
    <Link className={styles.banner} href="/advertising" prefetch={false}>
      <svg aria-hidden="true" viewBox="0 0 80 72" fill="none" strokeLinejoin="round" strokeLinecap="round">
        <g transform="rotate(-14 40 36)">
          <path d="M16 41h11l4 20h-9z" fill="#74eaff" />
          <rect x="6" y="25" width="28" height="20" rx="8" fill="#a0f4ff" />
          <path d="M24 25Q40 24 54 11v48Q40 46 24 45Z" fill="white" />
          <path d="M54 11v48" stroke="#76eaff" strokeWidth="6" />
          <path d="m65 24 6-5m-5 16h9m-10 11 6 5" stroke="#ffb4eb" strokeWidth="4" />
        </g>
      </svg>
      <span>{title}</span>
      <span className={styles.action}>{action}<span aria-hidden="true">→</span></span>
    </Link>
  );
}
