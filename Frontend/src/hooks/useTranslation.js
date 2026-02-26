import { useCallback, useEffect, useMemo, useState } from 'react'

import en from '../locales/en/translation.json'
import am from '../locales/am/translation.json'
import om from '../locales/om/translation.json'
import ti from '../locales/ti/translation.json'
import so from '../locales/so/translation.json'

const DEFAULT_LANGUAGE = 'en'
const STORAGE_KEY = 'i18nextLng'

const RESOURCES = {
  en,
  am,
  om,
  ti,
  so,
}

function getStoredLanguage() {
  const stored = localStorage.getItem(STORAGE_KEY)
  return stored || DEFAULT_LANGUAGE
}

function getValueByPath(obj, path) {
  if (!obj || !path) return undefined
  const parts = String(path).split('.')
  let cur = obj
  for (const p of parts) {
    if (cur && Object.prototype.hasOwnProperty.call(cur, p)) {
      cur = cur[p]
    } else {
      return undefined
    }
  }
  return cur
}

export function useTranslation() {
  const [language, setLanguage] = useState(() => getStoredLanguage())

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === STORAGE_KEY) {
        setLanguage(e.newValue || DEFAULT_LANGUAGE)
      }
    }

    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const t = useCallback(
    (keyOrText) => {
      const key = String(keyOrText)
      const currentDict = RESOURCES[language] || RESOURCES[DEFAULT_LANGUAGE] || {}
      const fallbackDict = RESOURCES[DEFAULT_LANGUAGE] || {}

      const currentValue = getValueByPath(currentDict, key)
      if (typeof currentValue === 'string') return currentValue

      const fallbackValue = getValueByPath(fallbackDict, key)
      if (typeof fallbackValue === 'string') return fallbackValue

      return key
    },
    [language]
  )

  const changeLanguage = useCallback((nextLang) => {
    const lang = nextLang || DEFAULT_LANGUAGE
    localStorage.setItem(STORAGE_KEY, lang)
    setLanguage(lang)
  }, [])

  const i18n = useMemo(
    () => ({
      language,
      changeLanguage,
    }),
    [language, changeLanguage]
  )

  return { t, i18n }
}
