import { BLOG_LOCALES, getLangTag } from "./constants";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "https://blog.snomiao.com";

export interface HreflangMetadata {
  alternates: {
    canonical: string;
    languages: Record<string, string>;
  };
}

/**
 * Generate hreflang metadata for SEO
 * This helps search engines understand language variants of the same page
 */
export function generateHreflangMetadata(locale: string, path: string): HreflangMetadata {
  const languages: Record<string, string> = {};

  for (const loc of BLOG_LOCALES) {
    const langTag = getLangTag(loc);
    languages[langTag] = `${BASE_URL}/${loc}${path}`;
  }

  // x-default points to English version
  languages["x-default"] = `${BASE_URL}/en${path}`;

  return {
    alternates: {
      canonical: `${BASE_URL}/${locale}${path}`,
      languages,
    },
  };
}

/**
 * Generate hreflang metadata specifically for blog posts
 */
export function generateBlogPostHreflang(locale: string, slug: string): HreflangMetadata {
  return generateHreflangMetadata(locale, `/blog/${slug}`);
}

/**
 * Generate hreflang metadata for the blog index
 */
export function generateBlogIndexHreflang(locale: string): HreflangMetadata {
  return generateHreflangMetadata(locale, "/blog");
}
