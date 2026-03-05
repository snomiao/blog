export const SUPPORTED_LANGUAGES: Record<string, string> = {
  zh: "Chinese (Simplified)",
  "zh-Hant": "Chinese (Traditional)",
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

function normalizeLangCode(code: string): string {
  const lower = code.toLowerCase();
  if (lower === "zh-tw" || lower === "zh-hk" || lower === "zh-mo" || lower === "zh-hant")
    return "zh-Hant";
  if (lower.startsWith("zh")) return "zh";
  return lower.split("-")[0]!;
}

export function parseAcceptLanguage(header: string | null): string | null {
  if (!header) return null;

  const langs = header
    .split(",")
    .map((entry) => {
      const [lang, q] = entry.trim().split(";q=");
      return { lang: lang!.trim(), q: q ? parseFloat(q) : 1.0 };
    })
    .sort((a, b) => b.q - a.q);

  for (const { lang } of langs) {
    const normalized = normalizeLangCode(lang);
    if (normalized.startsWith("en")) continue;
    if (SUPPORTED_LANGUAGES[normalized]) return normalized;
  }

  return null;
}

export function isValidLang(lang: string): boolean {
  return lang in SUPPORTED_LANGUAGES;
}

export function getLangDisplayName(lang: string): string {
  return SUPPORTED_LANGUAGES[lang] ?? lang;
}
