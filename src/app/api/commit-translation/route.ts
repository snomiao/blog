import { NextRequest, NextResponse } from "next/server";
import { getPost } from "@/lib/posts";
import { commitTranslationToGitHub, buildTranslatedMarkdown } from "@/lib/github";
import type { TranslationResult } from "@/lib/translate";

export const maxDuration = 60;

export async function POST(request: NextRequest) {
  try {
    const { slug, locale, translatedText } = await request.json();

    if (!slug || !locale || !translatedText) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Get the English source for metadata
    const english = await getPost("en", slug);
    if (!english) {
      return NextResponse.json({ error: "English source not found" }, { status: 404 });
    }

    // Parse the translated text
    const titleMatch = translatedText.match(/---TITLE---\s*\n([\s\S]*?)(?=\n---DESCRIPTION---|$)/);
    const descMatch = translatedText.match(/---DESCRIPTION---\s*\n([\s\S]*?)(?=\n---CONTENT---|$)/);
    const contentMatch = translatedText.match(/---CONTENT---\s*\n([\s\S]*?)$/);

    const translation: TranslationResult = {
      translatedTitle: titleMatch?.[1]?.trim() ?? english.title,
      translatedDescription: descMatch?.[1]?.trim() ?? english.description,
      translatedContent: contentMatch?.[1]?.trim() ?? translatedText.trim(),
    };

    // Build and commit the markdown
    const md = buildTranslatedMarkdown(slug, translation, english);
    await commitTranslationToGitHub(locale, slug, md);

    console.log(`[commit-back] ${locale}/${slug} committed`);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[commit-back] Error:", error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
