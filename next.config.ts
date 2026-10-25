import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    const headers = [
      { key: "Cache-Control", value: "private, no-store, max-age=0" },
      { key: "Referrer-Policy", value: "no-referrer" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Content-Security-Policy", value: "frame-ancestors 'none'; form-action 'self'; base-uri 'self'; object-src 'none'" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Strict-Transport-Security", value: "max-age=31536000" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
      { key: "X-Robots-Tag", value: "noindex, nofollow" },
    ];
    // The demo blocks every route by default; private routes retain their
    // existing noindex policy even after public indexing is enabled.
    return [{ source: "/:path*", headers: headers.filter(({ key }) => key !== "Cache-Control" && (key !== "X-Robots-Tag" || process.env.ALLOW_INDEXING !== "true")) },
      { source: "/admin/:path*", headers: headers.filter(({ key }) => key !== "Content-Security-Policy") },
      { source: "/api/:path*", headers }];
  },
  outputFileTracingIncludes: {
    "/api/submit": ["./public/images/kti-health-logo.png"],
  },
};

export default nextConfig;
