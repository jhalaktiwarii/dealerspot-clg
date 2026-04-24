import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

function isBackendSet(value: string | undefined) {
  return value === "nosql" || value === "java";
}

export function middleware(request: NextRequest) {
  const auth = request.cookies.get("dealerspot_auth");
  const backend = request.cookies.get("dealerspot_backend")?.value;
  const { pathname } = request.nextUrl;

  if (pathname === "/inventory" || pathname.startsWith("/inventory/")) {
    if (auth?.value !== "1") {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    if (!isBackendSet(backend)) {
      return NextResponse.redirect(new URL("/choose", request.url));
    }
  }

  if (pathname === "/choose" || pathname.startsWith("/choose/")) {
    if (auth?.value !== "1") {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/inventory", "/inventory/:path*", "/choose", "/choose/:path*"],
};
