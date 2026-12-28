import { displayLocation, type ServiceListing } from './service-directory';
import { publicPageMetadata } from './site-seo';
import { serviceProfilePath } from './service-profile-path';

export function serviceProfileMetadata(data: ServiceListing) {
  if (data.category === 'Магазины и продукты' && data.city.trim() === 'Сеул') {
    const address = data.address ? ' Адрес: ' + data.address + '.' : '';
    const summary = data.description.split(/\n/)[0].trim().slice(0,125);
    return publicPageMetadata(serviceProfilePath(data.id),
      data.name + ' в Сеуле — продукты, адрес и контакты | ESX',
      summary + address);
  }
  const identity = [data.name, data.category, displayLocation(data.city)].filter(Boolean).join(' — ');
  const description = `${identity}. Услуги, контакты и адрес в справочнике ESX.`;
  return publicPageMetadata(serviceProfilePath(data.id), `${identity} | ESX`, description);
}
