import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  isAdminAuthConfigured,
  SESSION_COOKIE_NAME,
  verifySessionToken,
} from "@/lib/server/auth";

function withPrivateHeaders(response: NextResponse): NextResponse {
  response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate");
  response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  return response;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isLoginRoute = pathname === "/admin/login";
  const isProtectedPage =
    (pathname === "/admin" ||
      pathname.startsWith("/admin/") ||
      pathname === "/preview" ||
      pathname.startsWith("/preview/")) &&
    !isLoginRoute;
  const isProtectedApi = pathname.startsWith("/api/admin");

  if (!isLoginRoute && !isProtectedPage && !isProtectedApi) {
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = isAdminAuthConfigured()
    ? await verifySessionToken(token)
    : null;

  if (isLoginRoute) {
    if (session) {
      return withPrivateHeaders(
        NextResponse.redirect(new URL("/admin", request.url)),
      );
    }
    return withPrivateHeaders(NextResponse.next());
  }

  if (!session) {
    if (isProtectedApi) {
      return withPrivateHeaders(
        NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
      );
    }

    const loginUrl = new URL("/admin/login", request.url);
    if (pathname !== "/admin") {
      loginUrl.searchParams.set("next", pathname);
    }
    return withPrivateHeaders(NextResponse.redirect(loginUrl));
  }

  return withPrivateHeaders(NextResponse.next());
}

export const config = {
  matcher: ["/admin/:path*", "/preview/:path*", "/api/admin/:path*"],
};
