import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { FormattedDate } from "@/components/FormattedDate";
import { Header } from "@/components/Header";
import { useIntlayer } from "next-intlayer/server";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  await params; // Ensure params is awaited
  const { title, description } = useIntlayer("pages").about;

  return {
    title,
    description,
  };
}

export default async function AboutPage({ params }: PageProps) {
  await params;
  const { title, content } = useIntlayer("pages").about;

  return (
    <>
      <Header />
      <main>
        <article>
          <div className="prose">
            <div className="post-title">
              <div className="post-date">
                <FormattedDate date={new Date("2025-01-01")} />
              </div>
              <h1>{title}</h1>
              <hr />
            </div>
            <p>{content}</p>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
