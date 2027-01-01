'use client';

import {useEffect} from 'react';
import {trackDirectoryEvent} from '../directory-events';

export default function ListingView({id}: {id:string}) {
  useEffect(() => {
    // Wait for the layout analytics effect and cancel discarded mounts.
    const timer = window.setTimeout(() => trackDirectoryEvent('listing_view', id), 0);
    return () => window.clearTimeout(timer);
  }, [id]);
  return null;
}
