import {getPublishedService} from '@/lib/service-live';
import {card} from '@/lib/contact-vcard';

export async function GET(_request: Request, {params}: {params: Promise<{id:string}>}) {
  const {id} = await params;
  const listing = await getPublishedService(id);
  if (!listing) return new Response(null, {status:404});
  return new Response(card(listing), {
    headers: {
      'Content-Type': 'text/vcard; charset=utf-8',
      'Content-Disposition': 'inline; filename="ESX-'+listing.id+'.vcf"',
      'X-Robots-Tag': 'noindex',
    },
  });
}
