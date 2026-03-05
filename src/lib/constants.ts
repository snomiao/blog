// Blog locales that have content directories
export const BLOG_LOCALES = [
  "en",
  "zh",
  "zh-Hant",
  "ja",
  "ko",
  "es",
  "fr",
  "de",
  "ar",
  "pt",
  "ru",
  "hi",
  "it",
  "nl",
  "pl",
  "tr",
  "vi",
  "th",
  "id",
  "he",
] as const;

export type BlogLocale = (typeof BLOG_LOCALES)[number];

// Native language names for display
export const LOCALE_LABELS: Record<string, string> = {
  en: "English",
  zh: "简体中文",
  "zh-Hant": "繁體中文",
  ja: "日本語",
  ko: "한국어",
  es: "Español",
  fr: "Français",
  de: "Deutsch",
  ar: "العربية",
  pt: "Português",
  ru: "Русский",
  hi: "हिन्दी",
  it: "Italiano",
  nl: "Nederlands",
  pl: "Polski",
  tr: "Türkçe",
  vi: "Tiếng Việt",
  th: "ไทย",
  id: "Bahasa Indonesia",
  he: "עברית",
};

// BCP47 language tags for SEO
export const LANG_TAGS: Record<string, string> = {
  en: "en",
  zh: "zh-Hans",
  "zh-Hant": "zh-Hant",
  ja: "ja",
  ko: "ko",
  es: "es",
  fr: "fr",
  de: "de",
  ar: "ar",
  pt: "pt",
  ru: "ru",
  hi: "hi",
  it: "it",
  nl: "nl",
  pl: "pl",
  tr: "tr",
  vi: "vi",
  th: "th",
  id: "id",
  he: "he",
};

// Right-to-left locales
export const RTL_LOCALES = ["ar", "he"] as const;

export function isRTL(locale: string): boolean {
  return RTL_LOCALES.includes(locale as (typeof RTL_LOCALES)[number]);
}

export function getLocaleLabel(locale: string): string {
  return LOCALE_LABELS[locale] ?? locale;
}

export function getLangTag(locale: string): string {
  return LANG_TAGS[locale] ?? locale;
}

// Full language names for translation API
export const LOCALE_NAMES: Record<string, string> = {
  zh: "Simplified Chinese",
  "zh-Hant": "Traditional Chinese",
  ja: "Japanese",
  ko: "Korean",
  es: "Spanish",
  fr: "French",
  de: "German",
  ar: "Arabic",
  pt: "Portuguese",
  ru: "Russian",
  hi: "Hindi",
  it: "Italian",
  nl: "Dutch",
  pl: "Polish",
  tr: "Turkish",
  vi: "Vietnamese",
  th: "Thai",
  id: "Indonesian",
  he: "Hebrew",
};

// Date locale mapping
export function getDateLocale(locale: string): string {
  const dateLocaleMap: Record<string, string> = {
    en: "en-US",
    zh: "zh-CN",
    "zh-Hant": "zh-TW",
    ja: "ja-JP",
    ko: "ko-KR",
    es: "es-ES",
    fr: "fr-FR",
    de: "de-DE",
    ar: "ar-SA",
    pt: "pt-PT",
    ru: "ru-RU",
    hi: "hi-IN",
    it: "it-IT",
    nl: "nl-NL",
    pl: "pl-PL",
    tr: "tr-TR",
    vi: "vi-VN",
    th: "th-TH",
    id: "id-ID",
    he: "he-IL",
  };
  return dateLocaleMap[locale] || "en-US";
}
