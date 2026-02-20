import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.CHINESE,
      Locales.CHINESE_TRADITIONAL,
      Locales.JAPANESE,
      Locales.KOREAN,
      Locales.SPANISH,
      Locales.FRENCH,
      Locales.GERMAN,
      Locales.ARABIC,
      Locales.PORTUGUESE,
      Locales.RUSSIAN,
      Locales.HINDI,
      Locales.ITALIAN,
      Locales.DUTCH,
      Locales.POLISH,
      Locales.TURKISH,
      Locales.VIETNAMESE,
      Locales.THAI,
      Locales.INDONESIAN,
      Locales.HEBREW,
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
