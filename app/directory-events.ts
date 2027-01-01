type DirectoryEvent = 'listing_view' | 'address_copy' | 'favorite_add' | 'favorite_remove' | 'banner_click' | 'contact_qr_open'
  | 'contact_vcard_click' | 'contact_phone_click' | 'contact_email_click' | 'contact_link_click';

const validListingId = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;

export function trackDirectoryEvent(event: DirectoryEvent, id: string, channel?: 'instagram'|'facebook'|'other') {
  if (!window.esxGoogleAnalyticsReady || !validListingId.test(id)) return;
  window.gtag?.('event', event, {
    listing_id: id,
    interface_language: document.documentElement.lang,
    ...(channel ? {contact_channel: channel} : {}),
  });
}

// Only pass the public listing ID and fixed labels. Never send link targets or contact text.
export function trackDirectoryClick(event: MouseEvent) {
  const el = event.target instanceof Element ? event.target.closest<HTMLElement>('a,button') : null;
  if (!el) return;
  const {bannerId,contactQr,contactSave} = el.dataset;
  if (el.dataset.listingOpen && el.getAttribute('aria-expanded') === 'false') {
    return trackDirectoryEvent('listing_view', el.dataset.listingOpen);
  }
  if (el.getAttribute('target') === 'esxKoreaMap') {
    if (!window.esxGoogleAnalyticsReady) return;
    const id = el.dataset.mapListing;
    window.gtag?.('event', 'map_open', {
      interface_language: document.documentElement.lang,
      ...(id && validListingId.test(id) ? {listing_id:id} : {}),
    });
    return;
  }
  if (bannerId) return trackDirectoryEvent('banner_click', bannerId);
  if (contactQr) return trackDirectoryEvent('contact_qr_open', contactQr);
  if (contactSave) return trackDirectoryEvent('contact_vcard_click', contactSave);
  const id = el.closest<HTMLElement>('[data-contact-id]')?.dataset.contactId;
  if (!id || !(el instanceof HTMLAnchorElement)) return;
  if (el.protocol === 'tel:') return trackDirectoryEvent('contact_phone_click', id);
  if (el.protocol === 'mailto:') return trackDirectoryEvent('contact_email_click', id);
  const host = el.hostname;
  const channel = /(^|\.)instagram\.com$/.test(host) ? 'instagram'
    : /(^|\.)(facebook\.com|fb\.com|fb\.me)$/.test(host) ? 'facebook' : 'other';
  trackDirectoryEvent('contact_link_click', id, channel);
}
