import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const development = process.env.NODE_ENV === "development";
  const pathname = request.nextUrl.pathname;
  const privatePage = pathname === "/admin" || pathname.startsWith("/admin/") || pathname.startsWith("/thank-you/");
  // Public HTML has build-time CSP hashes in its prerender metadata. A fresh
  // nonce here would block its already-generated scripts. Private pages remain
  // dynamic and receive a fresh nonce with private/no-store on every response.
  if (!development && !privatePage) return NextResponse.next();
  const nonce = randomBytes(16).toString("base64");
  const policy = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${development ? " 'unsafe-eval'" : ""}`,
    // Print layouts and React style properties require inline styles, never inline scripts.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:", "font-src 'self'", "media-src 'none'",
    `connect-src 'self'${development ? " ws: wss:" : ""}`,
    "object-src 'none'", "base-uri 'none'", "form-action 'self'",
    "frame-src 'none'", "frame-ancestors 'none'",
  ].join("; ");
  const headers = new Headers(request.headers);
  headers.set("Content-Security-Policy", policy);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("Content-Security-Policy", policy);
  response.headers.set("Cache-Control", "private, no-store, max-age=0");
  return response;
}

export const config = { matcher: ["/((?!api/|_next/static|_next/image|images/|favicon.ico).*)"] };
