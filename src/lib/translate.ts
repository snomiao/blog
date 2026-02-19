import { generateText } from "ai";
import { openai } from "@ai-sdk/openai";
import { getLangDisplayName } from "./languages";

export interface TranslationResult {
  translatedTitle: string;
  translatedDescription: string;
  translatedContent: string;
}

export async function translatePost(
  title: string,
  description: string,
  markdownContent: string,
  targetLang: string,
): Promise<TranslationResult> {
  const langName = getLangDisplayName(targetLang);

  const { text } = await generateText({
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
    prompt: `---TITLE---\n${title}\n\n---DESCRIPTION---\n${description}\n\n---CONTENT---\n${markdownContent}`,
  });

  const titleMatch = text.match(/---TITLE---\s*\n([\s\S]*?)(?=\n---DESCRIPTION---|$)/);
  const descMatch = text.match(/---DESCRIPTION---\s*\n([\s\S]*?)(?=\n---CONTENT---|$)/);
  const contentMatch = text.match(/---CONTENT---\s*\n([\s\S]*?)$/);

  return {
    translatedTitle: titleMatch?.[1]?.trim() ?? title,
    translatedDescription: descMatch?.[1]?.trim() ?? description,
    translatedContent: contentMatch?.[1]?.trim() ?? text.trim(),
  };
}
