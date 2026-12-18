'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useMobileDirectory } from '../services/useMobileDirectory';
import { homeLanguages, type HomeLanguage } from './homeLanguages';
import MobileNavigation from './MobileNavigation';

export default function SiteMobileNavigation() {
  const pathname = usePathname();
  const mobile = useMobileDirectory();
  // Home and directory supply their own search and filtering callbacks.
  if (!mobile || pathname === '/' || /^\/(?:(?:ru|en|ko|zh)\/)?services\/?$/.test(pathname)) return null;
  return <PageNavigation key={pathname} />;
}

function PageNavigation() {
  const [lang, setLang] = useState<HomeLanguage>('ru');

  useEffect(() => {
    function syncLanguage() {
      let code = document.querySelector<HTMLElement>('body > [lang], main[lang]')?.lang;
      if (!code) {
        try { code = localStorage.getItem('esx-language') ?? undefined; } catch {}
      }
      setLang(homeLanguages.find(item => item.code === code)?.code ?? 'ru');
    }
    syncLanguage();
    const observer = new MutationObserver(syncLanguage);
    observer.observe(document.body, {attributes: true, attributeFilter: ['lang'], subtree: true});
    const pages = new MutationObserver(syncLanguage);
    pages.observe(document.body, {childList: true});
    window.addEventListener('pageshow', syncLanguage);
    return () => {
      observer.disconnect();
      pages.disconnect();
      window.removeEventListener('pageshow', syncLanguage);
    };
  }, []);

  return <div className="site-bottom-bar">
    <MobileNavigation lang={lang} onSearch={() => window.location.assign('/?search=1')} />
  </div>;
}
