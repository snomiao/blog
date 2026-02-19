import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { after } from "next/server";

export const maxDuration = 60;
import { remark } from "remark";
import remarkGfm from "remark-gfm";
import remarkHtml from "remark-html";
import { Footer } from "@/components/Footer";
import { FormattedDate } from "@/components/FormattedDate";
import { Header } from "@/components/Header";
import { buildTranslatedMarkdown, commitTranslationToGitHub } from "@/lib/github";
import { isValidLang, SUPPORTED_LANGUAGES } from "@/lib/languages";
import { getPost, getPostSlugs } from "@/lib/posts";
import { translatePost } from "@/lib/translate";

// Force dynamic so after() fires reliably.
// Once commit-back pushes the translation to GitHub, Vercel rebuilds and
// generateStaticParams includes the new slug → page becomes truly static.
export const dynamic = "force-dynamic";
export const dynamicParams = true;

interface PageProps {
  params: Promise<{ lang: string; slug: string }>;
}

// Pre-render committed translations at build time
export async function generateStaticParams() {
  const params: Array<{ lang: string; slug: string }> = [];
  for (const lang of Object.keys(SUPPORTED_LANGUAGES)) {
    for (const slug of getPostSlugs(lang)) {
      params.push({ lang, slug });
    }
  }
  return params;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang, slug } = await params;
  const committed = await getPost(lang, slug);
  if (committed) return { title: committed.title, description: committed.description };
  const english = await getPost("en", slug);
  if (!english) return {};
  return { title: english.title, description: english.description };
}

function TranslationSkeleton() {
  return (
    <div className="translation-skeleton" aria-busy="true" aria-label="Translating...">
      {["wide", "medium", "wide", "short", "wide", "medium", "wide", "wide", "short"].map(
        (size, i) => (
          <div key={i} className={`skeleton-line skeleton-line--${size}`} />
        ),
      )}
      <p className="translation-notice">Translating with Claude AI…</p>
    </div>
  );
}

async function TranslatedContent({ lang, slug }: { lang: string; slug: string }) {
  // Fast path: committed translation already on disk (after a rebuild)
  const committed = await getPost(lang, slug);
  if (committed) {
    return <div dangerouslySetInnerHTML={{ __html: committed.contentHtml }} />;
  }

  // Fetch English source
  const english = await getPost("en", slug);
  if (!english) notFound();

  // Translate via Claude
  let translation;
  try {
    translation = await translatePost(english.title, english.description, english.rawContent, lang);
  } catch (err) {
    console.error(`[translate] Failed for ${lang}/${slug}:`, err);
    return (
      <>
        <p className="translation-error">Translation unavailable — showing original.</p>
        <div dangerouslySetInnerHTML={{ __html: english.contentHtml }} />
      </>
    );
  }

  // Commit translated markdown to GitHub after response is sent
  after(async () => {
    try {
      const md = buildTranslatedMarkdown(slug, translation, english);
      await commitTranslationToGitHub(lang, slug, md);
      console.log(`[commit-back] ${lang}/${slug} committed`);
    } catch (err) {
      console.error(`[commit-back] Failed for ${lang}/${slug}:`, err);
    }
  });

  // Render translated markdown to HTML
  const html = await remark()
    .use(remarkGfm)
    .use(remarkHtml, { sanitize: false })
    .process(translation.translatedContent);

  return <div dangerouslySetInnerHTML={{ __html: html.toString() }} />;
}

export default async function TranslatedPostPage({ params }: PageProps) {
  const { lang, slug } = await params;

  if (!isValidLang(lang)) notFound();

  // Load English metadata for immediate shell render
  const english = await getPost("en", slug);
  if (!english) notFound();

  // If committed translation exists, use its title in the shell
  const committed = await getPost(lang, slug);
  const displayTitle = committed?.title ?? english.title;
  const displayDate = committed?.pubDate ?? english.pubDate;
  const displayUpdatedDate = committed?.updatedDate ?? english.updatedDate;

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
                    Last updated on <FormattedDate date={displayUpdatedDate} />
                  </div>
                )}
              </div>
              <h1>{displayTitle}</h1>
              <hr />
            </div>
            {/* Content — streams in via Suspense */}
            <Suspense fallback={<TranslationSkeleton />}>
              <TranslatedContent lang={lang} slug={slug} />
            </Suspense>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
