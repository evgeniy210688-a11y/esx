import chinese from './service-zh-previews.json';
import catalog from './service-ko-previews.json';
import type { TranslationSource } from './service-translations';

const previews: Record<string, Record<string, (string | number)[]>> = { ko: catalog, zh: chinese };
export function servicePreview(language: string, source: TranslationSource) {
  const row = previews[language]?.[source.id];
  if (!row) return;
  // FNV-1a over the same source fields used by translationKey.
  let hash = 2166136261;
  for (const ch of JSON.stringify([source.description, source.city, source.category])) {
    hash = Math.imul(hash ^ ch.charCodeAt(0), 16777619);
  }
  if (row[0] !== (hash >>> 0)) return;
  return { city: String(row[1]), role: String(row[2]), summary: String(row[3]) };
}
