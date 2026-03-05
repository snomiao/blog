import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { getAllTags } from "@/lib/posts";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Tags",
    description: "Browse blog posts by tag",
  };
}

export default async function TagsPage({ params }: PageProps) {
  const { locale } = await params;
  const tags = await getAllTags("en");

  return (
    <>
      <Header />
      <main id="main-content">
        <section>
          <h1>Tags</h1>
          <div className="tags-list">
            {tags.map((tagInfo) => (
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
          {tags.length === 0 && <p>No tags found.</p>}
        </section>
      </main>
      <Footer />
    </>
  );
}
