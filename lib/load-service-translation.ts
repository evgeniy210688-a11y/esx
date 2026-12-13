import { preparedTranslations, translationKey, validTranslation, type TranslationSource, type ServiceTranslation } from './service-translations';

const storageKey = 'esx-service-translations-v1';
function readStored(): Record<string, ServiceTranslation> {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(storageKey) || '{}');
    if (stored && typeof stored === 'object' && !Array.isArray(stored)) {
      return Object.fromEntries(Object.entries(stored).filter(([, value]) => validTranslation(value)));
    }
  } catch { /* Unavailable or invalid storage must not prevent translation. */ }
  return {};
}

export async function loadServiceTranslation(language: string, source: TranslationSource, signal: AbortSignal): Promise<ServiceTranslation> {
  signal.throwIfAborted();
  const key = translationKey(language, source);
  const existing = preparedTranslations[key] ?? readStored()[key];
  if (existing) return existing;
  const response = await fetch('/api/services/translate', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: source.id, target: language }), signal,
  });
  if (!response.ok) {
    const failure = await response.json().catch(() => null);
    if ([429, 503].includes(response.status) || failure?.code === 'credit_balance_exhausted' || failure?.code === 'insufficient_quota') {
      throw new Error('Translation paused');
    }
    throw new Error('Translation unavailable');
  }
  const value: unknown = await response.json();
  if (!validTranslation(value)) throw new Error('Invalid translation');
  signal.throwIfAborted();
  try {
    // Read again so concurrent directory translations are preserved.
    localStorage.setItem(storageKey, JSON.stringify(Object.fromEntries(
      Object.entries({ ...readStored(), [key]: value }).slice(-500),
    )));
  } catch { /* Full or disabled storage is optional. */ }
  return value;
}
