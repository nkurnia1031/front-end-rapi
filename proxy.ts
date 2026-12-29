import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

/**
 * Public routes that do not require authentication.
 * All other routes are considered protected and require
 * a valid session (enforced client-side by AuthGuard).
 *
 * When the auth system is upgraded to use HTTP-only cookies
 * or JWT tokens, this proxy should be extended with an optimistic
 * server-side redirect check. API/BFF authorization remains authoritative.
 */
const PUBLIC_ROUTES = ["/", "/login", "/tentang"]

function isPublicRoute(pathname: string): boolean {
  return PUBLIC_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  )
}

function isStaticAsset(pathname: string): boolean {
  return (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.includes(".") // files with extensions (images, fonts, etc.)
  )
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Skip proxy for static assets and API routes
  if (isStaticAsset(pathname)) {
    return NextResponse.next()
  }

  // For public routes, allow access
  if (isPublicRoute(pathname)) {
    return NextResponse.next()
  }

  // For protected routes, allow access (client-side AuthGuard handles redirect).
  // When a server-side session cookie is available, add an optimistic redirect:
  //
  // const sessionToken = request.cookies.get("session-token")?.value
  // if (!sessionToken) {
  //   const loginUrl = new URL("/login", request.url)
  //   loginUrl.searchParams.set("callbackUrl", pathname)
  //   return NextResponse.redirect(loginUrl)
  // }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
}
