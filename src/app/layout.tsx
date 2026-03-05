import type { Metadata } from "next";
import "./globals.css";
import "highlight.js/styles/github.css";
import { IntlayerClientProvider } from "next-intlayer";
import { IntlayerServerProvider, useLocale } from "next-intlayer/server";

export const metadata: Metadata = {
  title: {
    default: "snomiao blog",
    template: "%s | snomiao blog",
  },
  description:
    "snomiao's blog - thoughts on software, TypeScript, AI tools, and developer productivity",
  metadataBase: new URL("https://blog.snomiao.com"),
  openGraph: {
    type: "website",
    siteName: "snomiao blog",
    title: "snomiao blog",
    description:
      "snomiao's blog - thoughts on software, TypeScript, AI tools, and developer productivity",
    url: "https://blog.snomiao.com",
  },
  twitter: {
    card: "summary",
    title: "snomiao blog",
    description:
      "snomiao's blog - thoughts on software, TypeScript, AI tools, and developer productivity",
  },
  robots: {
    index: true,
    follow: true,
  },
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
          <body>
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify({
                  "@context": "https://schema.org",
                  "@type": "WebSite",
                  name: "snomiao blog",
                  url: "https://blog.snomiao.com",
                  author: {
                    "@type": "Person",
                    name: "snomiao",
                    url: "https://snomiao.com",
                  },
                }),
              }}
            />
            <a href="#main-content" className="skip-nav">
              Skip to content
            </a>
            {children}
          </body>
        </html>
      </IntlayerClientProvider>
    </IntlayerServerProvider>
  );
}
