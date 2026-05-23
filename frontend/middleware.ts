import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PUBLIC_PATHS = ["/", "/landing", "/auth"];

export function middleware(request: NextRequest) {
  const userId = request.cookies.get("user_id")?.value;
  const path = request.nextUrl.pathname;

  const isPublic = PUBLIC_PATHS.some(p => path === p || path.startsWith("/api"));

  if (!isPublic && !userId) {
    return NextResponse.redirect(new URL("/auth", request.url));
  }

  // Only redirect to dashboard if logged in and trying to access /auth
  if (userId && path === "/auth") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};