import { directoryTopics, topicListings } from '@/lib/directory-topics';
import type { ServiceListing } from '@/lib/service-directory';
import { profileSchema } from '@/lib/service-profile-metadata';
import ListingProfile from './ListingProfile';

export function ProfileMarkup({ data }: { data: ServiceListing }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{
      __html: JSON.stringify(profileSchema(data)).replace(/</g, '\\u003c'),
  }} />;
}

export default function PublicProfile({ data }: { data: ServiceListing }) {
  const guide = directoryTopics.find(topic => topic.city && topicListings(topic, [data]).length);
  return <>
    <ProfileMarkup data={data} />
    <ListingProfile data={data} cityGuide={guide && {slug:guide.slug, title:guide.title}} />
  </>;
}
