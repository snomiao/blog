import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { FormattedDate } from "@/components/FormattedDate";
import { Header } from "@/components/Header";
import { getAllEnglishPosts } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Blog",
  description: "snomiao's blog posts",
};

export default async function BlogListPage() {
  const posts = await getAllEnglishPosts();

  return (
    <>
      <Header />
      <main>
        <section>
          <ul className="post-list">
            {posts.map((post) => (
              <li key={post.slug}>
                <Link href={`/blog/${post.slug}/`}>
                  <h4 className="title">{post.title}</h4>
                  <p className="date">
                    <FormattedDate date={post.pubDate} />
                  </p>
                </Link>
              </li>
            ))}
          </ul>
          {posts.length === 0 && <p>No posts yet.</p>}
        </section>
      </main>
      <Footer />
    </>
  );
}
