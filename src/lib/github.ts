import type { TranslationResult } from "./translate";
import type { Post } from "./posts";

const GITHUB_API = "https://api.github.com";

interface GitHubFileResponse {
  sha: string;
}

export function buildTranslatedMarkdown(
  slug: string,
  translation: TranslationResult,
  original: Post,
): string {
  const lines = [
    "---",
    `title: "${translation.translatedTitle.replace(/"/g, '\\"')}"`,
    `description: "${translation.translatedDescription.replace(/"/g, '\\"')}"`,
    `pubDate: ${original.pubDate.toISOString().split("T")[0]}`,
  ];
  if (original.updatedDate) {
    lines.push(`updatedDate: ${original.updatedDate.toISOString().split("T")[0]}`);
  }
  if (original.heroImage) {
    lines.push(`heroImage: ${original.heroImage}`);
  }
  lines.push(`translatedFrom: en/${slug}`);
  lines.push("---", "", translation.translatedContent);
  return lines.join("\n");
}

export async function commitTranslationToGitHub(
  lang: string,
  slug: string,
  markdownContent: string,
): Promise<void> {
  const token = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPO;

  if (!token || !repo) {
    throw new Error("GITHUB_TOKEN and GITHUB_REPO env vars are required");
  }

  const filePath = `content/blog/${lang}/${slug}.md`;
  const apiUrl = `${GITHUB_API}/repos/${repo}/contents/${filePath}`;
  const encodedContent = Buffer.from(markdownContent, "utf-8").toString("base64");

  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "Content-Type": "application/json",
  };

  // Check if file already exists (need SHA for updates)
  let existingSha: string | undefined;
  const checkRes = await fetch(apiUrl, { headers });
  if (checkRes.ok) {
    const existing = (await checkRes.json()) as GitHubFileResponse;
    existingSha = existing.sha;
  } else if (checkRes.status !== 404) {
    throw new Error(`GitHub API check failed: ${checkRes.status}`);
  }

  const body: Record<string, string> = {
    message: `chore: add ${lang} translation for ${slug} [skip ci]`,
    content: encodedContent,
    branch: "main",
  };
  if (existingSha) body["sha"] = existingSha;

  const res = await fetch(apiUrl, { method: "PUT", headers, body: JSON.stringify(body) });

  if (!res.ok) {
    throw new Error(`GitHub commit failed (${res.status}): ${await res.text()}`);
  }
}
