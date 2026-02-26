import { Globe } from 'lucide-react'
import { useTranslation } from '../hooks/useTranslation'

const languages = {
  en: { name: 'English', flag: '🇺🇸' },
  am: { name: 'አማርኛ', flag: '🇪🇹' },
  om: { name: 'Afaan Oromoo', flag: '🇪🇹' },
  ti: { name: 'ትግርኛ', flag: '🇪🇹' },
  so: { name: 'Soomaali', flag: '🇸🇴' }
}

const LanguageIndicator = () => {
  const { i18n } = useTranslation()
  const currentLang = languages[i18n.language] || languages.en

  const cycleLanguage = () => {
    const langCodes = Object.keys(languages)
    const currentIndex = langCodes.indexOf(i18n.language)
    const nextIndex = (currentIndex + 1) % langCodes.length
    const nextLang = langCodes[nextIndex]
    
    i18n.changeLanguage(nextLang)
    localStorage.setItem('i18nextLng', nextLang)
    window.location.reload() // Force reload to update API headers
  }

  return (
    <button
      onClick={cycleLanguage}
      className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-200 group"
      title={`Current: ${currentLang.name} (Click to change)`}
    >
      <Globe className="w-4 h-4 text-gray-600 dark:text-gray-400 group-hover:text-primary-600 dark:group-hover:text-primary-400" />
      <span className="text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-primary-600 dark:group-hover:text-primary-400">
        {currentLang.flag}
      </span>
    </button>
  )
}

export default LanguageIndicator
