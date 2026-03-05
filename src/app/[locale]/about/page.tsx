import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { FormattedDate } from "@/components/FormattedDate";
import { Header } from "@/components/Header";
import { useIntlayer } from "next-intlayer/server";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const { title, description } = useIntlayer("about-page", locale);

  return {
    title,
    description,
  };
}

export default async function AboutPage({ params }: PageProps) {
  const { locale } = await params;
  const { title } = useIntlayer("about-page", locale);

  return (
    <>
      <Header />
      <main id="main-content">
        <article>
          <div className="prose">
            <div className="post-title">
              <h1>{title}</h1>
              <hr />
            </div>
            <p>
              Hi, I&apos;m <strong>snomiao</strong> — a full-stack developer based in Tokyo, working
              on the{" "}
              <a href="https://github.com/Comfy-Org" target="_blank" rel="noreferrer">
                ComfyUI
              </a>{" "}
              ecosystem.
            </p>
            <p>
              I build tools that make developers and power users more productive. My open-source
              work spans keyboard enhancement (
              <a href="https://github.com/snomiao/capslockx">CapsLockX</a>), multilingual input
              methods (<a href="https://github.com/snomiao/rime-snomiao">rime-snomiao</a>), AI
              automation (<a href="https://github.com/snomiao/agent-yes">agent-yes</a>), and
              TypeScript libraries like <a href="https://github.com/snomiao/sflow">sflow</a> for
              stream processing.
            </p>
            <h3>What I work with</h3>
            <p>
              TypeScript, React, Next.js, Node.js, Bun, Python, AutoHotkey, ComfyUI, Docker,
              MongoDB, and various AI/LLM APIs.
            </p>
            <h3>Top projects</h3>
            <ul>
              <li>
                <a href="https://github.com/snomiao/calibre-utf8-path">calibre-utf8-path</a> — Fix
                CJK filename issues in Calibre (216+ stars)
              </li>
              <li>
                <a href="https://github.com/snomiao/rime-snomiao">rime-snomiao</a> — All-in-one
                multilingual IME: Pinyin + Wubi + Romaji + English (69+ stars)
              </li>
              <li>
                <a href="https://github.com/snomiao/capslockx">CapsLockX</a> — Keyboard enhancement
                suite (29+ stars)
              </li>
              <li>
                <a href="https://github.com/snomiao/agent-yes">agent-yes</a> — Automate Claude CLI
                interactions
              </li>
              <li>
                <a href="https://github.com/snomiao/sflow">sflow</a> — TypeScript stream processing
                library
              </li>
            </ul>
            <h3>Links</h3>
            <ul>
              <li>
                <a href="https://snomiao.com">snomiao.com</a> — Portfolio
              </li>
              <li>
                <a href="https://github.com/snomiao">GitHub</a> — 289+ repositories
              </li>
            </ul>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
