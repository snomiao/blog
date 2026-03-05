import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { FormattedDate } from "@/components/FormattedDate";
import { Header } from "@/components/Header";
import { StreamingTranslation } from "@/components/StreamingTranslation";
import { isValidLang } from "@/lib/languages";
import { getPost, getPostSlugs, tagToSlug } from "@/lib/posts";
import { generateBlogPostHreflang } from "@/lib/hreflang";
import { useIntlayer } from "next-intlayer/server";
import { getConfiguration } from "intlayer";

export const maxDuration = 60;

export const dynamicParams = true;

interface PageProps {
  params: Promise<{ locale: string; slug: string }>;
}

// Pre-render all committed posts at build time
export async function generateStaticParams() {
  const { internationalization } = getConfiguration();
  const params: Array<{ locale: string; slug: string }> = [];

  for (const locale of internationalization.locales) {
    const localeStr = String(locale);
    for (const slug of getPostSlugs(localeStr)) {
      params.push({ locale: localeStr, slug });
    }
  }

  return params;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const hreflang = generateBlogPostHreflang(locale, slug);

  // For English, just use the English post
  if (locale === "en") {
    const post = await getPost("en", slug);
    if (!post) return {};
    return { title: post.title, description: post.description, ...hreflang };
  }

  // For other locales, check committed translation first, otherwise use English
  const committed = await getPost(locale, slug);
  if (committed) return { title: committed.title, description: committed.description, ...hreflang };

  const english = await getPost("en", slug);
  if (!english) return {};
  return { title: english.title, description: english.description, ...hreflang };
}

function TranslationSkeleton() {
  const { translating, translatingWithAI } = useIntlayer("translation", "en");

  return (
    <div className="translation-skeleton" aria-busy="true" aria-label={translating}>
      {["wide", "medium", "wide", "short", "wide", "medium", "wide", "wide", "short"].map(
        (size, i) => (
          <div key={i} className={`skeleton-line skeleton-line--${size}`} />
        ),
      )}
      <p className="translation-notice">{translatingWithAI}</p>
    </div>
  );
}

async function PostContent({ locale, slug }: { locale: string; slug: string }) {
  // For English, render directly (no translation)
  if (locale === "en") {
    const post = await getPost("en", slug);
    if (!post) notFound();
    return <div dangerouslySetInnerHTML={{ __html: post.contentHtml }} />;
  }

  // For other locales, check if valid
  if (!isValidLang(locale)) notFound();

  // Fast path: committed translation already on disk (after a rebuild)
  const committed = await getPost(locale, slug);
  if (committed) {
    return <div dangerouslySetInnerHTML={{ __html: committed.contentHtml }} />;
  }

  // Ensure English source exists
  const english = await getPost("en", slug);
  if (!english) notFound();

  // Stream the translation to the client
  return <StreamingTranslation locale={locale} slug={slug} />;
}

export default async function BlogPostPage({ params }: PageProps) {
  const { locale, slug } = await params;
  const { lastUpdated } = useIntlayer("translation", locale);

  // Load the post to get metadata for shell
  const post = await getPost(locale, slug);
  const english = locale !== "en" ? await getPost("en", slug) : null;

  // If no post in the requested locale and no English source, 404
  if (!post && !english) notFound();

  const displayTitle = post?.title ?? english?.title ?? "";
  const displayDate = post?.pubDate ?? english?.pubDate ?? new Date();
  const displayUpdatedDate = post?.updatedDate ?? english?.updatedDate;
  const displayTags = post?.tags ?? english?.tags ?? [];
  const readingTime = post?.readingTime ?? english?.readingTime;

  const description = post?.description ?? english?.description ?? "";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: displayTitle,
    description,
    datePublished: displayDate.toISOString(),
    ...(displayUpdatedDate && { dateModified: displayUpdatedDate.toISOString() }),
    author: { "@type": "Person", name: "snomiao", url: "https://snomiao.com" },
    url: `https://blog.snomiao.com/${locale}/blog/${slug}`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Header />
      <main id="main-content">
        <article>
          <div className="prose">
            {/* Shell — renders immediately */}
            <div className="post-title">
              <div className="post-date">
                <FormattedDate date={displayDate} />
                {readingTime && <span className="reading-time"> · {readingTime} min read</span>}
                {displayUpdatedDate && (
                  <div className="last-updated">
                    {lastUpdated}
                    <FormattedDate date={displayUpdatedDate} />
                  </div>
                )}
              </div>
              <h1>{displayTitle}</h1>
              {displayTags.length > 0 && (
                <div className="post-tags post-tags--centered">
                  {displayTags.map((tag) => (
                    <Link
                      key={tag}
                      href={`/${locale}/blog/tags/${tagToSlug(tag)}/`}
                      className="tag"
                    >
                      {tag}
                    </Link>
                  ))}
                </div>
              )}
              <hr />
            </div>
            {/* Content — streams in via Suspense for non-English */}
            <Suspense fallback={locale !== "en" ? <TranslationSkeleton /> : null}>
              <PostContent locale={locale} slug={slug} />
            </Suspense>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
