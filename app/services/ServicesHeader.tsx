'use client';
import { useMobileDirectory } from './useMobileDirectory';
import Image from 'next/image';
import AdminEntry from '@/app/admin/AdminEntry';
import DirectoryThemeToggle from './DirectoryThemeToggle';
import { flushSync } from 'react-dom';
import { useImperativeHandle, type Ref, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import useAccount from '@/app/account/useAccount';
import { accountLabels } from '@/app/account/accountLabels';
import { supabase } from '@/lib/supabase';
import {insuranceNames,insuranceURL} from './insuranceLink';
import { contactLabel, interfaceLanguages, serviceLabels, type InterfaceLanguage } from './serviceLabels';
const languageCodes = { ru: 'RU', uz: 'UZ', zh: 'CN', vi: 'VN', en: 'EN', ko: 'KR', tr: 'TR', km: 'KH', kk: 'KZ' } as const;
const flags = { ru: 'ru', uz: 'uz', zh: 'cn', vi: 'vn', en: 'gb', ko: 'kr', tr: 'tr', km:'kh', kk:'kz' } as const;
const directoryLabels: Record<InterfaceLanguage, string> = { kk:"Анықтамалық", km:"បញ្ជីសេវាកម្ម",  ru: 'Справочник', en: 'Directory', ko: '업체 안내', uz: 'Ma’lumotnoma', zh: '服务目录', vi: 'Danh bạ', tr: 'Rehber' };
const projectLabels: Record<InterfaceLanguage,string> = {
  ru:'О проекте',en:'About the project',ko:'프로젝트 소개',zh:'项目介绍',uz:'Loyiha haqida',
  vi:'Giới thiệu dự án',tr:'Proje hakkında',km:'អំពីគម្រោង',kk:'Жоба туралы'
};
const addCompanyLabels: Record<InterfaceLanguage,string> = { kk:"Компания қосу", km:"បន្ថែមក្រុមហ៊ុន", ru:'Добавить компанию',en:'Add a company',ko:'업체 등록',uz:'Kompaniya qo‘shish',zh:'添加公司',vi:'Thêm công ty',tr:'Şirket ekle'};
const signInLabels: Record<InterfaceLanguage,string> = { kk:"Кіру", km:"ចូល", ru:'Войти',en:'Sign in',ko:'로그인',uz:'Kirish',zh:'登录',vi:'Đăng nhập',tr:'Giriş yap'};
const clearSearchLabels: Record<InterfaceLanguage, string> = { kk:"Іздеуді тазарту", km:"សម្អាតការស្វែងរក",  ru: 'Сбросить поиск', en: 'Clear search', ko: '검색 초기화', uz: 'Qidiruvni tozalash', zh: '清除搜索', vi: 'Xóa tìm kiếm', tr: 'Aramayı temizle' };
export default function ServicesHeader({ language, chooseLanguage, showDirectory = false, directoryHeading = false, search }: { search?: { revealRef?: Ref<() => void>; location?: ReactNode; value: string; onChange: (value: string) => void; label: string; filterLabel: string; filterCount: number; renderFilters: (close: () => void) => ReactNode }; directoryHeading?: boolean; showDirectory?: boolean; language: InterfaceLanguage; chooseLanguage: (value: InterfaceLanguage) => void }) {
  const t = serviceLabels[language];
  const authLabels = language === 'uz' ? { signOut: 'Chiqish', signOutError: 'Chiqib bo‘lmadi. Qayta urinib ko‘ring.' } : accountLabels[language];
  const { user, ready } = useAccount();
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState(false);
  const signOutLock = useRef(false);
  async function signOut() {
    if (signOutLock.current) return;
    signOutLock.current = true; setSigningOut(true); setSignOutError(false);
    try {
      try {
        if ('serviceWorker' in navigator) {
          const registration = await navigator.serviceWorker.getRegistration('/');
          const subscription = await registration?.pushManager?.getSubscription();
          if (subscription) { await subscription.unsubscribe(); await supabase.from('esx_push_subscriptions').delete().eq('endpoint', subscription.endpoint); }
        }
      } catch {}
      const { error } = await supabase.auth.signOut();
      if (error) setSignOutError(true);
    } catch { setSignOutError(true); }
    finally { signOutLock.current = false; setSigningOut(false); }
  }
  const mobile = useMobileDirectory();
  const [menuOpen,setMenuOpen]=useState(false);
  const menuId=useId();
  const headerRef=useRef<HTMLElement>(null);
  const languagePickerRef = useRef<HTMLDetailsElement>(null);
  const [headerFiltersOpen, setHeaderFiltersOpen] = useState(false);
  const headerFilterButton = useRef<HTMLButtonElement>(null);
  const headerFiltersId = useId();
  const [searchOpen, setSearchOpen] = useState(false);
  const searchId = useId();
  const searchInput = useRef<HTMLInputElement>(null);
  const [searchHidden, setSearchHidden] = useState(false);
  const mobileSearch = mobile && Boolean(search);
  useImperativeHandle(search?.revealRef, () => () => {
    // Focus during the tap so mobile browsers can open the keyboard.
    flushSync(() => {
      setMenuOpen(false);
      setSearchHidden(false);
    });
    searchInput.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    if (!mobileSearch) return;
    let previous = window.scrollY;
    const onScroll = () => {
      const y = Math.max(0, window.scrollY);
      if (y <= 4) setSearchHidden(false);
      else if (y > 56 && y > previous && !headerFiltersOpen && !menuOpen) {
        setSearchHidden(true);
      }
      previous = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [mobileSearch, headerFiltersOpen, menuOpen]);
  const searchButton = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (searchOpen) searchInput.current?.focus({ preventScroll: true }); }, [searchOpen]);
  useEffect(() => {
    if (!searchOpen && !(mobile && headerFiltersOpen)) return;
    const close = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) { setSearchOpen(false); setHeaderFiltersOpen(false); }
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [searchOpen, mobile, headerFiltersOpen]);
  useEffect(() => {
    const closeLanguagePicker = (event: PointerEvent) => {
      const picker = languagePickerRef.current;
      if (picker?.open && event.target instanceof Node && !picker.contains(event.target)) picker.open = false;
    };
    document.addEventListener('pointerdown', closeLanguagePicker);
    return () => document.removeEventListener('pointerdown', closeLanguagePicker);
  }, []);

  const toggleRef=useRef<HTMLButtonElement>(null);
  useEffect(()=>{if(!menuOpen)return;const close=(event:PointerEvent)=>{if(!headerRef.current?.contains(event.target as Node))setMenuOpen(false);};document.addEventListener('pointerdown',close);return()=>document.removeEventListener('pointerdown',close);},[menuOpen]);
  const [compact, setCompact] = useState(true);
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const measure = () => {
      const narrow = window.innerWidth < 1360 || header.clientWidth < 1150;
      setCompact(narrow);
      if (!narrow) setMenuOpen(false);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(header);
    window.addEventListener('resize', measure);
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);
  return <><div className="services-menu-backdrop" data-compact={compact} data-open={menuOpen} aria-hidden="true" onClick={()=>{setMenuOpen(false);toggleRef.current?.focus();}} /><header ref={headerRef} data-compact={compact} style={{flexWrap:"nowrap"}} className="services-top services-glass-header" data-directory-heading={directoryHeading} data-menu-open={menuOpen} onKeyDown={event=>{if(event.key==='Escape' && menuOpen){setMenuOpen(false);toggleRef.current?.focus();}}}><div className="services-brand-controls"><Link className="services-brand" href="/" aria-label={"ESX — " + t[2]}><i className="esx-wordmark"><Image src="/esx-wordmark-color.png" alt="ESX" width={140} height={48} unoptimized /><Image className="esx-color-x" src="/esx-wordmark-color.png" alt="" width={140} height={48} unoptimized /></i>{!directoryHeading && <span> / {t[1]}</span>}</Link><AdminEntry language={language} compact /></div>{search && <button ref={searchButton} type="button" className="services-header-search-toggle" aria-label={search.label} aria-expanded={searchOpen} aria-controls={searchId} onClick={() => { setMenuOpen(false); setSearchOpen(value => !value); setHeaderFiltersOpen(false); }}><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg></button>}{search && search.value.length > 0 && <button type="button" className="services-header-search-toggle services-header-search-reset" aria-label={clearSearchLabels[language]} title={clearSearchLabels[language]} onClick={() => { search.onChange(''); (searchOpen ? searchInput.current : searchButton.current)?.focus({ preventScroll: true }); }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button>}<div id={menuId} className="services-header-menu"><nav aria-label={t[36]} onClick={()=>setMenuOpen(false)}><Link href="/">{t[2]}</Link>{!showDirectory && <Link href="/services/register" target="_blank" rel="noopener noreferrer">{addCompanyLabels[language]}</Link>}{showDirectory && <Link href="/services">{directoryLabels[language]}</Link>}<Link href={insuranceURL(language)} target="_blank" rel="noopener noreferrer" prefetch={false}>{insuranceNames[language]}</Link><Link href="/chat">{t[3]} ↗</Link><Link href="/about">{projectLabels[language]}</Link><Link href="/contact">{contactLabel[language]}</Link>{ready && user && !user.is_anonymous ? <button className="services-auth-action" type="button" disabled={signingOut} aria-busy={signingOut} onClick={()=>void signOut()}>{authLabels.signOut}</button> : <Link href="/account?mode=login">{signInLabels[language]}</Link>}{signOutError && <span role="alert">{authLabels.signOutError}</span>}</nav><DirectoryThemeToggle language={language} /></div><div className="services-interface-language"><span id="services-language-label">{t[0]}</span><details ref={languagePickerRef} className="services-language-picker" onKeyDown={e => { if (e.key === 'Escape') { e.stopPropagation(); e.currentTarget.open = false; e.currentTarget.querySelector('summary')?.focus(); } }}><summary aria-labelledby="services-language-label services-language-value"><Image src={'/flags/' + flags[language] + '.svg'} alt="" width={24} height={16} unoptimized /><span id="services-language-value">{interfaceLanguages.find(l => l.code === language)?.name}</span><span className="services-language-code" aria-hidden="true">{languageCodes[language]}</span><span aria-hidden="true">▾</span></summary><ul aria-labelledby="services-language-label">{interfaceLanguages.map(l => <li key={l.code}><button type="button" lang={l.code} aria-pressed={language === l.code} onClick={e => { chooseLanguage(l.code); setMenuOpen(false); const picker = e.currentTarget.closest('details'); if (picker) { picker.open = false; picker.querySelector('summary')?.focus(); } }}><Image src={'/flags/' + flags[l.code] + '.svg'} alt="" width={24} height={16} unoptimized /><span>{l.name}</span>{language === l.code && <span aria-hidden="true">✓</span>}</button></li>)}</ul></details></div><button ref={toggleRef} type="button" className="services-menu-toggle" aria-label={t[36]} aria-expanded={menuOpen} aria-controls={menuId} onClick={()=>{setMenuOpen(value=>!value);setSearchOpen(false);setHeaderFiltersOpen(false);}}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">{menuOpen?<path d="M6 6l12 12M18 6L6 18"/>:<path d="M4 6h16M4 12h16M4 18h16"/>}</svg></button>{search && <div id={searchId} className="services-header-search-panel" hidden={mobile ? searchHidden : !searchOpen} onKeyDown={event => { if(event.key === 'Escape') { setSearchOpen(false); setHeaderFiltersOpen(false); searchButton.current?.focus({preventScroll:true}); } }}><div className="services-header-search-row">{mobile && search.location}<input ref={searchInput} type="search" aria-label={search.label} placeholder={search.label} value={search.value} onChange={event => search.onChange(event.target.value)} /><button ref={headerFilterButton} type="button" className="services-filter-toggle services-search-settings" aria-label={search.filterLabel} title={search.filterLabel} aria-expanded={headerFiltersOpen} aria-controls={headerFiltersId} onClick={() => setHeaderFiltersOpen(value => !value)}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="3" fill="currentColor"/><circle cx="15" cy="17" r="3" fill="currentColor"/></svg>{search.filterCount > 0 && <span className="services-filter-count">{search.filterCount}</span>}</button></div>{headerFiltersOpen && <section id={headerFiltersId} className="services-filters services-compact-filters services-header-filters" aria-label={search.filterLabel}><div className="services-filter-options">{search.renderFilters(() => { setHeaderFiltersOpen(false); headerFilterButton.current?.focus({ preventScroll: true }); })}</div></section>}</div>}</header></>;
}
