import Link from "next/link";
import { Footer } from "@/components/Footer";
import { FormattedDate } from "@/components/FormattedDate";
import { Header } from "@/components/Header";
import { getAllEnglishPosts, getAllTags, tagToSlug } from "@/lib/posts";
import { useIntlayer } from "next-intlayer/server";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export default async function HomePage({ params }: PageProps) {
  const { locale } = await params;
  const {
    title,
    tagline,
    featured,
    recentPosts: recentPostsLabel,
    browseByTopic,
    viewAllPosts,
    viewAllTags,
  } = useIntlayer("home-page", locale);
  const posts = await getAllEnglishPosts();
  const tags = await getAllTags("en");

  // Featured post is the most recent one
  const featuredPost = posts[0];
  // Recent posts are the next 4
  const recentPosts = posts.slice(1, 5);
  // Popular tags (top 6 by post count)
  const popularTags = tags.slice(0, 6);

  return (
    <>
      <Header />
      <main id="main-content">
        <section className="hero-section">
          <h1>{title}</h1>
          <p className="hero-tagline">{tagline}</p>
        </section>

        {featuredPost && (
          <section className="featured-section">
            <h2 className="section-title">{featured}</h2>
            <article className="featured-post">
              <Link href={`/${locale}/blog/${featuredPost.slug}/`}>
                <h3 className="featured-title">{featuredPost.title}</h3>
                <p className="featured-description">{featuredPost.description}</p>
                <p className="featured-date">
                  <FormattedDate date={featuredPost.pubDate} />
                </p>
              </Link>
              {featuredPost.tags.length > 0 && (
                <div className="post-tags">
                  {featuredPost.tags.map((tag) => (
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
            </article>
          </section>
        )}

        {recentPosts.length > 0 && (
          <section className="recent-section">
            <h2 className="section-title">{recentPostsLabel}</h2>
            <ul className="post-list post-list--compact">
              {recentPosts.map((post) => (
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
            <p className="view-all">
              <Link href={`/${locale}/blog/`}>{viewAllPosts} →</Link>
            </p>
          </section>
        )}

        {popularTags.length > 0 && (
          <section className="tags-section">
            <h2 className="section-title">{browseByTopic}</h2>
            <div className="tags-list">
              {popularTags.map((tagInfo) => (
                <Link
                  key={tagInfo.slug}
                  href={`/${locale}/blog/tags/${tagInfo.slug}/`}
                  className="tag-link"
                >
                  {tagInfo.tag}
                  <span className="tag-count">{tagInfo.count}</span>
                </Link>
              ))}
            </div>
            <p className="view-all">
              <Link href={`/${locale}/blog/tags/`}>{viewAllTags} →</Link>
            </p>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
