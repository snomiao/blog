import { NextResponse } from "next/server";
import { getAllEnglishPosts } from "@/lib/posts";

export const dynamic = "force-static";

export async function GET() {
  const posts = await getAllEnglishPosts();
  const baseUrl = "https://blog.snomiao.com";

  const items = posts
    .map(
      (p) => `
    <item>
      <title><![CDATA[${p.title}]]></title>
      <description><![CDATA[${p.description}]]></description>
      <link>${baseUrl}/en/blog/${p.slug}/</link>
      <guid>${baseUrl}/en/blog/${p.slug}/</guid>
      <pubDate>${p.pubDate.toUTCString()}</pubDate>
    </item>`,
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>snomiao blog</title>
    <description>snomiao's personal blog</description>
    <link>${baseUrl}</link>
    <atom:link href="${baseUrl}/api/rss" rel="self" type="application/rss+xml" />
    ${items}
  </channel>
</rss>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
