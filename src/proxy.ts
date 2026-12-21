import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE_NAME = "mg_admin_session";

/**
 * Next.js 16 coarse network-boundary proxy for /admin routes.
 * Real authorization is always enforced server-side in layouts, server actions, and API handlers.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    const hasCookie = Boolean(request.cookies.get(SESSION_COOKIE_NAME)?.value);
    if (!hasCookie) {
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
