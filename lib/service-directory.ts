import type { BusinessHours } from './service-hours';
import type { CompanyPhone } from './service-media';
import type { SocialLink } from './service-socials';
export const serviceLanguages = { ru: 'Русский', uz: 'Узбекский', zh: 'Китайский', vi: 'Вьетнамский', en: 'Английский', ko: 'Корейский' } as const;
export const interpreterLanguageOptions = { ...serviceLanguages, th: 'Тайский', mn: 'Монгольский', kk: 'Казахский', tr: 'Турецкий', ne: 'Непальский', hi: 'Хинди', ur: 'Урду', bn: 'Бенгальский' } as const;
export type ServiceLanguage = keyof typeof interpreterLanguageOptions;
export type ServiceBranch = { id: string; name: string; city: string; address: string; phone: string };
export function validServiceBranches(branches: ServiceBranch[]) {
  return new Set(branches.map(b => b.id)).size === branches.length && branches.every(b =>
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(b.id) &&
    b.name.trim().length > 0 && b.name.trim().length <= 200 &&
    b.city.trim().length > 0 && b.city.trim().length <= 100 &&
    b.address.trim().length > 0 && b.address.trim().length <= 500 &&
    (!b.phone.trim() || (/^\+?[0-9 ()-]{3,30}$/.test(b.phone.trim()) && b.phone.replace(/\D/g, '').length >= 3)));
}
// Keep stored text intact so existing translation keys remain valid.
export function displayLocation(value: string) {
  return value.replace(/(?<![а-яё])хвасон(?![а-яё])/giu, 'Хвасонг').replace(/(^|[,;]\s*)([А-ЯЁа-яё]+)/g, (_, prefix: string, word: string) =>
    prefix + word[0].toUpperCase() + word.slice(1).toLowerCase());
}
export function normalizeServiceCity(value: string) {
  const city = displayLocation(value).normalize('NFKC').trim().replace(/\s+/g, ' ');
  if (/^(?:ансан(?:\s*\(안산(?:시)?\))?|안산(?:시)?)$/i.test(city)) return 'Ансан';
  if (/^хвасонг?\s*,\s*чоам$/i.test(city)) return 'Хвасонг, Чоам';
  return /^хвасонг?(?:\s*,\s*паран)?$/i.test(city) ? 'Хвасонг, Паран' : city;
}
// A stable filter key also groups neighbourhoods under their parent city.
export function serviceCityFilterKey(value: string) {
  const key = normalizeServiceCity(value).toLocaleLowerCase('ru').replace(/ё/g, 'е');
  if (/^хвасонг?(?:\s*,.*)?$/.test(key) || ['паран', 'чоам'].includes(key)) return 'хвасонг';
  const aliases: Record<string, string> = {
    'чангвон': 'чханвон', 'чанвон': 'чханвон', 'пхентек': 'пхентхэк',
    'пхентэк': 'пхентхэк', 'пхентхек': 'пхентхэк', 'дунпо': 'асан', 'дунпхо': 'асан', 'ансонг':'ансон',
    'вундан': 'соннам', 'бундан': 'соннам', 'бунданг': 'соннам',
    'вся южная корея': 'вся южная корея',
  };
  return aliases[key] ?? key;
}
export function serviceCities(listing: { city: string; branches?: ServiceBranch[] }) {
  return [...new Set([listing.city, ...(listing.branches ?? []).map(branch => branch.city)].flatMap(city => city.split(';')).map(normalizeServiceCity).filter(Boolean))];
}
export type ListingKind = 'company' | 'manager' | 'interpreter';
export const listingKindLabels = { company: 'Компания', manager: 'Специалист', interpreter: 'Переводчик' } as const;
export function isPersonalListing(listing: { listing_kind?: ListingKind }) {
  return listing.listing_kind === 'manager' || listing.listing_kind === 'interpreter';
}
export type ServiceListing = { email?: string | null; categories?: string[]; represented_company?: string | null; listing_kind?: ListingKind; branches?: ServiceBranch[]; has_manager?: boolean; business_hours?: BusinessHours | null; id: string; name: string; description: string; city: string; category: string; address: string; phone: string | null; phones?: CompanyPhone[]; photo?: string | null; photos?: string[]; website: string | null; social_links?: SocialLink[]; service_languages: ServiceLanguage[]; has_interpreter: boolean; interpreter_languages: ServiceLanguage[] };
export function validListingIdentity(listing: Pick<ServiceListing, 'listing_kind' | 'name' | 'city' | 'category' | 'address'>) {
  return (isPersonalListing(listing) ? [listing.name] : [listing.name, listing.city, listing.category, listing.address]).every(value => value.trim().length > 0);
}
export function serviceCategory(listing: Pick<ServiceListing, 'category'>) {
  const category = listing.category.normalize('NFKC').trim().replace(/\s+/g, ' ');
  if (/^(?:услуги для бизнеса|business services|реклама,? дизайн и полиграфия|реклама и полиграфия|полиграфия и дизайн|полиграфия,? реклама и дизайн)$/i.test(category)) return 'Реклама, дизайн и полиграфия';
  if (/^(?:праздники и мероприятия|ведущий мероприятий|ведущая мероприятий|тамада|event host|master of ceremonies|emcee)$/i.test(category)) return 'Ведущий мероприятий';
  if (/^переводчик(?:и)?$/i.test(category)) return 'Переводчики';
  if (/^страховой агент$/i.test(category)) return 'Страхование';
  if (/^(?:специалист по красоте|мастер красоты|парикмахер|hair stylist)$/i.test(category)) return 'Красота и уход';
  if (/академи|academy|образован|обучен|автошкол|школ|курсы|курс |репетитор|учеб|университет|колледж|детский сад|education|training|school|tutor|courses|university|college/i.test(category)) return 'Образование';
  if (/мотодилер|мотосалон|продажа мотоциклов|продажа мототехники|авто и мототехника|покупка и аренда авто и мототехники|motorcycle dealer|motorcycle sales|автодилер|автосалон|продажа автомобилей|покупка и аренда автомобилей|car dealer|car rental/i.test(category)) return 'Авто и мототехника';
  if (/недвижим|риелтор|риэлтор|аренда квартир|продажа квартир|аренда домов|продажа домов|аренда офис|real estate|realtor|property rental/i.test(category)) return 'Недвижимость';
  if (/^(?:специалист по массажу(?: лица и тела)?|массажист(?:ка)?|массаж и спа)$/i.test(category)) return 'Массаж и спа';
  if (/^консультант по визовым вопросам$/i.test(category)) return 'Визы и иммиграция';
  return /^(международный\s+)?медицинский\s+координатор$/i.test(category)
    ? 'Медицина и клиники'
    : listing.category;
}
export function listingCategories(listing: Pick<ServiceListing, 'category' | 'categories'> & {description?: string}) { return [...new Set([listing.category,...(listing.categories ?? []),...(listing.description?.match(/^Категории заявки: ([^\n]+)$/m)?.[1].split(';').map(value=>value.trim()) ?? [])].filter(Boolean).map(category=>serviceCategory({category})))]; }
export type ServiceFilters = { query?: string; city: string; category: string; language: string; interpreter: boolean; interpreterLanguage: string };
function normalizeSearch(value: string) {
  return value.normalize('NFKC').toLowerCase().replace(/ё/g, 'е').replace(/хвасонг/g,'хвасон').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}
export const appliancesCategory = 'Бытовая техника и оборудование';

const categorySearchAliases: Record<string, string> = {
  [appliancesCategory]: 'бытовая техника холодильники стиральные машины микроволновки кулер для воды фильтры для воды водоочистители 가전제품 정수기 appliances',
  'Автосервисы и ремонт': 'автомастерская автомастерские автомастерскую автомастерской автосервис автосервисы автосервиса авторемонт СТО ремонт авто ремонт автомобилей',
  'Авто и мототехника': 'автосалон автодилер мотосалон мотодилер автомобили машины мотоциклы купить авто покупка автомобиля',
  'Банкетный зал': 'банкеты банкетный зал торжеств площадка для праздника',
  'Банки и денежные переводы': 'банк банки банковские услуги денежный перевод перевести деньги',
  'Бильярд': 'бильярдная бильярдный клуб billiards',
  'Ведущий мероприятий': 'тамада ведущая ведущие организация праздников ведущий праздника',
  'Визы и иммиграция': 'виза визы визовый консультант иммиграция миграция визовая помощь',
  'Доставка и грузоперевозки': 'доставки грузоперевозчик перевозки перевозчик логистика транспортировка грузов',
  'Красота и уход': 'салон красоты бьюти beauty мастер красоты',
  'Магазины и продукты': 'магазин продуктовый магазин продукты продовольствие супермаркет groceries',
  'Массаж и спа': 'массажист массажистка массажный салон спа spa',
  'Медицина и клиники': 'клиника больница медцентр медицинский центр врач доктора медицинская помощь',
  'Недвижимость': 'риелтор риэлтор агентство недвижимости жилье жилищные услуги',
  'Образование': 'учеба обучение учебный центр образовательный центр преподаватель education',
  'Переводчики': 'переводчик переводчица переводчики переводы языковой перевод interpreter translator',
  'Реклама, дизайн и полиграфия': 'рекламное агентство рекламные услуги полиграфические услуги типография печатная продукция',
  'Рестораны и кафе': 'ресторан рестораны кафе кафетерий общепит заведение поесть покушать',
  'Связь и интернет': 'телеком мобильная связь сотовая связь интернет провайдер оператор связи',
  'Спорт и фитнес': 'спортзал спортивный зал тренажерный зал фитнес клуб фитнес центр fitness',
  'Стоматология': 'стоматолог дантист зубной врач зубная клиника стоматологическая клиника',
  'Страхование': 'страховка страховки страховку страховщик страховой агент страховой консультант insurance',
  'Фото и видео': 'фотограф фотография фотосъемка видеограф видеосъемка фотоуслуги видеоуслуги',
  'Цветы': 'цветочный магазин флорист флористика букеты букет flowers',
  'Ювелирные мастерские': 'ювелир ювелирная мастерская ювелирные изделия украшения jewelry',
  'Юридические услуги': 'юрист адвокат юридическая помощь юридическая консультация правовая помощь lawyer',
};
export function matchesService(s: ServiceListing, f: ServiceFilters, translated?: { description?: string; category?: string; city?: string }) {
  const terms = normalizeSearch(f.query ?? '').split(/\s+/).filter(Boolean);
  const categories = listingCategories(s);
  const searchable = normalizeSearch([
    ...categories, ...categories.map(category => categorySearchAliases[category] ?? ''), s.name, s.represented_company, s.category, serviceCategory(s), s.description, s.city, s.address,
    s.listing_kind ? listingKindLabels[s.listing_kind] : '',
    ...(s.branches ?? []).flatMap(branch => [branch.name, branch.city, branch.address]),
    translated?.description ?? '', translated?.category ?? '', translated?.city ?? '',
  ].join(' '));
  // Short abbreviations must not match unrelated words (СТО / стоматология).
  return terms.every(term => term === 'сто' ? searchable.split(' ').includes(term) : searchable.includes(term)) && (!f.city || serviceCities(s).includes('Вся Южная Корея') || serviceCities(s).some(city => locationMatches(city, f.city))) && (!f.category || listingCategories(s).includes(f.category))
    && (!f.language || s.service_languages.some(l => l === f.language))
    && (!f.interpreter || s.has_interpreter)
    && (!f.interpreterLanguage || (s.has_interpreter && s.interpreter_languages.some(l => l === f.interpreterLanguage)));
}
export function safeServiceWebsite(value: string | null) {
  try { const url = new URL(value || ''); return ['https:', 'http:'].includes(url.protocol) ? url.href : null; } catch { return null; }
}
export function locationParts(raw: string) {
  const [name, ...rest] = displayLocation(raw.trim()).normalize('NFKC').split(',').map(part => part.trim());
  const key = serviceCityFilterKey(name);
  const alias: Record<string,string> = {
    'дунпо':'Дунпхо', 'дунпхо':'Дунпхо', 'паран':'Паран', 'чоам':'Чоам',
    'бундан':'Бундан', 'бунданг':'Бундан', 'вундан':'Бундан',
  };
  const district = rest.join(', ') || alias[name.toLowerCase()] || '';
  const area = district.toLowerCase().replace(/ё/g, 'е').replace(/[- ](мен|мён|ып)$/,'').replace(/^дунпо$/, 'дунпхо');
  return { key, name, district, area };
}

export function locationMatches(city: string, selection: string) {
  const wanted = locationParts(selection);
  const actual = locationParts(city);
  return actual.key === wanted.key && (!wanted.area || wanted.area === actual.area);
}
