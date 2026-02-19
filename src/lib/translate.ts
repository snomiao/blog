import Anthropic from "@anthropic-ai/sdk";
import { getLangDisplayName } from "./languages";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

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

  const message = await client.messages.create({
    model: "claude-haiku-4-5-20251101",
    max_tokens: 8192,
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
    messages: [
      {
        role: "user",
        content: `---TITLE---\n${title}\n\n---DESCRIPTION---\n${description}\n\n---CONTENT---\n${markdownContent}`,
      },
    ],
  });

  const text = message.content[0]?.type === "text" ? message.content[0].text : "";

  const titleMatch = text.match(/---TITLE---\s*\n([\s\S]*?)(?=\n---DESCRIPTION---|$)/);
  const descMatch = text.match(/---DESCRIPTION---\s*\n([\s\S]*?)(?=\n---CONTENT---|$)/);
  const contentMatch = text.match(/---CONTENT---\s*\n([\s\S]*?)$/);

  return {
    translatedTitle: titleMatch?.[1]?.trim() ?? title,
    translatedDescription: descMatch?.[1]?.trim() ?? description,
    translatedContent: contentMatch?.[1]?.trim() ?? text.trim(),
  };
}
