import { NextRequest, NextResponse } from "next/server";
import { verifyAuthToken, AUTH_COOKIE_NAME } from "@/lib/auth-token";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // 1. Always allow candidate signature links, verification portals, auth APIs, and static assets
  if (
    pathname.startsWith("/sign") ||
    pathname.startsWith("/api/sign") ||
    pathname.startsWith("/verify") ||
    pathname.startsWith("/api/verify") ||
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/api/templates") ||
    pathname.startsWith("/api/documents") ||
    pathname.startsWith("/api/pdf") ||
    pathname.startsWith("/_next") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // 2. Check for active session cookie
  const token = req.cookies.get(AUTH_COOKIE_NAME)?.value;
  const isSessionValid = token ? Boolean(await verifyAuthToken(token)) : false;

  // 3. If accessing /login
  if (pathname === "/login") {
    if (isSessionValid) {
      // Already authenticated, redirect to dashboard
      return NextResponse.redirect(new URL("/", req.url));
    }
    return NextResponse.next();
  }

  // 4. Protect all dashboard routes
  if (!isSessionValid) {
    // If it's an API route, NEVER redirect to HTML login page! Return JSON 401
    if (pathname.startsWith("/api/")) {
      return NextResponse.json(
        { success: false, error: "Unauthorized: Session expired or invalid." },
        { status: 401 }
      );
    }

    const loginUrl = new URL("/login", req.url);
    if (pathname !== "/") {
      loginUrl.searchParams.set("redirect", pathname);
    }
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files with extensions
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|pdf)$).*)",
  ],
};
