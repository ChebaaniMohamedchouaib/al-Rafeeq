import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import ar from './ar.json';
import en from './en.json';

const resources = {
  ar: { translation: ar },
  en: { translation: en }
};

// 1. تهيئة اللغة فوراً لتفادي خطأ (NO_I18NEXT_INSTANCE)
i18n
  .use(initReactI18next)
  .init({
    compatibilityJSON: 'v4',
    resources,
    lng: 'ar', // اللغة الافتراضية
    fallbackLng: 'ar',
    interpolation: { escapeValue: false }
  });

// 2. جلب اللغة المحفوظة بأمان دون التسبب في خطأ (window is not defined)
const loadSavedLanguage = async () => {
  try {
    // نوقف العملية إذا كنا في بيئة الخادم (Server/Node.js)
    if (Platform.OS === 'web' && typeof window === 'undefined') return;
    
    const savedLanguage = await AsyncStorage.getItem('language');
    if (savedLanguage) {
      await i18n.changeLanguage(savedLanguage);
    }
  } catch (error) {
    console.error("خطأ في جلب اللغة:", error);
  }
};

loadSavedLanguage();

export default i18n;