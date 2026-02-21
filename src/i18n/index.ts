import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import fr from './fr';
import ar from './ar';

const LANGUAGE_KEY = '@olan_language';

const resources = {
  fr: { translation: fr },
  ar: { translation: ar },
};

i18n.use(initReactI18next).init({
  resources,
  lng: 'fr',
  fallbackLng: 'fr',
  interpolation: {
    escapeValue: false,
  },
  react: {
    useSuspense: false,
  },
});

export const changeLanguage = async (lang: 'fr' | 'ar') => {
  await i18n.changeLanguage(lang);
  await AsyncStorage.setItem(LANGUAGE_KEY, lang);
};

export const loadSavedLanguage = async () => {
  try {
    const savedLang = await AsyncStorage.getItem(LANGUAGE_KEY);
    if (savedLang && (savedLang === 'fr' || savedLang === 'ar')) {
      await i18n.changeLanguage(savedLang);
    }
  } catch (error) {
    console.error('Error loading saved language:', error);
  }
};

export const isRTL = () => i18n.language === 'ar';

export default i18n;
