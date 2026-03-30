// Internationalization utilities
import en from '../locales/en.json';
import fr from '../locales/fr.json';

export type Language = 'en' | 'fr';
export type TranslationKeys = typeof en;

// Translation dictionary
const translations = {
  en,
  fr
} as const;

// Default language
export const DEFAULT_LANGUAGE: Language = 'en';

// Language storage keys
export const LANGUAGE_STORAGE_KEY = 'lonaat-language';

// Get all available languages
export const availableLanguages: { code: Language; name: string; flag: string }[] = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' }
];

// Get stored language preference
export function getStoredLanguage(): Language {
  if (typeof window === 'undefined') return DEFAULT_LANGUAGE;
  
  try {
    const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (stored && Object.keys(translations).includes(stored)) {
      return stored as Language;
    }
  } catch (error) {
    console.warn('Failed to get stored language:', error);
  }
  
  return DEFAULT_LANGUAGE;
}

// Store language preference
export function storeLanguage(language: Language): void {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch (error) {
    console.warn('Failed to store language:', error);
  }
}

// Get browser language
export function getBrowserLanguage(): Language {
  if (typeof window === 'undefined') return DEFAULT_LANGUAGE;
  
  const browserLang = navigator.language.split('-')[0] as Language;
  return Object.keys(translations).includes(browserLang) ? browserLang : DEFAULT_LANGUAGE;
}

// Translation function
export function translate(
  key: string,
  language: Language = getStoredLanguage(),
  params?: Record<string, string | number>
): string {
  const translation = getNestedValue(translations[language], key);
  
  if (!translation) {
    // Fallback to English if key not found in current language
    const fallback = getNestedValue(translations.en, key);
    if (fallback) {
      console.warn(`Translation key "${key}" not found in ${language}, using English fallback`);
      return replaceParams(fallback, params);
    }
    
    // Return key if no translation found
    console.warn(`Translation key "${key}" not found in any language`);
    return key;
  }
  
  return replaceParams(translation, params);
}

// Helper function to get nested object values
function getNestedValue(obj: any, path: string): string | undefined {
  return path.split('.').reduce((current, key) => current?.[key], obj);
}

// Helper function to replace parameters in translations
function replaceParams(text: string, params?: Record<string, string | number>): string {
  if (!params) return text;
  
  return Object.entries(params).reduce(
    (result, [key, value]) => result.replace(new RegExp(`{{${key}}}`, 'g'), String(value)),
    text
  );
}

// Hook for translations
export function useTranslation(language?: Language) {
  const currentLanguage = language || getStoredLanguage();
  
  return {
    t: (key: string, params?: Record<string, string | number>) => translate(key, currentLanguage, params),
    language: currentLanguage,
    setLanguage: storeLanguage,
    availableLanguages
  };
}
