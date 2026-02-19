import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { FormattedDate } from "@/components/FormattedDate";
import { Header } from "@/components/Header";

export const metadata: Metadata = {
  title: "About",
  description: "About snomiao",
};

export default function AboutPage() {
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
              <h1>About</h1>
              <hr />
            </div>
            <p>Hi, I&apos;m snomiao. This is my personal blog.</p>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
