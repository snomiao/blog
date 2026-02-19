import { NextRequest, NextResponse } from "next/server";
import { isValidLang, parseAcceptLanguage } from "@/lib/languages";

const BYPASS_PREFIXES = ["/_next/", "/api/", "/fonts/", "/favicon"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip static assets and API routes
  if (BYPASS_PREFIXES.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  // Skip if already on a translated route to prevent redirect loops
  const firstSegment = pathname.split("/").filter(Boolean)[0];
  if (firstSegment && isValidLang(firstSegment)) {
    return NextResponse.next();
  }

  // Only redirect individual blog post pages, not the list
  if (!pathname.startsWith("/blog/") || pathname === "/blog/") {
    return NextResponse.next();
  }

  // Respect explicit opt-out cookie (set when user clicks "View in English")
  if (request.cookies.get("lang-optout")?.value === "en") {
    return NextResponse.next();
  }

  const lang = parseAcceptLanguage(request.headers.get("accept-language"));
  if (!lang) return NextResponse.next();

  const redirectUrl = request.nextUrl.clone();
  redirectUrl.pathname = `/${lang}${pathname}`;
  // 302 so bots always get a fresh language decision
  return NextResponse.redirect(redirectUrl, 302);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon|fonts).*)"],
};
