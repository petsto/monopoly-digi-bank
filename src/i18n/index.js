import en from './locales/en'

/**
 * To add a language: copy locales/en.js, translate the values, and add a line here.
 *   id:       saved in localStorage - do not rename. Also shown (uppercased) as the short label,
 *   name:     the language's own name for itself,
 *   lang:     value for <html lang>.
 */
export const LOCALES = [
  { id: 'en', name: 'English', lang: 'en', messages: en },
]

export const DEFAULT_LOCALE = LOCALES[0]

export function findLocale(id) {
  return LOCALES.find(locale => locale.id === id)
}

/** First of the browser's preferred languages that we support. */
export function detectLocaleId() {
  const preferred = (navigator.languages ?? []).map(tag => tag.toLowerCase().split('-')[0])
  return preferred.find(findLocale) ?? DEFAULT_LOCALE.id
}
