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
  const [cacheStatus, setCacheStatus] = useState<string | null>(null);

  useEffect(() => {
    const fetchStream = async () => {
      try {
        const response = await fetch(`/api/translate?slug=${slug}&locale=${locale}`);

        // Check cache status from header
        setCacheStatus(response.headers.get("X-Cache-Status"));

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
            // No commit-back needed - keyv-github handles it in the API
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

  // Extract content after frontmatter (skip the --- delimited section)
  const frontmatterEnd = content.match(/^---[\s\S]*?---\s*\n/);
  const markdownContent = frontmatterEnd ? content.slice(frontmatterEnd[0].length) : content;

  return (
    <div className="streaming-translation">
      {cacheStatus === "HIT-FS" && (
        <div className="cache-status text-sm text-gray-500 mb-2">📁 Cached</div>
      )}
      {cacheStatus === "HIT-GH" && (
        <div className="cache-status text-sm text-gray-500 mb-2">🐙 From GitHub</div>
      )}
      <Streamdown>{markdownContent}</Streamdown>
      {isStreaming && <span className="streaming-cursor">▊</span>}
    </div>
  );
}
