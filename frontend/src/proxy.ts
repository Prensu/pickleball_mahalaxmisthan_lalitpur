import { NextResponse, type NextRequest } from "next/server";

// Sends signed-out visitors to the login page. This is only for convenience:
// FastAPI checks the cookie on every admin request, and that is the real protection.
export function proxy(request: NextRequest) {
  const isLogin = request.nextUrl.pathname === "/admin/login";
  if (!isLogin && !request.cookies.has("admin_session")) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/admin", "/admin/:path*"] };
