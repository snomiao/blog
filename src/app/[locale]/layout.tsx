import { ReactNode } from "react";
import { getConfiguration } from "intlayer";

interface LocaleLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

export async function generateStaticParams() {
  const { internationalization } = getConfiguration();
  return internationalization.locales.map((locale) => ({ locale: String(locale) }));
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  await params; // Ensure params is consumed
  return children;
}
