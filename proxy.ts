import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { resolveAuthSecret, SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth/session"

// Public routes (no password required)
function isPublic(pathname: string): boolean {
  if (pathname.startsWith("/login")) return true
  if (pathname.startsWith("/_next")) return true
  if (pathname.startsWith("/favicon")) return true
  if (pathname === "/robots.txt") return true
  if (pathname === "/sitemap.xml") return true
  return false
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl

  if (isPublic(pathname)) return NextResponse.next()

  const expected = process.env.APP_PASSWORD
  if (!expected) {
    if (process.env.NODE_ENV !== "production") return NextResponse.next()
    return NextResponse.redirect(new URL("/login?error=config", req.url))
  }

  const secret = resolveAuthSecret()
  if (!secret) return NextResponse.redirect(new URL("/login?error=config", req.url))
  const cookie = req.cookies.get(SESSION_COOKIE_NAME)?.value
  if (await verifySessionToken(cookie, secret)) return NextResponse.next()

  // Redirect to login, preserving target path
  const loginUrl = new URL("/login", req.url)
  if (pathname !== "/") loginUrl.searchParams.set("next", pathname + req.nextUrl.search)
  return NextResponse.redirect(loginUrl)
}

export const config = {
  // Run on every path except static assets and image optimizer.
  matcher: ["/((?!_next/static|_next/image).*)"],
}
