'use client';

import ListingView from '../ListingView';
import { cardCity } from '@/lib/card-localization';
import ContactSave from '../ContactSave';
import ListingActions from '../ListingActions';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { companyPhotos, companyPhones } from '@/lib/service-media';
import { cardContent, serviceItems, specialistRole } from '@/lib/service-description';
import { safeServiceWebsite, displayLocation, isPersonalListing, type ServiceListing } from '@/lib/service-directory';
import { validSocialLinks, socialNetworks } from '@/lib/service-socials';
import { displayTranslation, preparedTranslations, translationKey } from '@/lib/service-translations';
import type { ServiceTranslation } from '@/lib/service-translations';
import { loadServiceTranslation } from '@/lib/load-service-translation';
import { interfaceLanguages, type InterfaceLanguage } from '../serviceLabels';
import { profileLabel } from '../tkhay-alina/profileCopy';
import { displayServiceCategory } from '@/lib/service-category-labels';
import { specialistDisplayRole, specialistFieldLabels } from '@/lib/specialist-role';
import ViktoriaProfile from './ViktoriaProfile';
import AnimatedPanel from './AnimatedPanel';
import useDismissOutside from '../tkhay-alina/useDismissOutside';
import MapAddress from '../MapAddress';
import ContactIcon from '../ContactIcon';
import SocialIcon from '../tkhay-alina/SocialIcon';
import './listing-profile.css';
import ServicesHeader from '../ServicesHeader';
import '../services.css';
import '../services-light.css';
import '../services-soft.css';
import '../tkhay-alina/profile.css';

export default function ListingProfile({ data, cityGuide }: { data: ServiceListing; cityGuide?: {slug:string; title:string} }) {
  const [language, setLanguage] = useState<InterfaceLanguage>('ru');
  const [languageReady, setLanguageReady] = useState(false);
  const [translation, setTranslation] = useState<{ key: string; value?: ServiceTranslation; failed?: boolean }>({ key: '' });
  const [retry, setRetry] = useState(0);
  const key = translationKey(language, data);
  const prepared = preparedTranslations[key];
  useEffect(() => {
    if (!languageReady || prepared || language === 'km' || language === 'kk') return;
    const controller = new AbortController();
    void loadServiceTranslation(language, data, controller.signal).then(value => {
      if (!controller.signal.aborted) setTranslation({ key, value });
    }).catch(() => {
      if (!controller.signal.aborted) setTranslation({ key, failed: true });
    });
    return () => controller.abort();
  }, [languageReady, language, data, key, prepared, retry]);
  const [active, setActive] = useState<number | null>(null);
  const sections = useDismissOutside<HTMLDivElement>(() => setActive(null));
  useEffect(() => {
    try {
      const saved = localStorage.getItem('esx-language');
      if (interfaceLanguages.some(item => item.code === saved)) setLanguage(saved as InterfaceLanguage);
    } catch { /* Storage is optional. */ }
    setLanguageReady(true);
  }, []);
  function chooseLanguage(value: InterfaceLanguage) {
    setLanguage(value);
    try { localStorage.setItem('esx-language', value); } catch { /* Storage is optional. */ }
  }
  const t = (text: string) => profileLabel(language, text);
  const translated = displayTranslation(language, prepared ?? (translation.key === key ? translation.value : undefined));
  const translationFailed = translation.key === key && translation.failed;

  const personal = isPersonalListing(data);
  const roleContent = specialistRole(data.description, translated?.description);
  const content = cardContent(personal ? roleContent.description : translated?.description ?? data.description);
  const items = serviceItems(content.services);
  const photos = companyPhotos(data);
  const phones = companyPhones(data);
  const socials = validSocialLinks(data.social_links);
  const website = safeServiceWebsite(data.website);
  const addresses = [{ id: data.id, name: '', address: data.address }, ...(data.branches ?? [])].filter(item => item.address?.trim());
  const showAddress = !personal || addresses.length > 0;
  const labels = [t('Услуги'), t('Контакты'), ...(showAddress ? [language === 'ru' ? 'Адрес' : t('Наш адрес')] : [])];
  const contacts = <div data-contact-id={data.id} className="services-contacts">{data.email && <a href={`mailto:${data.email}`}><ContactIcon kind="email" />{data.email}</a>}{phones.map((phone, index) => <a key={index} href={'tel:' + phone.number.replace(/[^+0-9]/g, '')}><ContactIcon kind="phone" />{phone.number}</a>)}{website && <a href={website} target="_blank" rel="noopener noreferrer"><ContactIcon kind="website" />{new URL(website).hostname}</a>}{socials.map(link => <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer"><SocialIcon network={link.network} />{socialNetworks[link.network]}</a>)}</div>;
  const custom = data.id === '07050ae6-3232-4ebe-9e89-44048e1a4f3d';
  return <div lang={language} className="services-page services-directory specialist-profile">
    <ServicesHeader showDirectory language={language} chooseLanguage={chooseLanguage} />
    <main className="services-main"><ListingView id={data.id} /><Link className="profile-back" href="/services">← {t('Назад')}</Link>
      <article className={custom ? undefined : "services-card"}>
        {languageReady && !translated && <p role="status">{t(translationFailed ? 'Перевод недоступен. Показан исходный текст.' : 'Переводим страницу…')}{translationFailed && <button type="button" onClick={() => { setTranslation({ key: '' }); setRetry(value => value + 1); }}>{t('Повторить')}</button>}</p>}
        {custom ? <ViktoriaProfile
          name={data.name} photo={photos[0]} role={specialistDisplayRole(data, language, translated)}
          city={displayLocation(cardCity(language,data.city,translated?.city))} language={language} contacts={contacts}
          description={content.description} items={items}
          originals={serviceItems(cardContent(specialistRole(data.description).description).services)}
        /> : <>
        <div className={data.represented_company?.trim() ? "specialist-heading specialist-heading-with-company" : "specialist-heading"}>
          {photos[0] && <Image className="specialist-portrait" src={photos[0]} alt={data.name} width={160} height={160} unoptimized />}
          <div style={{ minWidth: 0, overflowWrap: 'anywhere' }}><p className="services-eyebrow">{displayLocation(cardCity(language,data.city,translated?.city))}</p><h1>{data.name}</h1>{personal && <p className="services-person-role"><span className="specialist-field-label">{specialistFieldLabels[language].specialty}:</span> {specialistDisplayRole(data, language, translated)}</p>}<p><span className="specialist-field-label">{specialistFieldLabels[language].category}:</span> {displayServiceCategory(data, language, translated?.category)}</p></div>
          {data.represented_company?.trim() && <p className="specialist-represented-company">{data.represented_company.trim()}</p>}
        </div>
        {content.description.trim() && <section className="services-card-section"><h2>{t('Описание')}</h2><p className="specialist-description">{content.description}</p></section>}
        <div ref={sections}><div className="specialist-actions" style={{ gridTemplateColumns: `repeat(${labels.length}, minmax(0, 1fr))` }}>{labels.map((label, index) => <button key={index} id={`listing-button-${index}`} type="button" aria-expanded={active === index} aria-controls={`listing-panel-${index}`} onClick={() => setActive(current => current === index ? null : index)}>{label}<span aria-hidden="true">▾</span></button>)}</div>
        <AnimatedPanel index={0} open={active === 0}>
          {items.length > 0 && <ul className="services-item-list">{items.map((item, index) => <li key={index}>{item}</li>)}</ul>}
        </AnimatedPanel>
        <AnimatedPanel index={1} open={active === 1}>
          {contacts}
        </AnimatedPanel>
        {showAddress && <AnimatedPanel index={2} open={active === 2}>
          {addresses.map(item => <div key={item.id}>{item.name && <h2>{item.name}</h2>}<MapAddress listingId={data.id} language={language} address={item.address!} id={item.id===data.id?data.id:undefined} /></div>)}
        </AnimatedPanel>}</div>
        </>}
      <ContactSave data={data} language={language} />
      <ListingActions language={language} listing={data} personal={personal} /></article>
      {language === 'ru' && cityGuide && <Link href={'/services/category/' + cityGuide.slug}
        style={{display:'inline-block',paddingBlock:16,textDecoration:'underline'}}>
        {cityGuide.title} →
      </Link>}
    </main>
  </div>;
}
