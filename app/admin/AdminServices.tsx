"use client";
import { serviceProfilePath } from '@/lib/service-profile-path';
import { findDuplicateListings } from '@/lib/service-duplicates';
import BackButton from '@/app/components/BackButton';
import AdminSidebar from './AdminSidebar';
import ServiceAccess from './ServiceAccess';
import SearchableSelect from '@/app/services/SearchableSelect';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { companyPhones, validCompanyPhones, prepareCompanyPhoto, companyPhotos, type CompanyPhone } from '@/lib/service-media';
import { joinServiceDescription, splitServiceDescription } from '@/lib/service-description';
import { validBusinessHours } from '@/lib/service-hours';
import BusinessHoursEditor from './BusinessHoursEditor';
import useAccount from '@/app/account/useAccount';
import { supabase } from '@/lib/supabase';
import BranchEditor from './BranchEditor';
import AdminPageScrollControls from './AdminPageScrollControls';
import ServicesBackToTop from '../services/ServicesBackToTop';
import { appliancesCategory, listingCategories, matchesService, serviceCategory, isPersonalListing, validListingIdentity, listingKindLabels, normalizeServiceCity, validServiceBranches, serviceLanguages, interpreterLanguageOptions, type ServiceListing, type ServiceLanguage } from '@/lib/service-directory';
import '../services/services.css';
import './admin.css';
import { socialNetworks, validSocialLinks, type SocialLink } from '@/lib/service-socials';
import { serviceCityGroups, serviceCategories } from '@/lib/service-options';
type Listing = ServiceListing & { role?: string; services?: string; status: 'draft' | 'pending' | 'published' | 'archived' };
const blank: Listing = { listing_kind: 'company', branches: [], id: '', name: '', description: '', city: '', category: '', address: '', phone: '', phones: [], photo: null, website: '', social_links: [], service_languages: [], has_interpreter: false, interpreter_languages: [], status: 'draft' };
const statuses = { draft: 'Черновик', pending: 'На проверке', published: 'Опубликовано', archived: 'В архиве' };
function editableDescription(description: string) {
  const content = splitServiceDescription(description.replace(/\n\nКатегории заявки: [^\n]+(?=\n|$)/g, ''));
  const match = content.description.match(/^Должность: ([^\n]+)\n\n/);
  return {...content, role: match?.[1] ?? '', description: match ? content.description.slice(match[0].length) : content.description};
}
export default function AdminServices() {
  const { user, ready } = useAccount();
  return <div className="services-page admin-page" lang="ru"><header className="services-top"><Link className="services-brand" href="/" aria-label="ESX — Главная"><Image src="/esx-logo.png" alt="ESX" width={80} height={80} sizes="(max-width: 540px) 64px, 80px" preload /><span> / Администратор</span></Link><nav aria-label="Навигация"><Link href="/services">Услуги</Link><Link href="/account">Мой аккаунт</Link></nav></header><main className="services-main"><BackButton language="ru" />
    {!ready ? <p role="status">Проверяем вход…</p> : !user || user.is_anonymous ? <AdminLogin /> : <AdminPanel key={user.id} userId={user.id} email={user.email ?? ''} initialExcludedDuplicates={user.user_metadata?.excluded_service_duplicates} />}
  </main><div className="admin-mobile-back-to-top"><ServicesBackToTop language="ru" /></div></div>;
}
function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const lock = useRef(false);
  async function login(event: FormEvent) {
    event.preventDefault(); if (lock.current) return;
    lock.current = true; setBusy(true); setError('');
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) setError('Не удалось войти. Проверьте email, пароль и подтверждение почты.');
    } catch { setError('Нет соединения. Попробуйте ещё раз.'); }
    finally { setPassword(''); lock.current = false; setBusy(false); }
  }
  return <section className="services-card admin-login"><p className="services-eyebrow">УПРАВЛЕНИЕ УСЛУГАМИ</p><h1>Вход администратора</h1><p>Войдите в аккаунт ESX, которому назначены права администратора.</p><form onSubmit={login} className="admin-form"><label>Email<input type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} disabled={busy} /></label><label>Пароль<input type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} disabled={busy} /></label><button disabled={busy}>{busy ? 'Входим…' : 'Войти'}</button><p role="alert">{error}</p></form></section>;
}
function AdminPanel({ userId, email, initialExcludedDuplicates }: { userId: string; email: string; initialExcludedDuplicates: unknown }) {
  const [access, setAccess] = useState<'loading' | 'allowed' | 'denied' | 'error'>('loading');
  const [rows, setRows] = useState<Listing[]>([]);
  const [showDuplicates, setShowDuplicates] = useState(false);
  const [excludedDuplicates, setExcludedDuplicates] = useState<string[]>(() => Array.isArray(initialExcludedDuplicates) ? initialExcludedDuplicates.filter((id): id is string => typeof id === 'string') : []);
  const [savingDuplicateExclusion, setSavingDuplicateExclusion] = useState(false);
  const [duplicateExclusionError, setDuplicateExclusionError] = useState('');
  const duplicateExclusionLock = useRef(false);
  const duplicatePairs = useMemo(() => findDuplicateListings(rows.filter(row => !excludedDuplicates.includes(row.id))), [rows, excludedDuplicates]);
  async function saveDuplicateExclusions(ids: string[]) {
    if (duplicateExclusionLock.current) return;
    duplicateExclusionLock.current = true;
    setSavingDuplicateExclusion(true);
    setDuplicateExclusionError('');
    try {
      const { error } = await supabase.auth.updateUser({ data: { excluded_service_duplicates: ids } });
      if (error) throw error;
      setExcludedDuplicates(ids);
    } catch {
      setDuplicateExclusionError('Не удалось сохранить исключения. Попробуйте ещё раз.');
    } finally {
      duplicateExclusionLock.current = false;
      setSavingDuplicateExclusion(false);
    }
  }
  const [draft, setDraft] = useState<Listing>(blank);
  const [newCategory, setNewCategory] = useState(false);
  useEffect(() => { setNewCategory(false); }, [draft.id]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [openTypes, setOpenTypes] = useState({ specialists: false, companies: false });
  const [openCompanyCategory, setOpenCompanyCategory] = useState<string | null>(null);
  const listingTypes = [{ key: 'specialists', label: 'Специалисты', personal: true }, { key: 'companies', label: 'Компании', personal: false }] as const;
  const categoryOf = (row: Listing) => serviceCategory(row).trim() || 'Без категории';
  const categories = [...new Set([appliancesCategory, ...rows.flatMap(listingCategories)])].sort((a, b) => a.localeCompare(b, 'ru'));
  const filteredRows = rows.filter(row => (!statusFilter || row.status === statusFilter) && (!category || listingCategories(row).includes(category)) && matchesService(row, {
    query, city: '', category: '', language: '', interpreter: false, interpreterLanguage: '',
  }));
  const groups = categories.map(name => ({ name, rows: filteredRows.filter(row => listingCategories(row).includes(name)) })).filter(group => group.rows.length);

  const personal = isPersonalListing(draft);
  const [supportsCategories,setSupportsCategories] = useState(false);
  const [supportsPeople, setSupportsPeople] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [attempt, setAttempt] = useState(0);
  const lock = useRef(false);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const { data: admin, error } = await supabase.from('esx_service_admins').select('user_id').eq('user_id', userId).maybeSingle();
        if (error) throw error;
        if (!admin) { if (active) setAccess('denied'); return; }
        const all: Listing[] = [];
        for (let from = 0; ; from += 500) {
          let result = await supabase.from('esx_service_listings').select('categories,listing_kind,id,name,represented_company,description,city,category,address,branches,phone,phones,photo,photos,business_hours,email,website,social_links,service_languages,has_manager,has_interpreter,interpreter_languages,status').order('name').order('id').range(from, from + 499).returns<Listing[]>();
          if (active && !result.error) setSupportsCategories(true);
          if (result.error?.code === '42703') {
            result = await supabase.from('esx_service_listings').select('listing_kind,id,name,represented_company,description,city,category,address,branches,phone,phones,photo,photos,business_hours,email,website,social_links,service_languages,has_manager,has_interpreter,interpreter_languages,status').order('name').order('id').range(from, from + 499).returns<Listing[]>();
          }
          if (result.error?.code === '42703') {
            if (active) setSupportsPeople(false);
            result = await supabase.from('esx_service_listings').select('id,name,represented_company,description,city,category,address,branches,phone,phones,photo,photos,business_hours,email,website,social_links,service_languages,has_manager,has_interpreter,interpreter_languages,status').order('name').order('id').range(from, from + 499).returns<Listing[]>();
          }
          if (result.error || !result.data) throw result.error ?? new Error('No listings returned');
          all.push(...(result.data as Listing[]).map(row=>({...row,categories:listingCategories(row)})));
          if (result.data.length < 500) break;
        }
        if (active) { setRows(all); setAccess('allowed'); }
      } catch { if (active) setAccess('error'); }
    }
    void load(); return () => { active = false; };
  }, [userId, attempt]);
  useEffect(() => {
    if (access !== 'allowed' || new URLSearchParams(window.location.search).get('newBranch') !== '1') return;
    try {
      const saved = sessionStorage.getItem('esx-new-branch');
      if (!saved) return;
      const payload = JSON.parse(saved);
      if (payload.userId !== userId || !payload.draft || typeof payload.draft.name !== 'string') return;
      setDraft({ ...payload.draft, id: '', branches: [], status: 'draft' });
      sessionStorage.removeItem('esx-new-branch');
      window.history.replaceState(null, '', '/admin');
      setMessage('Новая карточка филиала. Все данные перенесены — измените город и адрес, затем сохраните.');
    } catch { setMessage('Не удалось загрузить данные филиала. Откройте его повторно из исходной карточки.'); }
  }, [access, userId]);
  async function signOut() {
    if (lock.current) return;
    lock.current = true; setBusy(true); setMessage('');
    try { const { error } = await supabase.auth.signOut({ scope: 'local' }); if (error) throw error; }
    catch { setMessage('Не удалось выйти. Попробуйте ещё раз.'); }
    finally { lock.current = false; setBusy(false); }
  }
  function change<K extends keyof Listing>(key: K, value: Listing[K]) { setDraft(d => ({ ...d, [key]: value })); }
  async function uploadPhoto(files: File[]) {
    if (lock.current) return;
    lock.current = true; setBusy(true); setMessage('');
    try { const existing = companyPhotos(draft); if (files.length + existing.length > 3) { setMessage('Можно добавить не более 3 фото всего.'); return; } const added: string[] = []; for (const file of files) added.push(await prepareCompanyPhoto(file)); const photos = [...existing, ...added]; setDraft(d => ({ ...d, photos, photo: photos[0] ?? null })); setMessage('Фото подготовлены. Нажмите «Сохранить карточку».'); }
    catch { setMessage('Не удалось обработать фото. Выберите JPG, PNG или WebP до 10 МБ.'); }
    finally { lock.current = false; setBusy(false); }
  }
  function addBranchCard() {
    if (lock.current || personal) return;
    const branchTab = window.open('about:blank', '_blank');
    if (!branchTab) { setMessage('Разрешите открытие новой вкладки, чтобы добавить филиал.'); return; }
    try {
      const branch = { ...structuredClone(draft), id: '', branches: [], status: 'draft' };
      branchTab.sessionStorage.setItem('esx-new-branch', JSON.stringify({ userId, draft: branch }));
      branchTab.opener = null;
      branchTab.location.replace('/admin?newBranch=1');
      setMessage('Филиал открыт в новой вкладке. Измените там адрес и сохраните карточку.');
    } catch {
      branchTab.close();
      setMessage('Не удалось перенести данные в новую вкладку. Проверьте доступность хранилища браузера и попробуйте снова.');
    }
  }
  function changePhones(phones: CompanyPhone[]) { setDraft(d => ({ ...d, phones, phone: phones[0]?.number || null })); }
  function toggle(key: 'service_languages' | 'interpreter_languages', code: ServiceLanguage) {
    setDraft(d => ({ ...d, [key]: d[key].includes(code) ? d[key].filter(l => l !== code) : [...d[key], code] }));
  }
  async function deleteListing() {
    if (lock.current || !draft.id) return;
    const id = draft.id;
    const name = rows.find(row => row.id === id)?.name || draft.name;
    if (!window.confirm(`Удалить карточку «${name}» навсегда? Она исчезнет с сайта. Это действие нельзя отменить.`)) return;
    lock.current = true; setBusy(true); setMessage('');
    try {
      const { data, error } = await supabase.from('esx_service_listings').delete().eq('id', id).select('id').single();
      if (error || !data) throw error ?? new Error('Not deleted');
      setRows(current => current.filter(row => row.id !== id));
      setDraft({ ...blank });
      const refreshed = await refreshPublicDirectory();
      setMessage(`Карточка «${name}» удалена.` + (refreshed ? '' : ' Обновление справочника задерживается примерно на минуту.'));
    } catch { setMessage('Не удалось удалить карточку. Проверьте соединение и права доступа.'); }
    finally { lock.current = false; setBusy(false); }
  }
  async function refreshPublicDirectory() {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return false;
      const response = await fetch('/api/admin/services/revalidate', {
        method: 'POST', headers: { Authorization: `Bearer ${session.access_token}` },
        signal: AbortSignal.timeout(10000),
      });
      return response.ok;
    } catch { return false; }
  }
  async function save(event: FormEvent) {
    event.preventDefault(); if (lock.current) return;
    if (!personal && (!draft.service_languages.length || (draft.has_interpreter && !draft.interpreter_languages.length))) { setMessage('Выберите язык обслуживания и, при наличии переводчика, его язык.'); return; }
    if (personal && !(newCategory ? draft.role : draft.category)?.trim()) { setMessage('Выберите категорию специалиста из списка.'); return; }
    const cities = [...new Set(draft.city.split(';').map(normalizeServiceCity).filter(Boolean))];
    const cityValue = cities.join('; ');
    if (cities.length > 3 || cityValue.length > 100) { setMessage('Укажите до 3 городов, не более 100 символов всего.'); return; }
    if (!validListingIdentity(draft)) { setMessage(personal ? 'Укажите имя и фамилию.' : 'Заполните название, город, категорию и адрес.'); return; }
    if (!validBusinessHours(draft.business_hours)) { setMessage('Проверьте режим работы: в каждой группе выберите неповторяющиеся дни, укажите часы работы и полный обеденный перерыв внутри рабочего времени.'); return; }
    const branches = (draft.branches ?? []).map(branch => ({ ...branch, name: branch.name.trim(), city: normalizeServiceCity(branch.city), address: branch.address.trim(), phone: branch.phone.trim() }));
    if (!personal && !validServiceBranches(branches)) { setMessage('Для каждого филиала заполните название, город и адрес. Проверьте номер телефона.'); return; }
    const phones = companyPhones(draft).map(p => ({ ...p, number: p.number.trim() }));
    if (personal && !phones.length) { setMessage('Добавьте номер телефона.'); return; }
    if (personal && !supportsPeople) { setMessage('Для сохранения личных карточек требуется обновление базы данных.'); return; }
    if (!validCompanyPhones(phones)) { setMessage('Проверьте номера телефонов: от 3 до 30 символов, цифры, +, пробелы, скобки и дефис.'); return; }
    const socials = (draft.social_links ?? []).map(link => ({ ...link, url: link.url.trim() }));
    if (validSocialLinks(socials).length !== socials.length) { setMessage('Для каждой соцсети укажите полную ссылку, начинающуюся с https:// или http://.'); return; }
    lock.current = true; setBusy(true); setMessage('');
    const selectedCategories = [...new Set([(personal && newCategory ? draft.role?.trim() : draft.category.trim()) || '', ...(draft.categories ?? []).filter(value=>value !== serviceCategory(draft))].map(value=>value.trim()).filter(Boolean))];
    const description = joinServiceDescription((personal && draft.role?.trim() ? 'Должность: ' + draft.role.trim() + '\n\n' : '') + draft.description, draft.services ?? '');
    const persistedDescription = description + (selectedCategories.length > 1 ? '\n\nКатегории заявки: ' + selectedCategories.join('; ') : '');
    if (persistedDescription.length > 5000) { lock.current = false; setBusy(false); setMessage('Описание и услуги вместе должны содержать не более 5000 символов.'); return; }
    const values = { ...(supportsCategories ? {categories:selectedCategories} : {}), ...(supportsPeople ? { listing_kind: draft.listing_kind ?? 'company' } : {}), branches: personal ? [] : branches, has_manager: personal ? draft.listing_kind === 'manager' : !!draft.has_manager, business_hours: draft.business_hours ?? null, name: draft.name.trim(), represented_company: personal ? draft.represented_company?.trim() || null : null, description: persistedDescription, city: cityValue, category: (personal && newCategory ? draft.role?.trim() : draft.category.trim()) || (personal ? listingKindLabels[draft.listing_kind!] : ''), address: draft.address.trim(), phone: phones[0]?.number || null, phones, photo: companyPhotos(draft)[0] ?? null, photos: companyPhotos(draft), email: draft.email?.trim() || null, website: draft.website?.trim() || null, social_links: socials, service_languages: draft.service_languages, has_interpreter: personal ? draft.listing_kind === 'interpreter' : draft.has_interpreter, interpreter_languages: (personal ? draft.listing_kind === 'interpreter' : draft.has_interpreter) ? draft.interpreter_languages : [], status: draft.status };
    try {
      const query = draft.id ? supabase.from('esx_service_listings').update(values).eq('id', draft.id) : supabase.from('esx_service_listings').insert(values);
      const { data, error } = await query.select('id,name,represented_company,description,city,category,address,branches,phone,phones,photo,photos,business_hours,email,website,social_links,service_languages,has_manager,has_interpreter,interpreter_languages,status').single();
      if (error) throw error;
      const saved = { ...data, categories:selectedCategories, listing_kind: draft.listing_kind ?? 'company' } as Listing;
      setDraft({ ...saved, ...editableDescription(saved.description) }); setRows(current => [...current.filter(r => r.id !== saved.id), saved].sort((a,b) => a.name.localeCompare(b.name, 'ru')));
      const refreshed = await refreshPublicDirectory();
      setMessage(refreshed
        ? (saved.status === 'published' ? 'Карточка сохранена и опубликована в справочнике.' : 'Карточка сохранена. Посетители её не видят.')
        : 'Карточка сохранена. Обновление справочника задерживается: обновите страницу примерно через минуту.');
    } catch { setMessage('Сохранить не удалось. Проверьте поля и права доступа. Введённые данные сохранены в форме.'); }
    finally { lock.current = false; setBusy(false); }
  }
  function browse(type: 'companies'|'specialists'|'all', status = '') {
    setShowDuplicates(false);
    setStatusFilter(status);
    setCategory('');
    setQuery('');
    setOpenTypes({ companies: type !== 'specialists', specialists: type !== 'companies' });
    document.getElementById('admin-listings')?.scrollIntoView({behavior:'smooth',block:'start'});
  }
  function createCard(person: boolean) {
    if (busy || (JSON.stringify(draft) !== JSON.stringify(blank) &&
      !window.confirm('Открыть новую карточку? Несохранённые изменения будут потеряны.'))) return;
    setDraft({...blank, listing_kind: person ? 'manager' : 'company'});
    setNewCategory(false);
    setMessage('');
    requestAnimationFrame(() => form.current?.scrollIntoView({behavior:'smooth',block:'start'}));
  }
  return <><div className="admin-toolbar"><p>{email}</p><button disabled={busy} onClick={signOut}>Выйти из аккаунта ESX</button></div>
    {access === 'loading' && <p role="status">Проверяем права…</p>}
    {access === 'denied' && <section className="services-empty"><h1>Нет доступа администратора</h1><p>Этому аккаунту не назначены права управления услугами. Войдите в аккаунт администратора.</p></section>}
    {access === 'error' && <section className="services-empty"><h1>Не удалось проверить доступ</h1><button onClick={() => { setAccess('loading'); setAttempt(n => n + 1); }}>Повторить</button></section>}
    {access === 'allowed' && <><AdminSidebar
      email={email} busy={busy} people={supportsPeople} query={query} statuses={statuses}
      counts={{all:rows.length, companies:rows.filter(r=>!isPersonalListing(r)).length,
        specialists:rows.filter(isPersonalListing).length, duplicates:duplicatePairs.length,
        ...Object.fromEntries(Object.keys(statuses).map(key=>[key,rows.filter(r=>r.status===key).length]))}}
      selected={showDuplicates?'duplicates':statusFilter || (openTypes.companies===openTypes.specialists?'overview':openTypes.companies?'company':'person')}
      create={createCard} browse={browse}
      search={text=>{setQuery(text);setShowDuplicates(false);setCategory('');setStatusFilter('');setOpenTypes({companies:true,specialists:true});}}
      duplicates={()=>{setShowDuplicates(true);requestAnimationFrame(()=>document.getElementById('admin-duplicates')?.scrollIntoView({block:'start'}));}}
    /><h1>Панель управления</h1><div className="admin-summary">{Object.entries(statuses).map(([status, label]) => <button type="button" key={status} aria-pressed={statusFilter === status} aria-controls="admin-listings" onClick={() => browse("all",status)}><strong>{rows.filter(row => row.status === status).length}</strong><span>{label}</span></button>)}{listingTypes.map(type => <button type="button" key={type.key} aria-expanded={openTypes[type.key]} aria-controls={'admin-type-' + type.key} onClick={() => browse(type.key)}><strong>{rows.filter(row => isPersonalListing(row) === type.personal).length}</strong><span>{type.label}</span></button>)}<button type="button" aria-expanded={showDuplicates} aria-controls="admin-duplicates" onClick={() => setShowDuplicates(current => !current)}><strong>{duplicatePairs.length}</strong><span>Повторная информация</span></button></div>
      {showDuplicates && <section id="admin-duplicates" className="services-card admin-duplicates"><h2>Повторная информация</h2><p>Совпадения телефона или адреса: {duplicatePairs.length} пар. Общий номер или адрес не обязательно означает дубль — проверьте обе записи перед изменениями.</p>
        {duplicateExclusionError && <p role="alert">{duplicateExclusionError}</p>}
        {excludedDuplicates.length > 0 && <button type="button" disabled={savingDuplicateExclusion} onClick={() => void saveDuplicateExclusions([])}>Вернуть исключённые ({excludedDuplicates.length})</button>}
        {!duplicatePairs.length && <p role="status">Повторная информация не найдена.</p>}
        {duplicatePairs.map(pair => <section className="admin-duplicate-pair" key={pair.first.id + pair.second.id}><h3>Совпадает: {pair.reasons.join(', ')}</h3><div className="admin-duplicate-cards">{[pair.first, pair.second].map(row => <article key={row.id}><h4>{row.name}</h4><p>{isPersonalListing(row) ? 'Специалист' : 'Компания'} · {statuses[row.status]}</p><p>{row.city} · {row.category}</p>{row.address && <p>{row.address}</p>}<p>{companyPhones(row).map(phone => phone.number).join(', ')}</p>{row.email && <p>{row.email}</p>}{validSocialLinks(row.social_links).map(link => <p key={link.url}><a href={link.url} target="_blank" rel="noopener noreferrer">{socialNetworks[link.network]}: {link.url}</a></p>)}<div className="admin-duplicate-actions"><button type="button" disabled={savingDuplicateExclusion} aria-label={"Исключить из повторной информации: " + row.name} onClick={() => void saveDuplicateExclusions([...new Set([...excludedDuplicates, row.id])])}>Исключить</button>{row.status === 'published' && <Link href={serviceProfilePath(row.id)} target="_blank" rel="noopener noreferrer">Открыть страницу ↗</Link>}<button type="button" disabled={busy} onClick={() => { if (draft.name && !window.confirm('Открыть другую карточку? Несохранённые изменения будут потеряны.')) return; setDraft({ ...row, ...editableDescription(row.description) }); setMessage(''); form.current?.scrollIntoView({ behavior: 'smooth' }); }}>Редактировать карточку</button></div></article>)}</div></section>)}
      </section>}<h2>Компании и специалисты</h2><p>Добавляйте компании, специалистов и переводчиков, редактируйте карточки и выбирайте, что показывать в справочнике.</p><div className="admin-columns"><div className="admin-listings-dock"><section id="admin-listings" aria-label="Компании и специалисты" className="services-card"><button disabled={busy} onClick={() => createCard(false)}>+ Добавить карточку</button>
      {!personal && <div style={{ marginTop: 12 }}><button type="button" disabled={busy || !draft.name.trim()} onClick={addBranchCard}>+ Добавить филиал</button></div>}
      <div className="admin-list-filters">
        <label htmlFor="admin-list-status">Статус заявки</label>
        <SearchableSelect id="admin-list-status" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">Все статусы</option>
          {Object.entries(statuses).map(([value, label]) => <option key={value} value={value}>{label} ({rows.filter(row => row.status === value).length})</option>)}
        </SearchableSelect>
        <label htmlFor="admin-list-search">Поиск карточек</label>
        <input id="admin-list-search" type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Название, город, услуга…" />
        <label htmlFor="admin-list-category">Категория</label>
        <SearchableSelect id="admin-list-category" value={category} onChange={e => setCategory(e.target.value)}>
          <option value="">Все категории</option>
          {[...new Set([...categories, ...(category ? [category] : [])])].map(name => <option key={name} value={name}>{name}</option>)}
        </SearchableSelect>
        {(query || category || statusFilter) && <button type="button" onClick={() => { setQuery(''); setCategory(''); setStatusFilter(''); }}>Сбросить фильтры</button>}
      </div>
      <p role="status" aria-live="polite">Найдено: {filteredRows.length} из {rows.length}</p>
      {!rows.length ? <p>Карточек пока нет.</p> : !filteredRows.length && <p>Ничего не найдено. Измените запрос или категорию.</p>}
      {listingTypes.map(type => <section className="admin-type-section" key={type.key}>
        <button className="admin-type-toggle" type="button" aria-expanded={openTypes[type.key]} aria-controls={'admin-type-' + type.key} onClick={() => setOpenTypes(current => ({ ...current, [type.key]: !current[type.key] }))}><span>{type.label}</span><span>{filteredRows.filter(row => isPersonalListing(row) === type.personal).length} <span aria-hidden="true">{openTypes[type.key] ? '▴' : '▾'}</span></span></button>
        <div id={'admin-type-' + type.key} hidden={!openTypes[type.key]}>
          {!filteredRows.some(row => isPersonalListing(row) === type.personal) && <p>Карточек не найдено.</p>}
      {groups.map(group => ({ ...group, rows: group.rows.filter(row => isPersonalListing(row) === type.personal) })).filter(group => group.rows.length).map(group => <section className="admin-category" key={group.name} aria-label={group.name}>
        {type.personal ? <h3>{group.name} <span>{group.rows.length}</span></h3> : <h3><button type="button" className="admin-category-toggle" aria-expanded={openCompanyCategory === group.name} aria-controls={'admin-company-category-' + encodeURIComponent(group.name)} onClick={() => setOpenCompanyCategory(current => current === group.name ? null : group.name)}><span>{group.name}</span><span>{group.rows.length} <span aria-hidden="true">{openCompanyCategory === group.name ? '▴' : '▾'}</span></span></button></h3>}
        <ul id={type.personal ? undefined : 'admin-company-category-' + encodeURIComponent(group.name)} hidden={!type.personal && openCompanyCategory !== group.name} className="admin-list">{group.rows.map(row => <li key={row.id}><button disabled={busy} aria-pressed={draft.id === row.id} onClick={() => { if (draft.name && !window.confirm('Открыть другую карточку? Несохранённые изменения будут потеряны.')) return; setDraft({ ...row, ...editableDescription(row.description) }); setMessage(''); form.current?.scrollIntoView({ behavior: 'smooth' }); }}><strong>{row.name}</strong><span>{[row.city, statuses[row.status]].filter(Boolean).join(' · ')}</span></button></li>)}</ul>
      </section>)}
        </div>
      </section>)}
    </section><AdminPageScrollControls /></div>
    <form id="company-form" ref={form} onSubmit={save} className="services-card admin-form"><h2>{draft.id ? 'Редактирование карточки' : 'Новая карточка'}</h2>{!personal && <nav aria-label="Разделы настроек компании"><a href="#company-branches">Адреса филиалов</a></nav>}<fieldset disabled={busy} className="admin-fields">
      {draft.categories && draft.categories.length > 1 && <p>Категории заявки: {draft.categories.join(', ')}</p>}
          <div className="admin-card-kind"><span id="admin-card-kind-label">Тип карточки</span><div className="admin-card-kind-buttons" role="group" aria-labelledby="admin-card-kind-label">
            <button type="button" aria-pressed={!personal} onClick={() => change('listing_kind', 'company')}>Компания</button>
            <button type="button" aria-pressed={personal} onClick={() => { if (!personal) change('listing_kind', serviceCategory(draft) === 'Переводчики' ? 'interpreter' : 'manager'); }}>Специалист</button>
          </div></div>
      <fieldset className="admin-socials admin-avatar-upload"><legend>{personal ? 'Фото' : 'Фото компании'} ({companyPhotos(draft).length}/3)</legend><div className="admin-avatar-main"><label className="admin-avatar-slot" htmlFor="admin-avatar-file">
        {companyPhotos(draft)[0] ? <Image src={companyPhotos(draft)[0]} alt="Предпросмотр обложки карточки" width={120} height={120} unoptimized /> : <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="3" y="5" width="18" height="15" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m3 17 5-4 4 3 4-5 5 6M12 2v5M9.5 4.5h5"/></svg>}
        <span>{companyPhotos(draft).length >= 3 ? 'Обложка карточки' : 'Добавить фото'}</span></label>
        <div className="admin-avatar-fields"><label>Аватарка или логотип (необязательно)<input id="admin-avatar-file" type="file" multiple disabled={companyPhotos(draft).length >= 3} accept="image/jpeg,image/png,image/webp" onChange={e => { const files = Array.from(e.target.files ?? []); e.target.value = ''; if (files.length) void uploadPhoto(files); }} /></label><small>До 3 фото: JPG, PNG или WebP, до 10 МБ каждое. Первое фото — обложка карточки.</small></div></div><div className="admin-photo-grid">{companyPhotos(draft).map((photo, index) => <div key={index}><Image className="company-photo" src={photo} alt={(personal ? "Фото специалиста " : "Фото компании ") + (index + 1)} width={800} height={600} unoptimized /><button type="button" onClick={() => { const photos = companyPhotos(draft).filter((_, i) => i !== index); setDraft(d => ({ ...d, photos, photo: photos[0] ?? null })); }}>Убрать фото {index + 1}</button></div>)}</div></fieldset>
      {personal && <p>Укажите имя и фамилию, добавьте контактный телефон. Заполните описание, услуги и ссылки на соцсети. Город и адрес можно не указывать.</p>}
      {personal && !supportsPeople && <p role="alert">Сохранение личных карточек станет доступно после обновления базы данных.</p>}
      <label>{personal ? 'Имя и фамилия' : 'Название компании'}<input required maxLength={200} value={draft.name} onChange={e => change('name', e.target.value)} /></label>
      <label>Описание<textarea maxLength={5000} rows={4} value={draft.description} onChange={e => change('description', e.target.value)} /></label>
      <label>Услуги<textarea maxLength={5000} rows={6} aria-describedby="services-list-hint" value={draft.services ?? ''} onChange={e => change('services', e.target.value)} placeholder={"Письменные переводы\nУстные переводы\nУслуги юриста"} /></label><p id="services-list-hint">Каждая услуга — с новой строки. Круглые маркеры добавляются автоматически.</p>
      <BusinessHoursEditor value={draft.business_hours ?? null} onChange={value => change('business_hours', value)} />
      <fieldset className="admin-socials"><legend>Города обслуживания</legend>
        <label className="admin-check"><input type="checkbox" checked={draft.city === 'Вся Южная Корея'} onChange={e => change('city', e.target.checked ? 'Вся Южная Корея' : '')} />Вся Южная Корея</label>
        {draft.city !== 'Вся Южная Корея' && <>{draft.city.split(';').map((city,index,cities) => <div className="admin-extra-category" key={index}><label>Город<input required={!personal || cities.length > 1} list="service-city-options" maxLength={100} pattern="[^;]*" value={city} onChange={e => change('city', cities.map((value,i) => i === index ? e.target.value : value).join(';'))} placeholder="Начните вводить город" /></label>{cities.length > 1 && <button type="button" onClick={() => change('city', cities.filter((_,i) => i !== index).join(';'))}>Убрать</button>}</div>)}<button type="button" disabled={draft.city.split(';').length >= 3} onClick={() => change('city', draft.city + ';')}>+ Добавить город</button><p>До 3 городов, не более 100 символов всего.</p></>}
        <datalist id="service-city-options">{serviceCityGroups.flatMap(group => group.cities.map(city => <option key={city.value} value={city.value}>{city.label} · {group.region}</option>))}</datalist>
      </fieldset>
      {personal && <label>Компания, которую представляет (необязательно)<input maxLength={200} value={draft.represented_company ?? ''} onChange={e => change('represented_company', e.target.value)} /></label>}
      {personal ? <><label>Категория специалиста<SearchableSelect required value={newCategory || (draft.category && !serviceCategories.some(category => category === serviceCategory(draft))) ? '__new__' : serviceCategory(draft)} onChange={e => { const category = e.target.value; const extras = (draft.categories ?? []).filter(value=>value !== serviceCategory(draft)); setNewCategory(category === '__new__'); setDraft(d => ({ ...d, categories:extras, category: category === '__new__' ? '' : category, listing_kind: category === 'Переводчики' ? 'interpreter' : 'manager' })); }}><option value="" disabled>Выберите категорию</option>{serviceCategories.filter(category => category !== 'Другие услуги').map(category => <option key={category} value={category}>{category}</option>)}<option value="__new__">Новая услуга</option></SearchableSelect></label><label>Должность<input required={newCategory} maxLength={100} value={draft.role ?? ''} onChange={e => change('role', e.target.value)} placeholder="Введите должность" />{newCategory && <span>По должности будет создана новая категория.</span>}</label></> : <label>Категория<input required maxLength={100} list="service-category-options" autoComplete="off" value={draft.category} onChange={e => setDraft(current => ({ ...current, category: e.target.value, categories: (current.categories ?? []).filter(value => value !== serviceCategory(current)) }))} placeholder="Начните вводить услугу или категорию" /><datalist id="service-category-options">{serviceCategories.map(category => <option key={category} value={category} />)}</datalist></label>}
      <fieldset><legend>Дополнительные категории</legend>{(draft.categories ?? []).filter(value=>value!==serviceCategory(draft)).map((value,index,extras)=><div key={index} className="admin-extra-category"><label>Категория<select required value={value} onChange={event=>change('categories',[draft.category,...extras.map((item,i)=>i===index?event.target.value:item)])}><option value="" disabled>Выберите категорию</option>{[...new Set([...serviceCategories.filter(item=>item!=='Другие услуги'),...(value?[value]:[])])].map(item=><option key={item} value={item}>{item}</option>)}</select></label><button type="button" onClick={()=>change('categories',[draft.category,...extras.filter((_,i)=>i!==index)])}>Убрать</button></div>)}<button type="button" disabled={(draft.categories?.length ?? 1)>=10 || !draft.category} onClick={()=>change('categories',[...(draft.categories ?? [draft.category]),''])}>+ Добавить категорию</button></fieldset>
      <label>{personal ? 'Адрес (необязательно)' : 'Адрес'}<input name="company-address" required={!personal} maxLength={500} value={draft.address} onChange={e => change('address', e.target.value)} placeholder="Хвасонг, Мансе-гу, Чанан-мён" /><small>Город, район и населённый пункт через запятую. Можно добавить улицу и номер дома.</small></label>
      {!personal && <BranchEditor key={draft.id || "new"} branches={draft.branches ?? []} onChange={branches => change('branches', branches)} />}
      <fieldset className="admin-socials"><legend>{personal ? 'Телефон' : 'Телефоны компании'}</legend>{companyPhones(draft).map((phone,index) => <div className="admin-social-row" key={index}><label>Тип телефона {index + 1}<select value={phone.type} onChange={e => changePhones(companyPhones(draft).map((p,i) => i === index ? { ...p, type: e.target.value as CompanyPhone['type'] } : p))}><option value="office">Офисный</option><option value="mobile">Мобильный</option><option value="fax">Факс</option><option value="other">Другой / не указан</option></select></label><label>Номер телефона {index + 1}<input type="tel" required maxLength={30} value={phone.number} onChange={e => changePhones(companyPhones(draft).map((p,i) => i === index ? { ...p, number: e.target.value } : p))} placeholder="+82 10-1234-5678" /></label><button type="button" onClick={() => changePhones(companyPhones(draft).filter((_,i) => i !== index))}>Убрать телефон {index + 1}</button></div>)}<button type="button" disabled={companyPhones(draft).length >= 5} onClick={() => changePhones([...companyPhones(draft), { type: personal ? 'mobile' : 'office', number: '' }])}>+ Добавить телефон</button><p>До 5 номеров. Для каждого выберите тип.</p></fieldset>

      <label>Электронная почта<input type="email" maxLength={254} value={draft.email ?? ''} onChange={e => change('email', e.target.value)} placeholder="name@example.com" /></label>
      <label>Сайт<input type="url" pattern="https?://.*" value={draft.website ?? ''} onChange={e => change('website', e.target.value)} placeholder="https://example.com" /></label>
      <fieldset className="admin-socials"><legend>Социальные сети и мессенджеры</legend><p>Выберите сеть и вставьте полную ссылку на страницу или чат. Можно добавить до 12 ссылок.</p>{(draft.social_links ?? []).map((link,index) => <div key={index} className="admin-social-row"><label>Соцсеть {index + 1}<select value={link.network} onChange={e => change('social_links', (draft.social_links ?? []).map((item,i) => i === index ? { ...item, network: e.target.value as SocialLink['network'] } : item))}>{Object.entries(socialNetworks).map(([code,label]) => <option key={code} value={code}>{label}</option>)}</select></label><label>Ссылка {index + 1}<input type="url" required pattern="https?://.*" maxLength={2000} placeholder="https://…" value={link.url} onChange={e => change('social_links', (draft.social_links ?? []).map((item,i) => i === index ? { ...item, url: e.target.value } : item))} /></label><button type="button" aria-label={'Убрать соцсеть ' + (index + 1)} onClick={() => change('social_links', (draft.social_links ?? []).filter((_,i) => i !== index))}>Убрать</button></div>)}<button type="button" disabled={(draft.social_links?.length ?? 0) >= 12} onClick={() => change('social_links', [...(draft.social_links ?? []), { network: 'telegram', url: '' }])}>+ Добавить соцсеть</button></fieldset>
      <fieldset className="admin-language"><legend>Языки обслуживания{personal ? ' (необязательно)' : ''}</legend>{Object.entries(serviceLanguages).map(([code,label]) => <label key={code}><input type="checkbox" checked={draft.service_languages.includes(code as ServiceLanguage)} onChange={() => toggle('service_languages', code as ServiceLanguage)} />{label}</label>)}</fieldset>
      {!personal && <><fieldset className="admin-socials"><legend>Менеджер</legend><label className="admin-check"><input type="checkbox" checked={!!draft.has_manager} onChange={e => change('has_manager', e.target.checked)} />Есть менеджер</label></fieldset><label className="admin-check"><input type="checkbox" checked={draft.has_interpreter} onChange={e => setDraft(d => ({ ...d, has_interpreter: e.target.checked, interpreter_languages: e.target.checked ? d.interpreter_languages : [] }))} />Есть переводчик</label></>}
      {(personal ? draft.listing_kind === 'interpreter' : draft.has_interpreter) && <fieldset className="admin-language"><legend>Языки переводчика{personal ? ' (необязательно)' : ''}</legend>{Object.entries(interpreterLanguageOptions).map(([code,label]) => <label key={code}><input type="checkbox" checked={draft.interpreter_languages.includes(code as ServiceLanguage)} onChange={() => toggle('interpreter_languages', code as ServiceLanguage)} />{label}</label>)}</fieldset>}
      <label>Публикация<select value={draft.status} onChange={e => change('status', e.target.value as Listing['status'])}>{Object.entries(statuses).map(([code,label]) => <option key={code} value={code}>{label}</option>)}</select></label><p>Только статус «Опубликовано» показывает карточку посетителям. «В архиве» убирает её из справочника.</p><button disabled={busy}>{busy ? 'Сохраняем…' : 'Сохранить карточку'}</button>
    </fieldset>{draft.id && <button type="button" className="admin-delete" disabled={busy} onClick={deleteListing}>{personal ? 'Удалить специалиста' : 'Удалить компанию'}</button>}</form><ServiceAccess key={draft.id || "new"} listingId={draft.id} name={draft.name} /></div></>}
    <p className="admin-message" role="status" aria-live="polite">{message}</p></>;
}
