import { commitTranslationToGitHub } from "@/lib/github";
import { NextResponse } from "next/server";

export async function GET() {
  const token = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPO;

  if (!token || !repo) {
    return NextResponse.json(
      { error: "Missing GITHUB_TOKEN or GITHUB_REPO", token: !!token, repo: !!repo },
      { status: 500 },
    );
  }

  try {
    await commitTranslationToGitHub(
      "debug",
      "test",
      `---\ntitle: "Debug Test"\ndescription: "test"\npubDate: 2025-01-01\n---\ntest`,
    );
    return NextResponse.json({ ok: true, repo });
  } catch (err) {
    return NextResponse.json({ error: String(err), repo }, { status: 500 });
  }
}
