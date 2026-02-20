"use client";

import { useEffect, useState } from "react";
import { Streamdown } from "streamdown";

interface StreamingTranslationProps {
  locale: string;
  slug: string;
}

export function StreamingTranslation({ locale, slug }: StreamingTranslationProps) {
  const [content, setContent] = useState("");
  const [isStreaming, setIsStreaming] = useState(true);

  useEffect(() => {
    const fetchStream = async () => {
      try {
        const response = await fetch(`/api/translate?slug=${slug}&locale=${locale}`);

        if (!response.ok || !response.body) {
          setIsStreaming(false);
          return;
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let fullText = "";

        while (true) {
          const { done, value } = await reader.read();

          if (done) {
            setIsStreaming(false);

            // Trigger commit-back after stream completes
            fetch("/api/commit-translation", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ slug, locale, translatedText: fullText }),
            }).catch((err) => console.error("Commit-back failed:", err));

            break;
          }

          const chunk = decoder.decode(value, { stream: true });
          fullText += chunk;
          setContent(fullText);
        }
      } catch (error) {
        console.error("Streaming error:", error);
        setIsStreaming(false);
      }
    };

    fetchStream();
  }, [locale, slug]);

  // Extract just the content section for rendering
  const contentMatch = content.match(/---CONTENT---\s*\n([\s\S]*?)$/);
  const markdownContent = contentMatch?.[1] || content;

  return (
    <div className="streaming-translation">
      <Streamdown>{markdownContent}</Streamdown>
      {isStreaming && <span className="streaming-cursor">▊</span>}
    </div>
  );
}
