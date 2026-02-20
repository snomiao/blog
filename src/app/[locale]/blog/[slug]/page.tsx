import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { after } from "next/server";
import { remark } from "remark";
import remarkGfm from "remark-gfm";
import remarkHtml from "remark-html";
import { Footer } from "@/components/Footer";
import { FormattedDate } from "@/components/FormattedDate";
import { Header } from "@/components/Header";
import { buildTranslatedMarkdown, commitTranslationToGitHub } from "@/lib/github";
import { isValidLang } from "@/lib/languages";
import { getPost, getPostSlugs } from "@/lib/posts";
import { translatePost } from "@/lib/translate";
import { useIntlayer } from "next-intlayer/server";
import { getConfiguration } from "intlayer";

export const maxDuration = 60;

// Force dynamic for non-English locales so after() fires reliably.
// English posts are static. Translated posts become static after commit-back.
export const dynamic = "force-dynamic";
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

  // For English, just use the English post
  if (locale === "en") {
    const post = await getPost("en", slug);
    if (!post) return {};
    return { title: post.title, description: post.description };
  }

  // For other locales, check committed translation first, otherwise use English
  const committed = await getPost(locale, slug);
  if (committed) return { title: committed.title, description: committed.description };

  const english = await getPost("en", slug);
  if (!english) return {};
  return { title: english.title, description: english.description };
}

function TranslationSkeleton() {
  const { translating, translatingWithAI } = useIntlayer("pages").translation;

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
  const { translationError } = useIntlayer("pages").translation;

  // For English, render directly (no translation)
  if (locale === "en") {
    const post = await getPost("en", slug);
    if (!post) notFound();
    return <div dangerouslySetInnerHTML={{ __html: post.contentHtml }} />;
  }

  // For other locales, check if valid and attempt translation
  if (!isValidLang(locale)) notFound();

  // Fast path: committed translation already on disk (after a rebuild)
  const committed = await getPost(locale, slug);
  if (committed) {
    return <div dangerouslySetInnerHTML={{ __html: committed.contentHtml }} />;
  }

  // Fetch English source for translation
  const english = await getPost("en", slug);
  if (!english) notFound();

  // Translate via AI (OpenAI gpt-4o-mini)
  let translation;
  try {
    translation = await translatePost(
      english.title,
      english.description,
      english.rawContent,
      locale,
    );
  } catch (err) {
    console.error(`[translate] Failed for ${locale}/${slug}:`, err);
    return (
      <>
        <p className="translation-error">{translationError}</p>
        <div dangerouslySetInnerHTML={{ __html: english.contentHtml }} />
      </>
    );
  }

  // Commit translated markdown to GitHub after response is sent
  after(async () => {
    try {
      const md = buildTranslatedMarkdown(slug, translation, english);
      await commitTranslationToGitHub(locale, slug, md);
      console.log(`[commit-back] ${locale}/${slug} committed`);
    } catch (err) {
      console.error(`[commit-back] Failed for ${locale}/${slug}:`, err);
    }
  });

  // Render translated markdown to HTML
  const html = await remark()
    .use(remarkGfm)
    .use(remarkHtml, { sanitize: false })
    .process(translation.translatedContent);

  return <div dangerouslySetInnerHTML={{ __html: html.toString() }} />;
}

export default async function BlogPostPage({ params }: PageProps) {
  const { locale, slug } = await params;
  const { lastUpdated } = useIntlayer("pages").translation;

  // Load the post to get metadata for shell
  const post = await getPost(locale, slug);
  const english = locale !== "en" ? await getPost("en", slug) : null;

  // If no post in the requested locale and no English source, 404
  if (!post && !english) notFound();

  const displayTitle = post?.title ?? english?.title ?? "";
  const displayDate = post?.pubDate ?? english?.pubDate ?? new Date();
  const displayUpdatedDate = post?.updatedDate ?? english?.updatedDate;

  return (
    <>
      <Header />
      <main>
        <article>
          <div className="prose">
            {/* Shell — renders immediately */}
            <div className="post-title">
              <div className="post-date">
                <FormattedDate date={displayDate} />
                {displayUpdatedDate && (
                  <div className="last-updated">
                    {lastUpdated}
                    <FormattedDate date={displayUpdatedDate} />
                  </div>
                )}
              </div>
              <h1>{displayTitle}</h1>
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
