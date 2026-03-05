import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { FormattedDate } from "@/components/FormattedDate";
import { Header } from "@/components/Header";
import { getAllTags, getPostsByTag, slugToTag, tagToSlug } from "@/lib/posts";

interface PageProps {
  params: Promise<{ locale: string; tag: string }>;
}

export async function generateStaticParams() {
  const tags = await getAllTags("en");
  return tags.map((t) => ({ tag: t.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { tag: tagSlug } = await params;
  const tags = await getAllTags("en");
  const allTagNames = tags.map((t) => t.tag);
  const tag = slugToTag(tagSlug, allTagNames);

  if (!tag) {
    return { title: "Tag Not Found" };
  }

  return {
    title: `Posts tagged "${tag}"`,
    description: `Blog posts tagged with ${tag}`,
  };
}

export default async function TagPage({ params }: PageProps) {
  const { locale, tag: tagSlug } = await params;
  const tags = await getAllTags("en");
  const allTagNames = tags.map((t) => t.tag);
  const tag = slugToTag(tagSlug, allTagNames);

  if (!tag) {
    notFound();
  }

  const posts = await getPostsByTag("en", tag);

  return (
    <>
      <Header />
      <main id="main-content">
        <section>
          <div className="tag-header">
            <Link href={`/${locale}/blog/tags/`} className="back-link">
              ← All tags
            </Link>
            <h1>
              <span className="tag-label">{tag}</span>
            </h1>
            <p className="tag-description">
              {posts.length} post{posts.length !== 1 ? "s" : ""}
            </p>
          </div>
          <ul className="post-list">
            {posts.map((post) => (
              <li key={post.slug}>
                <Link href={`/${locale}/blog/${post.slug}/`}>
                  <h4 className="title">{post.title}</h4>
                  <p className="date">
                    <FormattedDate date={post.pubDate} />
                  </p>
                </Link>
                {post.tags.length > 0 && (
                  <div className="post-tags">
                    {post.tags.map((t) => (
                      <Link
                        key={t}
                        href={`/${locale}/blog/tags/${tagToSlug(t)}/`}
                        className={`tag ${tagToSlug(t) === tagSlug ? "tag--active" : ""}`}
                      >
                        {t}
                      </Link>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ul>
          {posts.length === 0 && <p>No posts found with this tag.</p>}
        </section>
      </main>
      <Footer />
    </>
  );
}
