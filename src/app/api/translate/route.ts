import { streamText } from "ai";
import { openai } from "@ai-sdk/openai";
import { NextRequest } from "next/server";
import { getPost } from "@/lib/posts";
import { getLangDisplayName } from "@/lib/languages";

export const maxDuration = 60;

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const slug = searchParams.get("slug");
  const locale = searchParams.get("locale");

  if (!slug || !locale) {
    return new Response("Missing slug or locale", { status: 400 });
  }

  // Get the English source post
  const english = await getPost("en", slug);
  if (!english) {
    return new Response("Post not found", { status: 404 });
  }

  const langName = getLangDisplayName(locale);

  const result = streamText({
    model: openai("gpt-4o-mini"),
    system: `You are a professional translator. Translate the following blog post from English to ${langName}.

Rules:
- Preserve ALL markdown formatting (headers, code blocks, links, bold, italic, lists, tables)
- Do NOT translate content inside code blocks or inline code
- Do NOT translate URLs, file paths, or technical identifiers
- Maintain the same tone and writing style
- Output ONLY the translated content in this exact format:

---TITLE---
<translated title>

---DESCRIPTION---
<translated description>

---CONTENT---
<translated markdown content>`,
    prompt: `---TITLE---\n${english.title}\n\n---DESCRIPTION---\n${english.description}\n\n---CONTENT---\n${english.rawContent}`,
  });

  return result.toTextStreamResponse();
}
