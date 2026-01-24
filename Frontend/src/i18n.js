import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

import en from "./locales/en/translation.json";
import am from "./locales/am/translation.json";
import om from "./locales/om/translation.json";
import ti from "./locales/ti/translation.json";
import so from "./locales/so/translation.json";

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: "en",
    supportedLngs: ["en", "am", "om", "ti", "so"],
    detection: {
      order: ["navigator", "localStorage"],
      caches: ["localStorage"]
    },
    resources: {
      en: { translation: en },
      am: { translation: am },
      om: { translation: om },
      ti: { translation: ti },
      so: { translation: so }
    },
    interpolation: { escapeValue: false }
  });

export default i18n;
