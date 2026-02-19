import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

export default function HomePage() {
  return (
    <>
      <Header />
      <main>
        <h1>snomiao&apos;s blog</h1>
        <p>
          Welcome. Check out the <Link href="/blog">blog</Link> or learn{" "}
          <Link href="/about">about me</Link>.
        </p>
      </main>
      <Footer />
    </>
  );
}
