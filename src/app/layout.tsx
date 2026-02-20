import type { Metadata } from "next";
import "./globals.css";
import { IntlayerClientProvider } from "next-intlayer";
import { IntlayerServerProvider, useLocale } from "next-intlayer/server";

export const metadata: Metadata = {
  title: {
    default: "snomiao blog",
    template: "%s | snomiao blog",
  },
  description: "snomiao's personal blog",
  metadataBase: new URL("https://blog.snomiao.com"),
};

const RTL_LOCALES = ["ar", "he"];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const { locale } = useLocale();
  const dir = RTL_LOCALES.includes(locale) ? "rtl" : "ltr";

  return (
    <IntlayerServerProvider>
      <IntlayerClientProvider>
        <html lang={locale} dir={dir}>
          <head>
            <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
            <link rel="icon" href="/favicon.ico" />
            <link
              rel="preload"
              href="/fonts/atkinson-regular.woff"
              as="font"
              type="font/woff"
              crossOrigin=""
            />
            <link
              rel="preload"
              href="/fonts/atkinson-bold.woff"
              as="font"
              type="font/woff"
              crossOrigin=""
            />
            <link rel="alternate" type="application/rss+xml" title="snomiao blog" href="/api/rss" />
          </head>
          <body>{children}</body>
        </html>
      </IntlayerClientProvider>
    </IntlayerServerProvider>
  );
}
