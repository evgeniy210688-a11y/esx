import { cache } from 'react';
import type { ServiceListing } from './service-directory';
import type { ProfileContent } from './specialist-content';

export const serviceCacheTag = 'published-service-listings';
export type PublicService = ServiceListing & { profile_content: ProfileContent | null };

export async function serviceRead<T>(path: string): Promise<T> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error('Service database is not configured');
  const response = await fetch(`${url}/rest/v1/${path}`, {
    headers: { apikey: key },
    next: { revalidate: 30, tags: [serviceCacheTag] },
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`Service database unavailable (${response.status})`);
  return response.json() as Promise<T>;
}

function publicListing(row: PublicService): PublicService {
  if (row.id === '8417b8da-4d16-4b95-af27-60e5ba2797dd' && row.address?.trim() === '경기도 안산시 단원구 선부동 1167-19') {
    return { ...row, address: '경기도 안산시 상록구 사동 1167-19' };
  }
  if (row.id === 'c8c58b46-2231-49b4-9355-0c202ffd1952' && row.address?.trim() === '경기도 화성시 향남읍 상신리 1169-2') {
    return { ...row, city: 'Ансан', address: '경기도 안산시 상록구 사동 1169-2' };
  }
  if (row.id === '98108d56-5147-4958-9e93-2d96191f829e' && row.address?.trim() === '경기도 화성시 향남읍 1길 11-5') {
    return { ...row, address: '경기도 화성시 만세구 향남읍 평1길 11-5' };
  }
  if (row.id === '90ded039-a9b8-4014-ad3f-c1f75d08fb1b' && row.address?.trim() === '서울특별시 강남구 사평대로 368, 듀오신논현 9층') {
    return { ...row, address: '서울특별시 서초구 사평대로 368, 듀오신논현 7층, 9층' };
  }
  if (row.id === '43d21123-7c1b-4d53-b8f2-b68660fcfe53' && row.address?.trim() === '경기도 안산시 강변남로 82') {
    return { ...row, city: 'Ансон', address: '경기도 안성시 강변남로 82', description: row.description?.replace('в городе Ансан', 'в городе Ансон') ?? row.description };
  }
  if (row.id === 'e2609e83-8b2f-48fa-b11b-f568e65defe6' && /^(경남|경상남도)김해시분성로335번길12-1$/.test(row.address?.replace(/\s/g, '') ?? '')) {
    return { ...row, city: row.city === 'Инчхон' ? 'Кимхэ' : row.city, address: '경상남도 김해시 분성로335번길 12-1' };
  }
  if (row.id === 'a392e31b-20b4-4353-84a9-b77788acd0f5' && row.address?.trim() === '경기도 안산시 상록구 석두동 973-5, 102호') {
    return { ...row, address: '경기도 안산시 단원구 지곡로4길 26, 102호' };
  }
  if (row.id !== '7bc16af1-797d-4f70-b45b-9a6bb8e3eeb9' || !row.description) return row;
  return { ...row, description: row.description.replace('игру в русский бильярд и снукер', 'игру в русский бильярд') };
}

// Only the published-only view is read. Never resurrect archived/deleted rows
// from the emergency snapshot when a record is absent or the database fails.
export const getPublishedServices = cache(async (): Promise<PublicService[]> => {
  const rows: PublicService[] = [];
  let cursor = '';
  for (;;) {
    const page = await serviceRead<PublicService[]>(
      'esx_public_service_listings?select=*&order=id&limit=100' + (cursor ? `&id=gt.${cursor}` : ''),
    );
    rows.push(...page.map(publicListing));
    if (page.length < 100) return rows;
    const next = page[page.length - 1].id;
    if (next <= cursor) throw new Error('Invalid directory cursor');
    cursor = next;
  }
});

export const getPublishedService = cache(async (id: string): Promise<PublicService | null> => {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return null;
  const rows = await serviceRead<PublicService[]>(`esx_public_service_listings?select=*&id=eq.${id.toLowerCase()}&limit=1`);
  return rows[0] ? publicListing(rows[0]) : null;
});
