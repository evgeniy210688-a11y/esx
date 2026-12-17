import MobileHome from './design/MobileHome';
import SitePage from './design/SitePage';

import { publicPageMetadata } from '@/lib/site-seo';
export const metadata = publicPageMetadata('/', 'ESX — справочник компаний и русскоязычных специалистов в Южной Корее', 'Справочник услуг в Южной Корее: страхование и страховка, юристы, переводчики, помощь с визой и ID-картой (айди-картой). Поиск специалистов по городу и языку.');

export default function HomePage() {
  return <MobileHome><SitePage /></MobileHome>;
}
