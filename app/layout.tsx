import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";
import "./globals.css";

// Per-request CSP nonces must never be reused from prerendered HTML.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: "Skills Checklists | KTI Health", template: "%s | KTI Health" },
  description: "The skills checklist workspace for KTI Health healthcare staffing and services.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col">
        <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-white focus:p-4 focus:font-bold">Skip to content</a>
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
