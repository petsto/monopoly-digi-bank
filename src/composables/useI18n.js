import { computed, watchEffect } from 'vue'
import { useLocalStorage } from '@vueuse/core'
import { DEFAULT_LOCALE, LOCALES, detectLocaleId, findLocale } from '../i18n'

const localeId = useLocalStorage('monopoly-bank-locale', detectLocaleId())
if (!findLocale(localeId.value)) localeId.value = DEFAULT_LOCALE.id

const locale = computed(() => findLocale(localeId.value) ?? DEFAULT_LOCALE)

/** Translate a message key, filling in {placeholders}. Falls back to English. */
function t(key, params = {}) {
  const message = locale.value.messages[key] ?? DEFAULT_LOCALE.messages[key] ?? key
  return message.replace(/\{(\w+)\}/g, (placeholder, name) => params[name] ?? placeholder)
}

watchEffect(() => {
  document.documentElement.lang = locale.value.lang
  document.title = `${t('app.title')} 🎩`
})

export function useI18n() {
  return { LOCALES, localeId, locale, t }
}
