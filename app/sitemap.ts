import {guidePath,languages,topics} from './services/insurance/content';
import { directoryTopics } from '@/lib/directory-topics';
import type { MetadataRoute } from 'next';
import { siteOrigin } from '@/lib/site-seo';
import { getPublishedServices } from '@/lib/service-live';
import { connection } from 'next/server';
import { serviceProfilePath } from '@/lib/service-profile-path';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const publishedServices = await getPublishedServices();
  const pages = ['/', '/services', '/ru/services', '/ko/services', '/en/services', '/zh/services', '/about', '/contact', '/advertising', '/korea', '/legal', '/map/index.html'];
  return [
    ...pages.map(path => ({ url: siteOrigin + path })),
    ...topics.flatMap(topic=>languages.map(lang=>({
      url: siteOrigin+guidePath(lang,topic),
      alternates: {languages:Object.fromEntries(languages.map(l=>[l,siteOrigin+guidePath(l,topic)]))},
    }))),
    ...directoryTopics.filter(topic=>topic.slug!=='insurance').map(topic => ({ url: siteOrigin + '/services/category/' + topic.slug })),
    ...publishedServices.map(listing => ({ url: siteOrigin + serviceProfilePath(listing.id) })),
  ];
}
