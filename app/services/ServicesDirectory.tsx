"use client";
import MapIntro from './MapIntro';
import InstallApp from '../design/InstallApp';
import ShareListing from './ShareListing';
import { cardCity } from '@/lib/card-localization';
import ListingActions from './ListingActions';
import { useMobileDirectory } from './useMobileDirectory';
import { serviceProfilePath } from '@/lib/service-profile-path';
import { guardCarouselTouch } from '@/lib/carousel-touch';
import SocialIcon from './tkhay-alina/SocialIcon';
import ContactIcon from './ContactIcon';
import CarouselArrow from './CarouselArrow';
import { useEffect, useRef, useState } from 'react';
import { preparedTranslations, translationKey, validTranslation, displayTranslation } from '@/lib/service-translations';
import { loadServiceTranslation } from '@/lib/load-service-translation';
import { servicePreview } from '@/lib/service-preview';
import { specialistDisplayRole } from '@/lib/specialist-role';
import { categoryTranslation, displayServiceCategory } from '@/lib/service-category-labels';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { companyPhones, companyPhotos, phoneLabels } from '@/lib/service-media';
import { serviceItems, splitServiceDescription, specialistRole, cardContent } from '@/lib/service-description';
import BusinessHoursDisplay from './BusinessHoursDisplay';
import { appliancesCategory, listingCategories, serviceCategory, isPersonalListing, normalizeServiceCity, matchesService, safeServiceWebsite, serviceLanguages, interpreterLanguageOptions, type ServiceListing, type ServiceFilters } from '@/lib/service-directory';
import { useSavedServices } from './useSavedServices';
import MobileNavigation, { Icon as BookmarkIcon, words as navigationWords } from '../design/MobileNavigation';
import LocationPicker from './LocationPicker';
import './services.css';
import ServicesHeader from './ServicesHeader';
import PortraitControls from '../design/PortraitControls';
import ShowSpecialists from '../design/ShowSpecialists';
import SpecialistView from '../design/SpecialistView';
import LanguageGrid from '../design/LanguageGrid';
import DirectoryLoadingProgress from './DirectoryLoadingProgress';
import RegistrationLink from './RegistrationLink';
import './services-light.css';
import './services-soft.css';
import './services-filters.css';
import './services-mobile.css';
import ServiceFilterPicker from './ServiceFilterPicker';
import {RevealTop} from './ServicesBackToTop';
import DirectoryBanner from './DirectoryBanner';
import DirectoryFooter from './DirectoryFooter';
import DirectoryArticle from './DirectoryArticle';
import { interfaceLanguages, serviceLabels, type InterfaceLanguage } from './serviceLabels';
import { socialNetworks, validSocialLinks } from '@/lib/service-socials';
const copyLabels: Record<InterfaceLanguage, [string, string]> = { kk:["Мекенжай көшірілді","Мекенжайды қолмен көшіріңіз"], km:["បានចម្លងអាសយដ្ឋាន","សូមចម្លងអាសយដ្ឋានដោយដៃ"],
ru: ['Адрес скопирован', 'Не удалось скопировать адрес. Выделите его и скопируйте вручную.'],
en: ['Address copied', 'Could not copy. Select and copy the address manually.'],
ko: ['주소가 복사되었습니다', '주소를 선택하여 직접 복사해 주세요.'],
uz: ['Manzil nusxalandi', 'Manzilni qo‘lda nusxalang.'],
zh: ['地址已复制', '请手动选择并复制地址。'],
vi: ['Đã sao chép địa chỉ', 'Vui lòng sao chép địa chỉ thủ công.'],
tr: ['Adres kopyalandı', 'Lütfen adresi elle kopyalayın.'],
};
function SmoothDescription({ text, expanded }: { text: string; expanded: boolean }) {
  const content = useRef<HTMLParagraphElement>(null);
  const [height, setHeight] = useState<number | null>(null);
  useEffect(() => {
    const node = content.current;
    if (!node) return;
    const observer = new ResizeObserver(() => setHeight(node.getBoundingClientRect().height));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return <div className="services-description-wrap" style={{ height: expanded && height !== null ? height : '4.95em' }}><p ref={content} className="services-description">{text}</p></div>;
}
function MapAddress({ address, language }: { address: string; language: InterfaceLanguage }) {
  const [status, setStatus] = useState<'copied' | 'error' | null>(null);
  async function copyAddress() {
    try { await navigator.clipboard.writeText(address); setStatus('copied'); }
    catch { setStatus('error'); }
  }
  const query = encodeURIComponent(address.trim());
  return <><address><a className="services-map-address" href={'https://map.kakao.com/link/search/' + query} target="_blank" rel="noopener noreferrer" onClick={() => { void copyAddress(); }}><ContactIcon kind="address" />{address} ↗</a></address><div className="services-map-links"><a href={'https://map.kakao.com/link/search/' + query} target="_blank" rel="noopener noreferrer" onClick={() => { void copyAddress(); }}>Kakao Map ↗</a><a href={'https://map.naver.com/p/search/' + query} target="_blank" rel="noopener noreferrer" onClick={() => { void copyAddress(); }}>Naver Map ↗</a></div><p className="services-copy-status" role="status">{status && copyLabels[language][status === 'copied' ? 0 : 1]}</p></>;
}
const sectionLabels: Record<InterfaceLanguage, [string, string, string]> = { kk:["Сипаттама","Қызметтер","Мекенжайымыз:"], km:["ការពិពណ៌នា","សេវាកម្ម","អាសយដ្ឋាន៖"],
  ru: ['Описание', 'Услуги', 'Наш адрес:'], en: ['Description', 'Services', 'Our address:'],
  ko: ['소개', '서비스', '주소:'], uz: ['Tavsif', 'Xizmatlar', 'Bizning manzil:'],
  zh: ['介绍', '服务', '我们的地址：'], vi: ['Mô tả', 'Dịch vụ', 'Địa chỉ:'],
  tr: ['Açıklama', 'Hizmetler', 'Adresimiz:'],
};
const openPageLabels: Record<InterfaceLanguage, string> = { kk:"Бетті ашу", km:"បើកទំព័រ",  ru: 'Открыть страницу', en: 'Open page', ko: '페이지 열기', uz: 'Sahifani ochish', zh: '打开页面', vi: 'Mở trang', tr: 'Sayfayı aç' };
const branchLabels: Record<InterfaceLanguage, string> = { kk:"Филиалдар", km:"សាខា",  ru: 'Филиалы', en: 'Branches', ko: '지점', uz: 'Filiallar', zh: '分店', vi: 'Chi nhánh', tr: 'Şubeler' };
const detailLabels: Record<InterfaceLanguage, [string, string]> = { kk:["Толығырақ","Жию"], km:["មើលបន្ថែម","បង្រួម"],
  ru: ['Подробнее', 'Свернуть'], en: ['More details', 'Show less'],
  ko: ['자세히 보기', '접기'], uz: ['Batafsil', 'Yig‘ish'],
  zh: ['查看详情', '收起'], vi: ['Xem thêm', 'Thu gọn'], tr: ['Daha fazla', 'Daralt'],
};
const translationLabels: Record<InterfaceLanguage,[string,string]> = { kk:["Аударылуда…","Аударма қолжетімсіз"], km:["កំពុងបកប្រែ…","មិនអាចបកប្រែបានទេ"], ru:['Переводим карточки…','Перевод недоступен. Показан оригинал.'],en:['Translating listings…','Translation unavailable. Showing original.'],ko:['업체 정보 번역 중…','번역할 수 없어 원문을 표시합니다.'],uz:['Tarjima qilinmoqda…','Tarjima mavjud emas. Asl matn ko‘rsatilmoqda.'],zh:['正在翻译…','翻译不可用，显示原文。'],vi:['Đang dịch…','Không thể dịch. Hiển thị bản gốc.'],tr:['Çevriliyor…','Çeviri kullanılamıyor. Orijinal gösteriliyor.']};
type CardTranslation = {description:string;city:string;category:string};
const managerLabels: Record<InterfaceLanguage,string> = { kk:"Менеджер бар", km:"មានអ្នកគ្រប់គ្រង", ru:"Есть менеджер",en:"Manager available",ko:"매니저 있음",uz:"Menejer bor",zh:"有经理",vi:"Có quản lý",tr:"Yönetici mevcut"};
const directoryGroupLabels: Record<InterfaceLanguage, [string, string]> = { kk:["Мамандар","Компаниялар"], km:["អ្នកជំនាញ","ក្រុមហ៊ុន"],  ru: ['Специалисты', 'Компании'], en: ['Specialists', 'Companies'], ko: ['전문가', '업체'], uz: ['Mutaxassislar', 'Kompaniyalar'], zh: ['专业人士', '公司'], vi: ['Chuyên gia', 'Công ty'], tr: ['Uzmanlar', 'Şirketler'] };
const flags = { ru: 'ru', uz: 'uz', zh: 'cn', vi: 'vn', en: 'gb', ko: 'kr', tr: 'tr', th: 'th', mn: 'mn', kk: 'kz', ne: 'np', hi: 'in', ur: 'pk', bn: 'bd' } as const;
const searchLabels: Record<InterfaceLanguage, string> = { kk:"Не іздейсіз?", km:"តើអ្នកចង់រកអ្វី?",  ru: 'Что вам найти?', en: 'Search', ko: '검색', uz: 'Qidirish', zh: '搜索', vi: 'Tìm kiếm', tr: 'Ara' };
function isShoppingCategory(category: string): boolean {
  return /магазин|продукт|shop|grocer/i.test(category);
}
function categoryImage(category: string): string | null {
  if (category === appliancesCategory) return '/services/category-appliances.webp';
  if (/^(ремонт и строительство|renovation and construction)$/i.test(category)) return '/services/category-construction.webp';
  if (/фото|видео|photo|video/i.test(category)) return '/services/category-photo-video.png';
  if (/цветоч|цветы|флорист|flower|florist/i.test(category)) return '/services/category-flowers.png';
  if (/банки|банков|денежн.*перевод|bank|money transfer|remittance/i.test(category)) return '/services/category-banking.png';
  if (/полиграф|реклам|графическ.*дизайн|printing|advertising|graphic design/i.test(category)) return '/services/category-print-design.png';
  if (/ведущ.*мероприят|тамада|event host|master of ceremonies|emcee/i.test(category)) return '/services/category-event-host.png';
  if (/банкет|banquet|wedding hall|event hall/i.test(category)) return '/services/category-banquet.png';
  if (/бильярд|billiard|snooker|pool hall/i.test(category)) return '/services/category-billiards.png';
  if (/автосервис|ремонт авто|ремонт машин|car repair|auto repair|mechanic/i.test(category)) return '/services/category-auto-repair.webp';
  if (/юридич|юрист|адвокат|нотари|legal|lawyer|attorney|notary/i.test(category)) return '/services/category-legal.webp';
  // Specific services must win over broad words such as school or shop.
  if (/автошкол|обучение вождению|driving school|driving lesson/i.test(category)) return '/services/category-driving.webp';
  if (/ювелир|jewel/i.test(category)) return '/services/category-jewelry.webp';
  if (/стомат|dent|медицин|клиник|medic|clinic|связ|интернет|internet|communicat|красот|уход|космет|beauty|cosmetic|salon|массаж|спа|massage|\bspa\b/i.test(category)) return null;
  if (/образован|обучен|education|school/i.test(category)) return '/services/category-education.webp';
  if (/мототехник|мотодилер|автодилер|автомобил|автосервис|car rental|car dealer|auto repair/i.test(category)) return '/services/category-auto-moto.png';
  if (/недвижим|риелтор|риэлтор|real estate|realtor/i.test(category)) return '/services/category-homes.webp';
  if (/спорт|фитнес|\bsports?\b|fitness/i.test(category)) return '/services/category-fitness.webp';
  if (/переводчик|устный перевод|письменный перевод|translator|interpreter|translation/i.test(category)) return '/services/category-interpreters.webp';
  if (/страхов|insurance/i.test(category)) return '/services/category-insurance.webp';
  if (/ресторан|кафе|кофейн|restaurant|cafe|café|coffee/i.test(category)) return '/services/category-restaurants.webp';
  if (/продукт|grocer|food store|supermarket/i.test(category)) return '/services/category-groceries.webp';
  return null;
}
function categoryArt(category: string): number {
  if (!category) return 0;
  const value = category.toLocaleLowerCase();
  if (/виз|иммигра|visa|immig/.test(value)) return 1;
  if (/достав|груз|логист|переезд|deliver|logist|\bmoving\b/.test(value)) return 2;
  if (/массаж|спа|massage|\bspa\b/.test(value)) return 3;
  if (/стомат|dent/.test(value)) return 6;
  if (/медицин|клиник|medic|clinic/.test(value)) return 4;
  if (/связ|интернет|internet|communicat/.test(value)) return 5;
  if (/красот|уход|космет|beauty|cosmetic|salon/.test(value)) return 7;
  return 0;
}
const empty: ServiceFilters = { query: '', city: '', category: '', language: '', interpreter: false, interpreterLanguage: '' };
export default function ServicesDirectory({ routeLanguage, initialListings }: { routeLanguage?: 'ru' | 'ko' | 'en' | 'zh'; initialListings?: ServiceListing[] }) {
  const router = useRouter();
  const { saved: savedIds, bookmark } = useSavedServices();
  const [language, setLanguage] = useState<InterfaceLanguage>(routeLanguage ?? 'ru');
  const t = serviceLabels[language];
  useEffect(() => {
    try { const saved = localStorage.getItem('esx-language'); if (interfaceLanguages.some(l => l.code === saved)) {
      // Restore this page's saved preference after hydration.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLanguage(saved as InterfaceLanguage);
    } } catch {}
  }, [routeLanguage]);
  function chooseLanguage(value: InterfaceLanguage) {
    setLanguage(value);
    try { localStorage.setItem('esx-language', value); } catch {}
    if (value === 'ru' || value === 'ko' || value === 'en' || value === 'zh') router.push(`/${value}/services`, { scroll: false });
    else if (routeLanguage) router.push('/services', { scroll: false });
  }
  const languageName = (code: string) => new Intl.DisplayNames([language], { type: 'language' }).of(code) ?? code;
  const [groupLanguages, setGroupLanguages] = useState<{ specialists?: string; companies?: string }>({});
  const languageOptions = Object.keys(serviceLanguages).map(code => ({value: code, label: languageName(code), flag: '/flags/' + flags[code as keyof typeof flags] + '.svg'}));
  const interpreterOptions = Object.keys(interpreterLanguageOptions).map(code => ({value: code, label: languageName(code), flag: '/flags/' + flags[code as keyof typeof flags] + '.svg'}));

  const [expandedCardId, setExpandedCardId] = useState<string | null>(null);
  const expandedCard = useRef<HTMLElement>(null);
  useEffect(() => {
    if (expandedCardId === null) return;
    const closeOutside = (event: MouseEvent) => {
      if (event.target instanceof Node && !expandedCard.current?.contains(event.target)) {
        setExpandedCardId(null);
      }
    };
    document.addEventListener('click', closeOutside, true);
    return () => document.removeEventListener('click', closeOutside, true);
  }, [expandedCardId]);
  const [listings, setListings] = useState<ServiceListing[]>(initialListings ?? []);
  const [translations, setTranslations] = useState<Record<string,CardTranslation>>({});
  const [translationStatus, setTranslationStatus] = useState('');
  const [translationRetry, setTranslationRetry] = useState(0);
  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('esx-service-translations-v1') || '{}');
      if (stored && typeof stored === 'object') setTranslations(Object.fromEntries(Object.entries(stored).filter(([, value]) => validTranslation(value))) as Record<string, CardTranslation>);
    } catch { /* Storage is optional. */ }
  }, []);
  const translatedCard = (s: ServiceListing) => displayTranslation(language, preparedTranslations[translationKey(language, s)] ?? translations[translationKey(language, s)]);
  const [filters, setFilters] = useState(empty);
  const resetButtonLabels: Record<InterfaceLanguage,string> = { kk:"Тазарту", km:"សម្អាត", ru:'Сброс',en:'Reset',ko:'초기화',uz:'Tozalash',zh:'重置',vi:'Đặt lại',tr:'Sıfırla'};
  const filterButtonLabels: Record<InterfaceLanguage,string> = { kk:"Сүзгі", km:"តម្រង", ru:'Фильтр',en:'Filter',ko:'필터',uz:'Filtr',zh:'筛选',vi:'Bộ lọc',tr:'Filtre'};
  function resetFilters() {
    setGroupLanguages({});
    setFilters(empty);
    setCompanyCategories([]);
    setSpecialistCategories([]);
    setExpandedCardId(null);
    setManualFilter(null);
  }
  const activeFilterCount = [filters.city,filters.category,filters.language,filters.interpreterLanguage,filters.interpreter].filter(Boolean).length;
  const [companyCategories, setCompanyCategories] = useState<string[]>([]);
  const [specialistCategories, setSpecialistCategories] = useState<string[]>([]);
  const specialistCategoryCarousel = useRef<HTMLDivElement>(null);
  const specialistCarousel = useRef<HTMLDivElement>(null);
  const [specialistCopies, setSpecialistCopies] = useState(3);
  const [desktopView, setSpecialistView] = useState<'carousel' | 'grid'>('carousel');
  const mobile = useMobileDirectory();
  const revealSearch = useRef<() => void>(null);
  const [mobileGrid,setMobileGrid]=useState(false);
  const specialistView = mobile ? 'grid' : desktopView;
  const [companies, setCompanies] = useState(false);
  const [manualFilter, setManualFilter] = useState<string | null>(null);

  function scrollSpecialists(direction: number) {
    const track = specialistCarousel.current;
    if (!track) return;
    const card = track.querySelector<HTMLElement>('.services-card');
    track.scrollBy({ left: -direction * ((card?.getBoundingClientRect().width ?? 320) + 22), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  const categoryCarousel = useRef<HTMLDivElement>(null);
  const companyCategoryCarousel = useRef<HTMLDivElement>(null);
  const [categoryCopies, setCategoryCopies] = useState(3);
  useEffect(() => {
    const track = categoryCarousel.current;
    const region = track?.closest('.services-category-carousel');
    if (!track || !region) return;


    let pointer: number | null = null;
    let startX = 0;
    let startScroll = 0;
    let dragged = false;


    let cycleWidth = 0;
    const holdMs = 4000;
    const slideMs = 800;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer = 0;
    let frame = 0;
    const pause = () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
      timer = window.setTimeout(advance, holdMs);
    };
    let touchInput = false;
    const onTouch = () => { touchInput = true; };
    const onKey = () => { touchInput = false; };
    const nativeTouch = guardCarouselTouch(track, pause);
    const wrapPosition = (value: number) => cycleWidth > 0
      ? cycleWidth + ((value - cycleWidth) % cycleWidth + cycleWidth) % cycleWidth
      : value;
    const normalizeScroll = () => {
      if (cycleWidth <= 0 || nativeTouch.isActive()) return;
      const offset = wrapPosition(track.scrollLeft) - track.scrollLeft;
      if (Math.abs(offset) < 0.5) return;
      track.scrollLeft += offset;
      startScroll += offset;

    };
    const measure = () => {
      const groups = track.querySelectorAll<HTMLElement>('.services-category-group');
      const measured = groups.length > 1 ? groups[1].offsetLeft - groups[0].offsetLeft : 0;
      if (measured <= 0) return;
      // Keep a full viewport of repeated tiles beyond either wrap boundary.
      setCategoryCopies(Math.max(3, Math.ceil(track.clientWidth / measured) + 2));
      if (measured !== cycleWidth) {
        const relative = cycleWidth ? track.scrollLeft % cycleWidth : 0;
        cycleWidth = measured;
        track.scrollLeft = cycleWidth + relative;
        pause();
      }
    };
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    const firstGroup = track.querySelector('.services-category-group');
    if (firstGroup) observer.observe(firstGroup);
    measure();

    const resetPointer = () => {
      pointer = null;
      delete track.dataset.dragging;
      pause();
    };
    const down = (event: PointerEvent) => {
      pause();

      dragged = false;
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      pointer = event.pointerId;
      startX = event.clientX;
      startScroll = track.scrollLeft;
    };
    const move = (event: PointerEvent) => {
      if (pointer !== event.pointerId) return;
      const distance = event.clientX - startX;
      if (!dragged && Math.abs(distance) < 5) return;
      dragged = true;
      track.setPointerCapture(event.pointerId);
      track.dataset.dragging = 'true';
      const desired = startScroll - distance;
      const wrapped = wrapPosition(desired);
      startScroll += wrapped - desired;
      track.scrollLeft = wrapped;
      event.preventDefault();
    };
    const end = (event: PointerEvent) => {
      if (pointer !== event.pointerId) return;
      resetPointer();
      if (track.hasPointerCapture(event.pointerId)) track.releasePointerCapture(event.pointerId);
    };
    const click = (event: MouseEvent) => {
      if (dragged && event.detail !== 0) { event.preventDefault(); event.stopPropagation(); dragged = false; }
    };
    const blocked = () => document.hidden || nativeTouch.isActive()
      || track.dataset.arrowHeld || pointer !== null || (!touchInput && region.querySelector(':focus-visible'));
    function advance() {
      if (!track || !firstGroup || !cycleWidth || blocked()) return pause();
      normalizeScroll();
      const start = track.scrollLeft;
      const step = cycleWidth / firstGroup.childElementCount;
      if (!Number.isFinite(step)) return pause();
      // Settle on a tile boundary even after a partial swipe.
      const distance = (Math.round(start / step) + 1) * step - start;
      if (reducedMotion.matches) {
        track.scrollLeft = wrapPosition(start + distance);
        return pause();
      }
      const began = performance.now();
      const slide = (now: number) => {
        if (blocked()) return pause();
        const progress = Math.min(1, Math.max(0, (now - began) / slideMs));
        track.scrollLeft = wrapPosition(start + distance * (1 - Math.cos(Math.PI * progress)) / 2);
        if (progress < 1) frame = requestAnimationFrame(slide);
        else pause();
      };
      frame = requestAnimationFrame(slide);
    }
    document.addEventListener('visibilitychange', pause);
    window.addEventListener('blur', resetPointer);
    region.addEventListener('touchstart', onTouch, { passive: true });
    region.addEventListener('keydown', onKey);
    region.addEventListener('pointerenter', pause);
    region.addEventListener('focusout', pause);
    region.addEventListener('pointerdown', pause);
    track.addEventListener('scroll', normalizeScroll, { passive: true });
    track.addEventListener('pointerdown', down);
    track.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end, true);
    window.addEventListener('pointercancel', end, true);
    track.addEventListener('lostpointercapture', end);
    track.addEventListener('click', click, true);
    track.addEventListener('wheel', pause, { passive: true });
    pause();
    return () => {
      document.removeEventListener('visibilitychange', pause);
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
      nativeTouch.dispose();
      observer.disconnect();
      track.removeEventListener('scroll', normalizeScroll);

      window.removeEventListener('blur', resetPointer);
      region.removeEventListener('touchstart', onTouch);
      region.removeEventListener('keydown', onKey);
      region.removeEventListener('pointerenter', pause);
      region.removeEventListener('focusout', pause);
      region.removeEventListener('pointerdown', pause);
      track.removeEventListener('pointerdown', down);
      track.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end, true);
      window.removeEventListener('pointercancel', end, true);
      track.removeEventListener('lostpointercapture', end);
      track.removeEventListener('click', click, true);
      track.removeEventListener('wheel', pause);
    };
  }, [listings.length, categoryCopies]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(initialListings ? 'ready' : 'loading');
  const [attempt, setAttempt] = useState(0);
  const [loadProgress, setLoadProgress] = useState(initialListings ? 100 : 0);
  useEffect(() => {
    if (initialListings) return;
    let active = true;
    const controller = new AbortController();
    async function load() {
      for (let retry = 0; retry < 2 && active; retry++) {
      try {
        const rows: ServiceListing[] = [];
        let total: number | null = null;
        if (active) setLoadProgress(0);
        let cursor = '';
        for (;;) {
          const response = await fetch('/api/services/directory' + (cursor ? '?after=' + cursor : ''), {
            signal: AbortSignal.any([controller.signal, AbortSignal.timeout(22000)]),
          });
          if (!response.ok) throw new Error('Directory request failed');
          const count = response.headers.get('X-Total-Count');
          if (count !== null && /^\d+$/.test(count)) total = Number(count);
          const page: ServiceListing[] = await response.json();
          if (!Array.isArray(page)) throw new Error('Invalid directory response');
          rows.push(...page);
          if (active) {
            setListings([...rows].sort((a,b) => a.name.localeCompare(b.name, 'ru') || a.id.localeCompare(b.id)));
            setLoadProgress(total && total > 0 ? Math.min(99, Math.floor(rows.length / total * 100)) : 0);
          }
          if (page.length < 25) break;
          cursor = page[page.length - 1].id;
        }
        if (active) { setLoadProgress(100); setStatus('ready'); }
        return;
      } catch (error) {
        if (!active) return;
        console.warn('Directory loading attempt failed', error);
        if (retry === 1) { setStatus('error'); return; }
        await new Promise<void>(resolve => {
          const finish = () => { window.clearTimeout(timer); controller.signal.removeEventListener('abort', finish); resolve(); };
          const timer = window.setTimeout(finish, 1000 * (retry + 1));
          controller.signal.addEventListener('abort', finish, { once: true });
        });
      }
      }
    }
    void load();
    return () => { active = false; controller.abort(); };
  }, [attempt, initialListings]);
  const hasFilters = Boolean(activeFilterCount || filters.query || companyCategories.length || specialistCategories.length || Object.values(groupLanguages).some(Boolean));
  function update<K extends keyof ServiceFilters>(key: K, value: ServiceFilters[K]) { if (key === 'language') setGroupLanguages({}); if (key === 'category') { setCompanyCategories([]); setSpecialistCategories([]); } setFilters(current => ({ ...current, [key]: value })); }
  const categoryLabel = (category: string) => categoryTranslation(category, language) ?? listings.map(s => s.category === category ? translatedCard(s)?.category : undefined).find(Boolean) ?? category;
  const categoryQuery = filters.category.trim().normalize('NFKC').toLocaleLowerCase();
  const languageFor = (personal: boolean) => groupLanguages[personal ? "specialists" : "companies"] ?? filters.language;
  const matchingListings = listings.filter(s => matchesService(s, { ...filters, language: languageFor(isPersonalListing(s)), category: '' }, translatedCard(s)) && (!categoryQuery || listingCategories(s).flatMap(category=>[category,categoryLabel(category)]).some(value => value.normalize('NFKC').toLocaleLowerCase().includes(categoryQuery))));
  const companyCategoryOptions = [...new Set([appliancesCategory, ...listings.filter(s => !isPersonalListing(s)).flatMap(listingCategories)])].filter(Boolean).sort((a, b) => a.localeCompare(b, 'ru'));
  const specialistCategoryOptions = [...new Set([appliancesCategory, ...listings.filter(isPersonalListing).flatMap(listingCategories)])].filter(Boolean).sort((a,b) => a.localeCompare(b, 'ru'));
  const visible = matchingListings.filter(s => isPersonalListing(s) ? !specialistCategories.length || listingCategories(s).some(category=>specialistCategories.includes(category)) : !companyCategories.length || listingCategories(s).some(category=>companyCategories.includes(category)));
  const pausedUntil = useRef(0);
  const peopleCount = visible.filter(isPersonalListing).length;
  const companyCount = visible.length - peopleCount;
  const filterKey = JSON.stringify([filters, specialistCategories, companyCategories, language]);
  const showCompanies = manualFilter === filterKey || !visible.length ? companies : companyCount > 0 && (companies || peopleCount === 0);
  const visibleIds = visible.map(s => s.id).join(',');
  useEffect(() => {
    const controller = new AbortController();
    const pending = new Map((language === 'kk' || language === 'km' ? [] : listings).filter(s => !translatedCard(s) && !(mobile && language === 'ru' && /[а-яё]{3}/i.test(s.description))).map(s => [s.id, s]));
    const queue = new Set<string>();
    let running = 0;
    let failed = false;
    let paused = false;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const element = entry.target as HTMLElement;
        const id = element.dataset.listing!;
        if (!entry.isIntersecting || !pending.has(id)) continue;
        if (servicePreview(language, pending.get(id)!) && element.dataset.expanded !== 'true') continue;
        if (pausedUntil.current > Date.now()) {
          setTranslationStatus('error');
          observer.disconnect();
          return;
        }
        queue.add(id);
      }
      pump();
    }, { rootMargin: '100px' });

    function pump() {
      if (controller.signal.aborted || paused) return;
      while (running < 4 && queue.size) {
        const id = queue.values().next().value!;
        queue.delete(id);
        const listing = pending.get(id)!;
        pending.delete(id);
        running++;
        void loadServiceTranslation(language, listing, controller.signal).then(value => {
          if (!controller.signal.aborted) setTranslations(current => ({...current, [translationKey(language, listing)]: value}));
        }).catch(error => {
          if (controller.signal.aborted) return;
          failed = true;
          if (error.message === 'Translation paused') {
            pausedUntil.current = Date.now() + 60_000;
            paused = true;
            observer.disconnect();
            setTranslationStatus('error');
          }
        }).finally(() => { running--; pump(); });
      }
      setTranslationStatus(running ? 'loading' : failed ? 'error' : '');
    }
    setTranslationStatus('');
    document.querySelectorAll<HTMLElement>('.services-card[data-listing]').forEach(element => {
      if (pending.has(element.dataset.listing!)) observer.observe(element);
    });
    return () => { observer.disconnect(); controller.abort(); };
    // Each result updates translations without restarting the queue.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language, listings, translationRetry, visibleIds, specialistCopies, specialistView, expandedCardId, showCompanies, mobile]);

  const specialistIds = visible.filter(isPersonalListing).map(s => s.id).join(',');
  useEffect(() => {
    const track = specialistCarousel.current;
    const region = track?.closest('.services-listing-group');
    if (specialistView !== 'carousel' || !track || !region) return;
    let pauseUntil = 0;
    let touching = false;
    let pointer: number | null = null;
    let startX = 0;
    let startScroll = 0;
    let dragged = false;
    let previous = 0;
    let position: number | null = null;
    const count = specialistIds ? specialistIds.split(',').length : 0;
    let cycle = 0;
    const measure = () => {
      const cards = track.querySelectorAll<HTMLElement>(':scope > .services-card');
      const measured = count > 1 && cards[count] ? cards[count].offsetLeft - cards[0].offsetLeft : 0;
      if (measured > 0) {
        setSpecialistCopies(Math.max(3, Math.ceil(track.clientWidth / measured) + 2));
        if (measured !== cycle) {
          const relative = cycle ? track.scrollLeft % cycle : 0;
          track.scrollLeft = measured + relative;
          position = null;
        }
      }
      cycle = measured;
    };
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    measure();
    let frame = 0;
    const pause = () => { pauseUntil = performance.now() + 2000; position = null; };
    const nativeTouch = guardCarouselTouch(track, pause);
    const down = (event: PointerEvent) => {
      touching = true;
      pause();
      dragged = false;
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      if ((event.target as HTMLElement).closest('input, textarea, select, [contenteditable="true"]')) return;
      pointer = event.pointerId;
      startX = event.clientX;
      startScroll = track.scrollLeft;
    };
    const move = (event: PointerEvent) => {
      if (pointer !== event.pointerId) return;
      const distance = event.clientX - startX;
      if (!dragged && Math.abs(distance) < 5) return;
      dragged = true;
      track.setPointerCapture(event.pointerId);
      track.dataset.dragging = 'true';
      track.scrollLeft = startScroll - distance;
      event.preventDefault();
    };
    const up = (event: PointerEvent) => {
      if (pointer !== null && pointer !== event.pointerId) return;
      touching = false;
      pointer = null;
      delete track.dataset.dragging;
      if (track.hasPointerCapture(event.pointerId)) track.releasePointerCapture(event.pointerId);
      pause();
    };
    const click = (event: MouseEvent) => {
      if (dragged && event.detail !== 0) {
        event.preventDefault();
        event.stopPropagation();
        dragged = false;
      }
    };
    const preventNativeDrag = (event: DragEvent) => event.preventDefault();
    const animate = (now: number) => {
      const elapsed = previous ? Math.min(now - previous, 50) : 0;
      if (!previous) pauseUntil = now + 1000;
      previous = now;
      if (!nativeTouch.isActive() && cycle > 0 && !track.querySelector('[data-expanded="true"]') && !region.querySelector(':focus-visible')) {
        const offset = track.scrollLeft < cycle ? cycle : track.scrollLeft >= cycle * 2 ? -cycle : 0;
        if (offset) {
          track.scrollLeft += offset;
          startScroll += offset;
          if (position !== null) position += offset;
        }
      }
      if (!nativeTouch.isActive() && !track.dataset.arrowHeld && !document.hidden && !touching && !region.matches(':hover') && now >= pauseUntil && !region.querySelector(':focus-visible') && !track.querySelector('[data-expanded="true"]') && cycle > 0) {
        position = (position ?? track.scrollLeft) + elapsed * 0.035;
        track.scrollLeft = position;
      } else { position = null; }
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    track.addEventListener('pointerdown', down);
    track.addEventListener('pointermove', move);
    track.addEventListener('lostpointercapture', up);
    track.addEventListener('click', click, true);
    track.addEventListener('dragstart', preventNativeDrag);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    region.addEventListener('pointerenter', pause);
    region.addEventListener('wheel', pause, { passive: true });
    region.addEventListener('keydown', pause);
    region.addEventListener('mouseleave', pause);
    region.addEventListener('focusout', pause);
    return () => {
      cancelAnimationFrame(frame);
      nativeTouch.dispose();
      observer.disconnect();
      track.removeEventListener('pointerdown', down);
      track.removeEventListener('pointermove', move);
      track.removeEventListener('lostpointercapture', up);
      track.removeEventListener('click', click, true);
      track.removeEventListener('dragstart', preventNativeDrag);
      delete track.dataset.dragging;
      if (pointer !== null && track.hasPointerCapture(pointer)) track.releasePointerCapture(pointer);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      region.removeEventListener('pointerenter', pause);
      region.removeEventListener('wheel', pause);
      region.removeEventListener('keydown', pause);
      region.removeEventListener('mouseleave', pause);
      region.removeEventListener('focusout', pause);
    };
  }, [specialistIds, status, specialistCopies, specialistView]);
  const categories = [...new Set([appliancesCategory, ...listings.flatMap(listingCategories)])].sort((a,b) => a.localeCompare(b, 'ru'));
  const renderFilterFields = (close: () => void) => <>
      {!mobile && <LocationPicker field rows={listings} lang={language} value={filters.city} change={v=>update('city',v)}/> }
      <ServiceFilterPicker label={t[10]} value={filters.category} onChange={value => update('category', value)} options={[{value: '', label: t[11]}, ...categories.map(category => ({value: category, label: categoryLabel(category)}))]} />
      <ServiceFilterPicker label={t[12]} value={filters.language} onChange={value => update('language', value)} options={[{value: '', label: t[13]}, ...languageOptions]} />
      <ServiceFilterPicker label={t[14]} value={filters.interpreterLanguage} onChange={value => update('interpreterLanguage', value)} options={[{value: '', label: t[13]}, ...interpreterOptions]} />
      <div className="services-filter-footer">
      <div className="services-filter-help">
      <label className="services-check"><input type="checkbox" checked={filters.interpreter} onChange={e => update('interpreter', e.target.checked)} /><span>{t[15]}</span></label>
      <p className="services-note">{t[17]}</p>
      </div>
      <div className="services-filter-actions">
      <button type="button" className="services-filter-reset" aria-label={t[16]} onClick={resetFilters}>{resetButtonLabels[language]}</button>
      <button type="button" className="services-filter-collapse" aria-expanded={true} onClick={close}>{detailLabels[language][1]} <span aria-hidden="true">▴</span></button>
      </div>
      </div>
  </>;
  return <div className="services-page services-directory directory-index" lang={language}>
    <ServicesHeader language={language} chooseLanguage={chooseLanguage} directoryHeading search={{ revealRef: revealSearch, location: <LocationPicker rows={listings} lang={language} value={filters.city} change={v=>update('city',v)}/>, value: filters.query ?? '', onChange: value => update('query', value), label: searchLabels[language], filterLabel: filterButtonLabels[language], filterCount: activeFilterCount, renderFilters: renderFilterFields }} />
    <main className="services-main">
    <LanguageGrid lang={language} choose={chooseLanguage} label={t[0]}/>
    <DirectoryLoadingProgress status={status} progress={loadProgress} language={language} />
    {categories.length > 0 && <section className="services-category-carousel" aria-label={t[10]}>
      <div className="services-category-heading"><h2>{t[10]}</h2><div className="services-category-arrows"><CarouselArrow track={categoryCarousel} direction={1} label={t[10] + ' ←'} onStep={() => categoryCarousel.current?.scrollBy({ left: 360, behavior: 'smooth' })}>←</CarouselArrow><CarouselArrow track={categoryCarousel} direction={-1} label={t[10] + ' →'} onStep={() => categoryCarousel.current?.scrollBy({ left: -360, behavior: 'smooth' })}>→</CarouselArrow></div></div>
      <div className="services-category-track" ref={categoryCarousel}>
        {Array.from({ length: categoryCopies }, (_, copy) => <div key={copy} className="services-category-group" aria-hidden={copy !== 1 ? true : undefined}>{[{ value: '', label: t[11], count: listings.length }, ...categories.map(category => ({ value: category, label: categoryLabel(category), count: listings.filter(s => listingCategories(s).includes(category)).length }))].map(category => <button type="button" key={category.value} tabIndex={copy === 1 ? 0 : -1} className="services-category-tile" aria-pressed={filters.category === category.value} onClick={() => update('category', filters.category === category.value ? '' : category.value)}><span className="services-category-art" aria-hidden="true" style={categoryImage(category.value) ? { backgroundImage: `url(${categoryImage(category.value)})`, backgroundSize: "cover", backgroundPosition: "center" } : { backgroundPosition: `${(categoryArt(category.value) % 4) * 100 / 3}% ${Math.floor(categoryArt(category.value) / 4) * 100}%` }} /><span className="services-category-name">{category.label}</span></button>)}</div>)}
      </div>
    </section>}
    {categories.length > 0 && <DirectoryBanner language={language} />}
    {translationStatus && <p role="status">{translationLabels[language][translationStatus === 'error' ? 1 : 0]} {translationStatus === 'error' && <button type="button" onClick={() => { pausedUntil.current = 0; setTranslationRetry(n=>n+1); }}>{t[21]}</button>}</p>}
    <div aria-live="polite" role="status">{status === 'error' ? <div className="services-empty"><h2>{t[19]}</h2><p>{t[20]}</p><button onClick={() => { setStatus('loading'); setAttempt(a => a + 1); }}>{t[21]}</button></div> : null}</div>
    {status === 'ready' && (!mobile || !listings.length) && !visible.length && <div className="services-empty"><h2>{listings.length ? t[23] : t[24]}</h2><p>{listings.length ? t[25] : t[26]}</p></div>}
    {mobile && status === 'ready' && listings.length > 0 && <div className="mobile-directory-tabs">
      {!showCompanies && <SpecialistView title={directoryGroupLabels[language][0]} language={language} grid={mobileGrid} controls="specialists-track" toggle={()=>setMobileGrid(v=>!v)}/>}
      {directoryGroupLabels[language].map((label, index) => <button key={label} type="button" aria-pressed={showCompanies === Boolean(index)} onClick={() => { setCompanies(Boolean(index)); setManualFilter(filterKey); setExpandedCardId(null); }}>{label}</button>)}
    </div>}
    {status === 'ready' && [true, false].map(personalGroup => {
      if (mobile && personalGroup === showCompanies) return null;
      const group = visible.filter(listing => isPersonalListing(listing) === personalGroup);
      if (!mobile && !group.length && !(personalGroup ? specialistCategoryOptions : companyCategoryOptions).length) return null;
      const title = directoryGroupLabels[language][personalGroup ? 0 : 1];
      const headingId = personalGroup ? 'specialists-heading' : 'companies-heading';
      const mapLabel = ({ru:'Карта Кореи',en:'Korea Map',ko:'한국 지도',zh:'韩国地图',vi:'Bản đồ Hàn Quốc',kk:'Корея картасы',uz:'Koreya xaritasi',km:'ផែនទីកូរ៉េ',tr:'Kore haritası'})[language];
      const languagePicker = (
        <div className="esx-filter-row">
        <div className="group-language">
          <ServiceFilterPicker label={title + " · " + t[12]} placeholder={t[12]}
            options={[{value: '', label: t[13]}, ...languageOptions]}
            value={languageFor(personalGroup)} onChange={value => {
              setGroupLanguages(current => ({ ...current, [personalGroup ? "specialists" : "companies"]: value }));
              setExpandedCardId(null);
              if (mobile) { setCompanies(!personalGroup); setManualFilter(filterKey); }
            }} />
        </div>
        {!personalGroup && <a className="esx-map-launch" target="_blank" rel="noopener" aria-label={mapLabel} title={mapLabel} href={'/map/index.html?lang='+language}/>}
        </div>
      );
      return <section key={headingId} className="services-listing-group" aria-labelledby={headingId}>
        <div className="services-category-heading"><h2 id={headingId}>{title}</h2>{!mobile && personalGroup && <SpecialistView language={language} title={title} controls="specialists-track" grid={specialistView==='grid'} toggle={()=>{setSpecialistView(current=>current==='carousel'?'grid':'carousel');setExpandedCardId(null)}}/>}{!mobile && languagePicker}{personalGroup && specialistView === 'carousel' && group.length > 1 && <div className="services-category-arrows"><CarouselArrow track={specialistCarousel} direction={1} label={title + ' ←'} controls="specialists-track" onStep={() => scrollSpecialists(-1)}>←</CarouselArrow><CarouselArrow track={specialistCarousel} direction={-1} label={title + ' →'} controls="specialists-track" onStep={() => scrollSpecialists(1)}>→</CarouselArrow></div>}{!personalGroup && <div className="services-category-arrows">
          <CarouselArrow track={companyCategoryCarousel} direction={1} label={t[10] + ' ←'} controls="company-category-filters" onStep={() => { const track = companyCategoryCarousel.current; track?.scrollBy({ left: track.clientWidth * 0.8, behavior: 'smooth' }); }}>←</CarouselArrow>
          <CarouselArrow track={companyCategoryCarousel} direction={-1} label={t[10] + ' →'} controls="company-category-filters" onStep={() => { const track = companyCategoryCarousel.current; track?.scrollBy({ left: -track.clientWidth * 0.8, behavior: 'smooth' }); }}>→</CarouselArrow>
        </div>}</div>
        {mobile && languagePicker}
        {!personalGroup && <MapIntro language={language} />}
        {personalGroup && <div className="services-company-category-carousel"><div id="specialist-category-filters" ref={specialistCategoryCarousel} className="services-company-categories" role="group" aria-labelledby={headingId}>
          <button type="button" aria-pressed={!specialistCategories.length && !(mobile && filters.category)} onClick={() => mobile ? update('category', '') : setSpecialistCategories([])}>{t[11]}</button>
          {specialistCategoryOptions.map(category => <button type="button" key={category} aria-pressed={specialistCategories.includes(category) || (mobile && filters.category === category)} onClick={() => { setFilters(current => ({ ...current, category: '' })); setCompanyCategories([]); setSpecialistCategories(current => current.includes(category) ? [] : [category]); }}>{categoryLabel(category)}</button>)}
        </div></div>}
        {!personalGroup && <div className="services-company-category-carousel"><div id="company-category-filters" ref={companyCategoryCarousel} className="services-company-categories" role="group" aria-labelledby={headingId}>
          <button type="button" aria-pressed={!companyCategories.length && !(mobile && filters.category)} onClick={() => mobile ? update('category', '') : setCompanyCategories([])}>{t[11]}</button>
          {companyCategoryOptions.map(category => <button type="button" key={category} aria-pressed={companyCategories.includes(category) || (mobile && filters.category === category)} onClick={() => { setFilters(current => ({ ...current, category: '' })); setSpecialistCategories([]); setCompanyCategories(current => current.includes(category) ? [] : [category]); }}>{categoryLabel(category)}</button>)}
        </div></div>}
        {hasFilters && <button type="button" className="esx-reset" onClick={resetFilters}>{language==='ru'?'Сбросить фильтр':t[16]}</button>}
        {!group.length && listings.length > 0 && <div className="services-empty" role="status">
          <p>{t[23]}</p>

        </div>}
        <div data-portrait-grid={mobile && personalGroup && mobileGrid} id={personalGroup ? 'specialists-track' : 'companies-content'} ref={personalGroup ? specialistCarousel : undefined} className={personalGroup ? (specialistView === 'carousel' ? 'services-specialist-track' : 'services-grid services-specialist-grid') : 'services-grid'} tabIndex={personalGroup ? 0 : undefined} role={personalGroup ? 'region' : undefined} aria-label={personalGroup ? title : undefined}>{(personalGroup && specialistView === 'carousel' && group.length > 1 ? Array.from({ length: specialistCopies }, () => group).flat() : group).map((s, cardIndex) => { const cardId = personalGroup ? `${s.id}-copy-${Math.floor(cardIndex / group.length)}` : s.id; const website = safeServiceWebsite(s.website); const expanded = expandedCardId === cardId; const photos = companyPhotos(s); const translated = translatedCard(s); const preview = !translated ? servicePreview(language, s) : undefined; const roleContent = specialistRole(s.description, translated?.description); const content = cardContent(isPersonalListing(s) ? roleContent.description : translated?.description ?? s.description); const items = serviceItems(content.services); const personal = isPersonalListing(s); const subtitle = [language==='ru' ? normalizeServiceCity(s.city) : cardCity(language,s.city,translated?.city ?? preview?.city), personal ? '' : displayServiceCategory(s, language, translated?.category)].filter(Boolean).join(' · '); if(mobile && personalGroup) return <article className="esx-portrait" key={cardId} data-listing={s.id}>
          <Link href={serviceProfilePath(s.id)}>
            {photos[0] ? <Image src={photos[0]} alt="" width={520} height={520} unoptimized /> : <b>{s.name.slice(0,1)}</b>}
            <div><small>{subtitle}</small><h3>{s.name}</h3><p>{preview?.role || specialistDisplayRole(s,language,translated)}</p>
              <span className="esx-portrait-flags">{[...new Set(s.service_languages ?? [])].filter(code=>Object.hasOwn(flags,code)).map(code=><Image key={code} src={'/flags/'+flags[code]+'.svg'} alt={languageName(code)} width={20} height={14} unoptimized />)}</span></div>
          </Link>
          <ShareListing compact data={s} language={language} />
          <button className="services-bookmark" aria-label={navigationWords[language].split('|')[14]+' · '+s.name} aria-pressed={savedIds.includes(s.id)} onClick={()=>bookmark(s.id)}><BookmarkIcon name="save"/></button>
        </article>;
        return <article key={cardId} ref={expanded ? expandedCard : null} className="services-card" data-listing={s.id} data-expanded={expanded}><button type="button" className="services-bookmark" aria-label={navigationWords[language].split('|')[14] + ' · ' + s.name} aria-pressed={savedIds.includes(s.id)} onClick={() => bookmark(s.id)}>
            <BookmarkIcon name="save" />
          </button>{(s.service_languages?.length ?? 0) > 0 && <div className="services-card-language-flags">{[...new Set(s.service_languages ?? [])].filter(code => Object.hasOwn(flags,code)).map(code => <Image key={code} src={"/flags/" + flags[code] + ".svg"} alt={languageName(code)} title={languageName(code)} width={18} height={12} unoptimized />)}</div>}<div className="services-card-header"><div className="services-card-photo">{photos.length > 0 ? <Image className="company-photo" src={photos[0]} alt={s.name} width={800} height={600} unoptimized /> : <span className="services-card-initial" aria-hidden="true">{s.name.trim().slice(0, 1)}</span>}</div><div className="services-card-heading"><p className="services-eyebrow" title={subtitle}>{subtitle}</p><h2 title={s.name}>{s.name}</h2>{personal && <p className="services-person-role">{preview?.role || specialistDisplayRole(s, language, translated)}</p>}{personal && s.represented_company && <p className="services-person-company">{s.represented_company}</p>}</div></div>{s.id === '7dab9a53-66c5-409c-ab50-9f6a5c8b48cf' && <Link className="services-profile-link" href="/services/tkhay-alina" target="_blank" rel="noopener noreferrer">{openPageLabels[language]} <span aria-hidden="true">→</span></Link>}{(!personal || preview || content.description.trim()) && <section className="services-card-section"><h3>{sectionLabels[language][0]}</h3><SmoothDescription text={preview ? preview.summary + (expanded ? (language === "zh" ? "\n\n原文\n" : "\n\n원문\n") + content.description : "") : content.description} expanded={expanded} /></section>}<div id={`service-details-${cardId}`} className="services-reveal" aria-hidden={!expanded} inert={!expanded}><div className="services-reveal-inner">{photos.length > 1 && <div className="services-photo-gallery">{photos.slice(1).map((photo, index) => <Image key={index} src={photo} alt={s.name + " — " + (index + 2)} width={800} height={600} unoptimized />)}</div>}{items.length > 0 && <section className="services-card-section"><h3>{sectionLabels[language][1]}</h3><ul className="services-item-list">{items.map((item, index) => <li key={index}>{item}</li>)}</ul></section>}{s.address.trim() && <section className="services-card-section"><h3>{sectionLabels[language][2]}</h3><MapAddress address={s.address} language={language} /></section>}{!!s.branches?.length && <section className="services-card-section"><h3>{branchLabels[language]}</h3>{s.branches.map(branch => <section key={branch.id} className="services-card-section"><h4>{branch.name}</h4><p>{language==='ru' ? normalizeServiceCity(branch.city) : cardCity(language,branch.city)}</p><MapAddress address={branch.address} language={language} />{branch.phone && <a href={'tel:' + branch.phone.replace(/[^+0-9]/g, '')}><ContactIcon kind="phone" />{phoneLabels[language].other}: {branch.phone}</a>}</section>)}</section>}{s.business_hours && <BusinessHoursDisplay hours={s.business_hours} language={language} />}<div className="services-card-section"><div className="services-tags">{s.service_languages.map(l => <span key={l}>{languageName(l)}</span>)}</div>{(!personal || s.interpreter_languages.length > 0) && <p className="services-interpreter">{s.has_interpreter ? t[28] + " " + s.interpreter_languages.map(l => languageName(l)).join(', ') : t[29]}</p>}{!personal && s.has_manager && <p className="services-interpreter"><span aria-hidden="true">✓ </span>{managerLabels[language]}</p>}</div><div data-contact-id={s.id} className="services-contacts services-card-section">{s.email && <a href={'mailto:' + s.email}><ContactIcon kind="email" />{s.email}</a>}{companyPhones(s).map((phone,index) => <a key={index} href={'tel:' + phone.number.replace(/[^+0-9]/g, '')}><ContactIcon kind="phone" />{phoneLabels[language][phone.type]}: {phone.number}</a>)}{website && <a href={website} target="_blank" rel="noopener noreferrer">{t[30]}</a>}{validSocialLinks(s.social_links).map((link,index) => <a key={index} href={link.url} target="_blank" rel="noopener noreferrer"><SocialIcon network={link.network} />{link.network === "other" ? t[37] : socialNetworks[link.network]}</a>)}</div>{s.id !== '7dab9a53-66c5-409c-ab50-9f6a5c8b48cf' && <Link className="services-profile-link" href={serviceProfilePath(s.id)} target="_blank" rel="noopener noreferrer">{openPageLabels[language]} <span aria-hidden="true">→</span></Link>}<ShareListing data={s} language={language} /><ListingActions language={language} listing={s} personal={personalGroup} /></div></div><button type="button" className="services-details-toggle" aria-expanded={expanded} aria-controls={`service-details-${cardId}`} onClick={() => setExpandedCardId(current => current === cardId ? null : cardId)}>{detailLabels[language][expanded ? 1 : 0]} <span aria-hidden="true">{expanded ? '▴' : '▾'}</span></button></article>; })}</div>
        {mobile&&personalGroup&&!mobileGrid&&group.length>1&&<PortraitControls id="specialists-track" lang={language} count={group.length}/>}
         {mobile&&personalGroup&&!mobileGrid&&group.length>1&&<ShowSpecialists lang={language} controls="specialists-track" expand={()=>setMobileGrid(true)}/>}
        {mobile && personalGroup && <MapIntro language={language} />}
      </section>; })}
    {(['ru','en','zh','ko'] as string[]).includes(language) && <Link className="insurance-guide-link" target="_blank" rel="noopener noreferrer" prefetch={false} href={language==='ru'?'/services/category/insurance':'/services/insurance/'+language+'/overview'}>
      {language==='ru'?'Частное страхование':language==='en'?'Private insurance':language==='zh'?'商业保险':'민영보험'} →
    </Link>}
    <InstallApp lang={language} quick directory />
    <DirectoryArticle language={language} />
    <aside className="services-business"><h2>{t[31]}</h2><p>{t[32]}</p><RegistrationLink language={language} /></aside>
    </main><DirectoryFooter language={language}/><RevealTop lang={language} directory />
    {mobile && <MobileNavigation lang={language} onSearch={() => revealSearch.current?.()}/>}
  </div>;
}
