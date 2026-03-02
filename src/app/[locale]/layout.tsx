import { ReactNode } from "react";
import { getConfiguration } from "intlayer";
import { IntlayerServerProvider } from "next-intlayer/server";
import { isRTL, getLangTag } from "@/lib/constants";

interface LocaleLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

export async function generateStaticParams() {
  const { internationalization } = getConfiguration();
  return internationalization.locales.map((locale) => ({ locale: String(locale) }));
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;
  const dir = isRTL(locale) ? "rtl" : "ltr";
  const lang = getLangTag(locale);

  return (
    <IntlayerServerProvider locale={locale}>
      <div lang={lang} dir={dir}>
        {children}
      </div>
    </IntlayerServerProvider>
  );
}
