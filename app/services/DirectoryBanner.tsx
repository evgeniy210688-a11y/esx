import { useEffect, useState, type CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { serviceProfilePath } from '@/lib/service-profile-path';
import type { InterfaceLanguage } from './serviceLabels';
import styles from './DirectoryBanner.module.css';

import { bannerCopy } from './bannerCopy';

const displayMs = 8000;
const fadeMs = 2500;

const banners = [
  { key: 'klondike', id: '1a3324a1-e69b-4048-9167-de6ed5d8c96f', name: '', file: 'billiards-banner', background: '#00160e' },
  { key: 'host', id: '896c7112-bb0a-4feb-8696-8e8323ea056c', name: '', file: 'mikhail-kim-banner', background: 'linear-gradient(90deg,#030610 45%,#412615)' },
  { key: 'visa', id: 'cca69f4f-9497-4df7-88aa-3783e0a285a3', name: 'ACCENT WORLD PARTNER', file: 'accent-world-partner', background: 'linear-gradient(90deg,#fff2df 35%,#002961 65%)' },
  { key: 'pool', id: 'b023b35a-c7a1-4b07-ac19-35a391f3b32e', name: 'Billiard Club Korea', file: 'billiard-club-korea', background: '#03250d' },
  { key: 'flowers', id: '58df8c48-314e-475f-aca1-734830cf5dba', name: 'Don Buton', file: 'don-buton-fresh', background: 'linear-gradient(90deg,#bec7a5 40%,#714435)' },
  { key: 'park', id: '992d661b-241c-4447-954c-a40616015e72', name: '', file: 'park-yekaterina-5', background: '#e4f7fd' },
  { key: 'moto', id: '85dbd8bc-acc2-4770-b138-833d27417903', name: 'Good Brother Motorcycle', file: 'vitaliy-good-brother', background: '#030a12' },
  { key: 'elina', id: '8c978832-4855-421a-8579-12ea45e63b5f', name: 'Samsung Fire & Marine Insurance', file: 'elina-banner', background: '#03286e' },
] as const;

export default function DirectoryBanner({ language }: { language: InterfaceLanguage }) {

  const [step, setStep] = useState(0);
  const active = step % banners.length;
  const previous = step === 0 ? -1 : (step - 1) % banners.length;
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const skipFade = window.matchMedia('(max-width: 720px) and (prefers-reduced-motion: reduce)');
    let timer: number;
    const advance = () => {
      setStep(value => value + 1);
      timer = window.setTimeout(advance, displayMs + (skipFade.matches ? 0 : fadeMs));
    };
    const restart = () => {
      window.clearTimeout(timer);
      if (!document.hidden) timer = window.setTimeout(advance, displayMs);
    };
    restart();
    document.addEventListener('visibilitychange', restart);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', restart);
    };
  }, [paused]);

  const current = banners[active];
  const locale = language === 'ko' || language === 'en' || language === 'zh' ? language : 'ru';
  const copy = bannerCopy[locale];
  const artwork = (file: string) => (
    <Image src={'/services/' + file + (file === 'billiards-banner' ? '.webp' : '.png')} alt="" fill sizes="(min-width: 782px) 750px, calc(100vw - 32px)" loading="eager" draggable={false} />
  );
  return (
    <Link data-banner-id={current.id} className={styles.banner} href={serviceProfilePath(current.id)} prefetch={false}
      style={{ '--fade-duration': fadeMs + 'ms' } as CSSProperties}
      lang={locale} aria-label={[current.name, ...copy[current.key]].filter(Boolean).join(' · ')}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
      onPointerDown={() => setPaused(true)} onPointerCancel={() => setPaused(false)}
      onPointerUp={() => setPaused(false)}>
      {banners.map((banner, index) => (
        <span key={banner.id} className={styles.layer} style={{ background: banner.background }}
          data-portrait={banner.key === 'host' || banner.key === 'park' || banner.key === 'moto' || banner.key === 'elina'} data-active={index === active} data-previous={index === previous} aria-hidden="true">
          {(banner.key === 'elina' || banner.key === 'park') && (
            <span className={styles.edge}>{artwork(banner.file)}</span>
          )}
          {artwork(banner.file)}
          {banner.key === 'klondike' && (
            <span className={styles.clubLogo}>
              <Image src="/service-snapshot/0212e4ba7088ec9dfb1334792e1423100b354ae51afca07a64af4680a896abe8.jpg" alt="" fill sizes="180px" draggable={false} />
            </span>
          )}
          {(banner.key === 'klondike' || locale !== 'ru' || banner.key === 'park' || banner.key === 'moto') && (
            <span className={styles.copy} data-campaign={banner.key}>
              {copy[banner.key].map(line => <span key={line}>{line}</span>)}
            </span>
          )}
        </span>
      ))}
    </Link>
  );
}
