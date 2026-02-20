import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { useIntlayer } from "next-intlayer/server";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export default async function HomePage({ params }: PageProps) {
  const { locale } = await params;
  const { title, welcome, blogLink, welcomeMiddle, aboutLink } = useIntlayer("pages").home;

  return (
    <>
      <Header />
      <main>
        <h1>{title}</h1>
        <p>
          {welcome}
          <Link href={`/${locale}/blog`}>{blogLink}</Link>
          {welcomeMiddle}
          <Link href={`/${locale}/about`}>{aboutLink}</Link>.
        </p>
      </main>
      <Footer />
    </>
  );
}
