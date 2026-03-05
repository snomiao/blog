import type { MetadataRoute } from "next";
import { SUPPORTED_LANGUAGES } from "@/lib/languages";
import { getAllEnglishPosts, getPostSlugs } from "@/lib/posts";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://blog.snomiao.com";
  const posts = await getAllEnglishPosts();

  const englishEntries: MetadataRoute.Sitemap = posts.map((p) => ({
    url: `${baseUrl}/en/blog/${p.slug}`,
    lastModified: p.updatedDate ?? p.pubDate,
  }));

  const translatedEntries: MetadataRoute.Sitemap = [];
  for (const lang of Object.keys(SUPPORTED_LANGUAGES)) {
    for (const slug of getPostSlugs(lang)) {
      translatedEntries.push({ url: `${baseUrl}/${lang}/blog/${slug}` });
    }
  }

  return [
    { url: `${baseUrl}/en` },
    { url: `${baseUrl}/en/blog` },
    { url: `${baseUrl}/en/about` },
    ...englishEntries,
    ...translatedEntries,
  ];
}
