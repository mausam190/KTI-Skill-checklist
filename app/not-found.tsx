import Link from "next/link";
import { SiteHeader } from "@/components/site-header";

export default function NotFound() {
  return (
    <>
    <SiteHeader />
    <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-6 py-16 sm:px-10">
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="mt-4 text-slate-600">The page you requested could not be found.</p>
      <Link href="/" className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-accent px-5 py-3 font-bold text-primary-dark hover:bg-accent-hover">Browse skills checklists</Link>
    </main>
    </>
  );
}
