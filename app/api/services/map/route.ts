import { getPublishedServices } from '@/lib/service-live';
import { isPersonalListing, listingCategories } from '@/lib/service-directory';
import { serviceProfilePath } from '@/lib/service-profile-path';

export async function GET() {
  try {
    const rows = (await getPublishedServices()).filter(row => !isPersonalListing(row))
      .map(row => ({
        name: row.name, categories: listingCategories(row), city: row.city,
        address: row.address, phone: row.phone, path: serviceProfilePath(row.id),
      })).sort((a,b) => a.name.localeCompare(b.name,'ru') || a.path.localeCompare(b.path));
    return Response.json(rows, {headers: {
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'public, max-age=0, s-maxage=30',
    }});
  } catch {
    return Response.json({error:'Directory temporarily unavailable'}, {status:503});
  }
}
