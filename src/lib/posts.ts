import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { remark } from "remark";
import remarkGfm from "remark-gfm";
import remarkHtml from "remark-html";
import { rehype } from "rehype";
import rehypeHighlight from "rehype-highlight";

const BLOG_DIR = path.join(process.cwd(), "blog");

export interface Post {
  slug: string;
  lang: string;
  title: string;
  description: string;
  pubDate: Date;
  updatedDate?: Date;
  heroImage?: string;
  tags: string[];
  contentHtml: string;
  rawContent: string;
  readingTime: number;
}

export interface TagInfo {
  tag: string;
  slug: string;
  count: number;
}

// Convert tag to URL-safe slug
export function tagToSlug(tag: string): string {
  return tag
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");
}

// Convert slug back to tag (requires lookup in all tags)
export function slugToTag(slug: string, allTags: string[]): string | null {
  return allTags.find((tag) => tagToSlug(tag) === slug) ?? null;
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

  const remarkProcessed = await remark()
    .use(remarkGfm)
    .use(remarkHtml, { sanitize: false })
    .process(content);

  // Apply syntax highlighting via rehype
  const highlighted = await rehype()
    .use(rehypeHighlight, { detect: true })
    .process(remarkProcessed.toString());

  const wordCount = content.split(/\s+/).length;
  const readingTime = Math.max(1, Math.round(wordCount / 200));

  return {
    slug,
    lang,
    title: data["title"] as string,
    description: data["description"] as string,
    pubDate: new Date(data["pubDate"] as string),
    updatedDate: data["updatedDate"] ? new Date(data["updatedDate"] as string) : undefined,
    heroImage: data["heroImage"] as string | undefined,
    tags: (data["tags"] as string[] | undefined) ?? [],
    contentHtml: highlighted.toString(),
    rawContent: content,
    readingTime,
  };
}

export async function getAllEnglishPosts(): Promise<Post[]> {
  const slugs = getPostSlugs("en");
  const posts = await Promise.all(slugs.map((slug) => getPost("en", slug)));
  return (posts.filter(Boolean) as Post[]).sort(
    (a, b) => b.pubDate.getTime() - a.pubDate.getTime(),
  );
}

export async function getAllTags(lang: string): Promise<TagInfo[]> {
  const slugs = getPostSlugs(lang);
  const posts = await Promise.all(slugs.map((slug) => getPost(lang, slug)));
  const validPosts = posts.filter(Boolean) as Post[];

  const tagCounts = new Map<string, number>();
  for (const post of validPosts) {
    for (const tag of post.tags) {
      tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
    }
  }

  return Array.from(tagCounts.entries())
    .map(([tag, count]) => ({ tag, slug: tagToSlug(tag), count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

export async function getPostsByTag(lang: string, tag: string): Promise<Post[]> {
  const slugs = getPostSlugs(lang);
  const posts = await Promise.all(slugs.map((slug) => getPost(lang, slug)));
  return (posts.filter(Boolean) as Post[])
    .filter((post) => post.tags.includes(tag))
    .sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());
}
