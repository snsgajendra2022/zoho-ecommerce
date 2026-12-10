import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isReservedSlug } from "./lib/storeUrl";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // /login?redirect=/{store}/... goes straight to that store's sign-in page
  if (pathname === "/login" || pathname === "/register") {
    const params = req.nextUrl.searchParams;
    const target = params.get("redirect") || params.get("callbackUrl") || "";
    const slug = target.startsWith("/") ? target.split(/[/?#]/)[1] : "";
    if (slug && !isReservedSlug(slug)) {
      const url = req.nextUrl.clone();
      url.pathname = `/${slug}${pathname}`;
      return NextResponse.redirect(url);
    }
  }

  // Handle /cart API requests (POST, DELETE, PUT or GET with accept: application/json)
  if (pathname === "/cart") {
    const isJsonRequest =
      req.method !== "GET" ||
      req.headers.get("accept")?.includes("application/json") ||
      req.headers.get("content-type")?.includes("application/json");

    if (isJsonRequest) {
      const url = req.nextUrl.clone();
      url.pathname = "/api/cart";
      return NextResponse.rewrite(url);
    }
  }

  // Allow direct static preview and access to all admin modules
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/cart", "/login", "/register"],
};
