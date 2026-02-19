import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { FormattedDate } from "@/components/FormattedDate";
import { Header } from "@/components/Header";
import { getAllEnglishPosts, getPost } from "@/lib/posts";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const posts = await getAllEnglishPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost("en", slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.description,
    openGraph: {
      title: post.title,
      description: post.description,
      type: "article",
      publishedTime: post.pubDate.toISOString(),
    },
  };
}

export default async function EnglishPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await getPost("en", slug);
  if (!post) notFound();

  return (
    <>
      <Header />
      <main>
        <article>
          <div className="prose">
            <div className="post-title">
              <div className="post-date">
                <FormattedDate date={post.pubDate} />
                {post.updatedDate && (
                  <div className="last-updated">
                    Last updated on <FormattedDate date={post.updatedDate} />
                  </div>
                )}
              </div>
              <h1>{post.title}</h1>
              <hr />
            </div>
            <div dangerouslySetInnerHTML={{ __html: post.contentHtml }} />
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
