import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { FormattedDate } from "@/components/FormattedDate";
import { Header } from "@/components/Header";
import { getAllEnglishPosts, tagToSlug } from "@/lib/posts";
import { generateBlogIndexHreflang } from "@/lib/hreflang";
import { useIntlayer } from "next-intlayer/server";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const { title, description } = useIntlayer("blog-page", locale);
  const hreflang = generateBlogIndexHreflang(locale);

  return {
    title,
    description,
    ...hreflang,
  };
}

export default async function BlogListPage({ params }: PageProps) {
  const { locale } = await params;
  const posts = await getAllEnglishPosts();
  const { noPosts } = useIntlayer("blog-page", locale);

  return (
    <>
      <Header />
      <main id="main-content">
        <section>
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
                    {post.tags.map((tag) => (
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
              </li>
            ))}
          </ul>
          {posts.length === 0 && <p>{noPosts}</p>}
        </section>
      </main>
      <Footer />
    </>
  );
}
