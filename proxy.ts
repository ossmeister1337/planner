import { NextResponse, type NextRequest } from "next/server";

// Must match SESSION_COOKIE in lib/auth/session.ts.
const SESSION_COOKIE = "tl_session";

/**
 * Fast redirect to /login when there's no session cookie at all.
 * The real session check happens on the server in each page/action.
 */
export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const isProtected = path === "/trips" || path.startsWith("/trips/");
  if (isProtected && !request.cookies.has(SESSION_COOKIE)) {
    const login = request.nextUrl.clone();
    login.pathname = "/login";
    login.search = `?next=${encodeURIComponent(path + request.nextUrl.search)}`;
    return NextResponse.redirect(login);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/trips/:path*"],
};
