import { companyPhones } from './service-media';
import { listingCity } from './directory-topics';
import { isPersonalListing, displayLocation, type ServiceListing } from './service-directory';
import { publicPageMetadata, siteOrigin } from './site-seo';
import { serviceProfilePath } from './service-profile-path';

export function serviceProfileMetadata(data: ServiceListing) {
  const location = listingCity(data) || displayLocation(data.city);
  const summary = data.description.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
  const excerpt = summary.length > 105 ? summary.slice(0, 105).replace(/\s+\S*$/, '') + '…' : summary;
  if (data.category === 'Магазины и продукты') {
    const branch = data.address?.split(',')[0].trim();
    const title = location === 'Сеул'
      ? data.name + ' в Сеуле — адрес, карта и контакты'
      : [data.name, location, branch && branch.length <= 40 ? branch : 'Адрес и контакты'].filter(Boolean).join(' — ');
    const address = data.address ? ' Адрес: ' + data.address + '.' : '';
    return publicPageMetadata(serviceProfilePath(data.id), title + ' | ESX',
      [location === 'Сеул' && /^fortune food market$/i.test(data.name.trim())
        ? data.name + ' — русские продукты в Сеуле, район Чунгу. Посмотрите адрес на карте и контакты магазина.'
        : excerpt.includes(data.name) ? excerpt : data.name + ' — ' + (excerpt || 'продукты и контакты магазина в справочнике ESX.'), address.trim()].filter(Boolean).join(' '));
  }
  const identity = [data.name, data.category, location].filter(Boolean).join(' — ');
  const description = `${identity}. ${excerpt || 'Контакты в справочнике ESX.'}`;
  return publicPageMetadata(serviceProfilePath(data.id), `${identity} | ESX`, description);
}

export function profileSchema(data: ServiceListing) {
  const url = siteOrigin + serviceProfilePath(data.id);
  const personal = isPersonalListing(data);
  const address = data.address?.trim();
  const telephone = companyPhones(data).find(phone => phone.type !== 'fax')?.number;
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage', url, name: data.name,
    mainEntity: {
      '@id': url + '#profile', url, name: data.name,
      '@type': personal ? 'Person' : address ? 'LocalBusiness' : 'Organization',
      ...(personal ? {} : { address: address || undefined, telephone }),
    },
  };
}
