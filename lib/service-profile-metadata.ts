import { displayLocation, type ServiceListing } from './service-directory';
import { publicPageMetadata } from './site-seo';
import { serviceProfilePath } from './service-profile-path';

export function serviceProfileMetadata(data: ServiceListing) {
  if (data.category === 'Магазины и продукты') {
    const branch = data.address?.split(',')[0].trim();
    const location = displayLocation(data.city);
    const title = location === 'Сеул'
      ? data.name + ' в Сеуле — адрес и контакты'
      : [data.name, location, branch && branch.length <= 40 ? branch : 'Адрес и контакты'].filter(Boolean).join(' — ');
    const address = data.address ? ' Адрес: ' + data.address + '.' : '';
    const summary = data.description.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
    const excerpt = summary.length > 105 ? summary.slice(0, 105).replace(/\s+\S*$/, '') + '…' : summary;
    return publicPageMetadata(serviceProfilePath(data.id), title + ' | ESX',
      [address.trim(), excerpt || 'Продукты и контакты магазина в справочнике ESX.'].filter(Boolean).join(' '));
  }
  const identity = [data.name, data.category, displayLocation(data.city)].filter(Boolean).join(' — ');
  const description = `${identity}. Услуги, контакты и адрес в справочнике ESX.`;
  return publicPageMetadata(serviceProfilePath(data.id), `${identity} | ESX`, description);
}
