import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { remark } from "remark";
import remarkGfm from "remark-gfm";
import remarkHtml from "remark-html";

const BLOG_DIR = path.join(process.cwd(), "blog");

export interface Post {
  slug: string;
  lang: string;
  title: string;
  description: string;
  pubDate: Date;
  updatedDate?: Date;
  heroImage?: string;
  contentHtml: string;
  rawContent: string;
}

export async function getRawPost(lang: string, slug: string): Promise<string | null> {
  const candidates = [
    path.join(BLOG_DIR, lang, `${slug}.md`),
    path.join(BLOG_DIR, lang, `${slug}.mdx`),
  ];
  const filePath = candidates.find((p) => fs.existsSync(p));
  if (!filePath) return null;
  return fs.readFileSync(filePath, "utf-8");
}

export function getPostSlugs(lang: string): string[] {
  const dir = path.join(BLOG_DIR, lang);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md") || f.endsWith(".mdx"))
    .map((f) => f.replace(/\.(mdx?)$/, ""));
}

export async function getPost(lang: string, slug: string): Promise<Post | null> {
  const candidates = [
    path.join(BLOG_DIR, lang, `${slug}.md`),
    path.join(BLOG_DIR, lang, `${slug}.mdx`),
  ];
  const filePath = candidates.find((p) => fs.existsSync(p));
  if (!filePath) return null;

  const fileContent = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(fileContent);

  const processed = await remark()
    .use(remarkGfm)
    .use(remarkHtml, { sanitize: false })
    .process(content);

  return {
    slug,
    lang,
    title: data["title"] as string,
    description: data["description"] as string,
    pubDate: new Date(data["pubDate"] as string),
    updatedDate: data["updatedDate"] ? new Date(data["updatedDate"] as string) : undefined,
    heroImage: data["heroImage"] as string | undefined,
    contentHtml: processed.toString(),
    rawContent: content,
  };
}

export async function getAllEnglishPosts(): Promise<Post[]> {
  const slugs = getPostSlugs("en");
  const posts = await Promise.all(slugs.map((slug) => getPost("en", slug)));
  return (posts.filter(Boolean) as Post[]).sort(
    (a, b) => b.pubDate.getTime() - a.pubDate.getTime(),
  );
}
