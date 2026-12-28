'use client';

import { trackDirectoryEvent } from '../directory-events';
import { useEffect, useState } from 'react';

const key = 'esx-saved-services';

function readSaved() {
  try {
    const ids = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(ids) ? ids.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function useSavedServices() {
  const [saved, setSaved] = useState<string[]>([]);
  useEffect(() => {
    const refresh = () => setSaved(readSaved());
    refresh();
    window.addEventListener('pageshow', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('pageshow', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  function bookmark(id: string) {
    const next = saved.includes(id) ? saved.filter(value => value !== id) : [...saved, id];
    setSaved(next);
    trackDirectoryEvent(next.includes(id) ? 'favorite_add' : 'favorite_remove', id);
    try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* Keep in memory when storage is unavailable. */ }
  }

  return { saved, bookmark };
}
