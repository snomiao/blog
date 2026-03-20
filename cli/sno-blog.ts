#!/usr/bin/env bun
import fs from "fs";
import path from "path";
import matter from "gray-matter";
import yargs from "yargs";
import { hideBin } from "yargs/helpers";

const BLOG_ROOT = path.resolve(import.meta.dir, "..");
const BLOG_DIR = path.join(BLOG_ROOT, "blog");

interface PostFrontmatter {
  title: string;
  description?: string;
  pubDate: string;
  updatedDate?: string;
  heroImage?: string;
  tags?: string[];
}

function getPostPath(lang: string, slug: string): string | null {
  for (const ext of [".md", ".mdx"]) {
    const p = path.join(BLOG_DIR, lang, `${slug}${ext}`);
    if (fs.existsSync(p)) return p;
  }
  return null;
}

function listSlugs(lang: string): string[] {
  const dir = path.join(BLOG_DIR, lang);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md") || f.endsWith(".mdx"))
    .map((f) => f.replace(/\.(mdx?)$/, ""));
}

function readPost(lang: string, slug: string) {
  const filePath = getPostPath(lang, slug);
  if (!filePath) return null;
  const raw = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(raw);
  return { slug, lang, filePath, data: data as PostFrontmatter, content };
}

function availableLangs(): string[] {
  if (!fs.existsSync(BLOG_DIR)) return [];
  return fs.readdirSync(BLOG_DIR).filter((f) => fs.statSync(path.join(BLOG_DIR, f)).isDirectory());
}

function formatPost(post: ReturnType<typeof readPost>, verbose = false) {
  if (!post) return;
  const tags = post.data.tags?.join(", ") ?? "";
  console.log(`[${post.lang}/${post.slug}]`);
  console.log(`  Title:   ${post.data.title}`);
  if (post.data.description) console.log(`  Desc:    ${post.data.description}`);
  console.log(`  Date:    ${post.data.pubDate}`);
  if (tags) console.log(`  Tags:    ${tags}`);
  if (verbose) {
    console.log(`  File:    ${post.filePath}`);
    console.log("---");
    console.log(post.content.trim());
  }
}

yargs(hideBin(process.argv))
  .scriptName("sno-blog")
  .usage("$0 <cmd> [options]")

  .command(
    "list [lang]",
    "List blog posts",
    (y) =>
      y
        .positional("lang", {
          type: "string",
          describe: "Language code (e.g. en, ja)",
          default: "en",
        })
        .option("tags", { type: "string", describe: "Filter by tag (comma-separated)" })
        .option("verbose", { alias: "v", type: "boolean", default: false }),
    (argv) => {
      const lang = argv.lang as string;
      const filterTags = argv.tags ? argv.tags.split(",").map((t) => t.trim()) : [];
      const slugs = listSlugs(lang);
      let posts = slugs.map((s) => readPost(lang, s)).filter(Boolean);
      if (filterTags.length) {
        posts = posts.filter((p) => filterTags.some((t) => p!.data.tags?.includes(t)));
      }
      posts.sort((a, b) => (b!.data.pubDate > a!.data.pubDate ? 1 : -1));
      if (posts.length === 0) {
        console.log(`No posts found for lang="${lang}"`);
        return;
      }
      for (const post of posts) formatPost(post, argv.verbose);
    },
  )

  .command(
    "langs",
    "List available languages",
    () => {},
    () => {
      const langs = availableLangs();
      console.log("Available languages:", langs.join(", "));
    },
  )

  .command(
    "get <lang> <slug>",
    "Show a blog post",
    (y) =>
      y
        .positional("lang", { type: "string", demandOption: true })
        .positional("slug", { type: "string", demandOption: true })
        .option("verbose", { alias: "v", type: "boolean", default: true }),
    (argv) => {
      const post = readPost(argv.lang as string, argv.slug as string);
      if (!post) {
        console.error(`Post not found: ${argv.lang}/${argv.slug}`);
        process.exit(1);
      }
      formatPost(post, argv.verbose);
    },
  )

  .command(
    "create <lang> <slug>",
    "Create a new blog post",
    (y) =>
      y
        .positional("lang", { type: "string", demandOption: true })
        .positional("slug", { type: "string", demandOption: true })
        .option("title", { type: "string", demandOption: true, describe: "Post title" })
        .option("description", { type: "string", describe: "Post description" })
        .option("tags", { type: "string", describe: "Comma-separated tags" })
        .option("hero", { type: "string", describe: "Hero image URL" }),
    (argv) => {
      const lang = argv.lang as string;
      const slug = argv.slug as string;
      const dir = path.join(BLOG_DIR, lang);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

      const filePath = path.join(dir, `${slug}.md`);
      if (fs.existsSync(filePath)) {
        console.error(`Post already exists: ${filePath}`);
        process.exit(1);
      }

      const frontmatter: PostFrontmatter = {
        title: argv.title as string,
        description: argv.description as string | undefined,
        pubDate: new Date().toISOString().split("T")[0],
        tags: argv.tags ? (argv.tags as string).split(",").map((t) => t.trim()) : [],
        heroImage: argv.hero as string | undefined,
      };

      const fileContent = matter.stringify(
        "\n## Introduction\n\nWrite your post here.\n",
        frontmatter,
      );
      fs.writeFileSync(filePath, fileContent, "utf-8");
      console.log(`Created: ${filePath}`);
    },
  )

  .command(
    "update <lang> <slug>",
    "Update frontmatter of a blog post",
    (y) =>
      y
        .positional("lang", { type: "string", demandOption: true })
        .positional("slug", { type: "string", demandOption: true })
        .option("title", { type: "string" })
        .option("description", { type: "string" })
        .option("tags", { type: "string", describe: "Comma-separated tags (replaces existing)" })
        .option("hero", { type: "string" })
        .option("updated-date", {
          type: "string",
          describe: "Override updatedDate (default: today)",
        }),
    (argv) => {
      const lang = argv.lang as string;
      const slug = argv.slug as string;
      const post = readPost(lang, slug);
      if (!post) {
        console.error(`Post not found: ${lang}/${slug}`);
        process.exit(1);
      }

      const updated: PostFrontmatter = { ...post.data };
      if (argv.title) updated.title = argv.title as string;
      if (argv.description) updated.description = argv.description as string;
      if (argv.tags) updated.tags = (argv.tags as string).split(",").map((t) => t.trim());
      if (argv.hero) updated.heroImage = argv.hero as string;
      updated.updatedDate =
        (argv["updated-date"] as string | undefined) ?? new Date().toISOString().split("T")[0];

      const fileContent = matter.stringify(post.content, updated);
      fs.writeFileSync(post.filePath, fileContent, "utf-8");
      console.log(`Updated: ${post.filePath}`);
    },
  )

  .command(
    "delete <lang> <slug>",
    "Delete a blog post",
    (y) =>
      y
        .positional("lang", { type: "string", demandOption: true })
        .positional("slug", { type: "string", demandOption: true })
        .option("yes", {
          alias: "y",
          type: "boolean",
          default: false,
          describe: "Skip confirmation",
        }),
    async (argv) => {
      const lang = argv.lang as string;
      const slug = argv.slug as string;
      const post = readPost(lang, slug);
      if (!post) {
        console.error(`Post not found: ${lang}/${slug}`);
        process.exit(1);
      }
      if (!argv.yes) {
        process.stdout.write(`Delete ${post.filePath}? [y/N] `);
        const answer = await new Promise<string>((resolve) => {
          process.stdin.resume();
          process.stdin.setEncoding("utf-8");
          process.stdin.once("data", (d) => {
            process.stdin.pause();
            resolve(d.toString().trim());
          });
        });
        if (answer.toLowerCase() !== "y") {
          console.log("Cancelled.");
          return;
        }
      }
      fs.unlinkSync(post.filePath);
      console.log(`Deleted: ${post.filePath}`);
    },
  )

  .command(
    "search <query>",
    "Search posts by title, description, tags, or content",
    (y) =>
      y
        .positional("query", { type: "string", demandOption: true })
        .option("lang", { type: "string", describe: "Limit to language", default: "" })
        .option("content", {
          alias: "c",
          type: "boolean",
          default: false,
          describe: "Also search content body",
        }),
    (argv) => {
      const query = (argv.query as string).toLowerCase();
      const langs = argv.lang ? [argv.lang as string] : availableLangs();
      const results: ReturnType<typeof readPost>[] = [];

      for (const lang of langs) {
        for (const slug of listSlugs(lang)) {
          const post = readPost(lang, slug);
          if (!post) continue;
          const haystack = [
            post.data.title,
            post.data.description ?? "",
            ...(post.data.tags ?? []),
            argv.content ? post.content : "",
          ]
            .join(" ")
            .toLowerCase();
          if (haystack.includes(query)) results.push(post);
        }
      }

      if (results.length === 0) {
        console.log(`No results for "${argv.query}"`);
        return;
      }
      console.log(`Found ${results.length} result(s) for "${argv.query}":`);
      for (const post of results) formatPost(post);
    },
  )

  .demandCommand(1, "Specify a command.")
  .help()
  .strict()
  .parse();
