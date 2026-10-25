import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { SiteHeader } from "@/components/site-header";
import { isConfirmedSubmission } from "@/lib/server/submission-repository";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Thank you", robots: { index: false, follow: false } };

export default async function ThankYouPage({ params, searchParams }: {
  params: Promise<{ referenceId: string }>;
  searchParams: Promise<{ draft?: string }>;
}) {
  const { referenceId } = await params;
  if (!z.uuid().safeParse(referenceId).success) notFound();
  let confirmed = false;
  try { confirmed = await isConfirmedSubmission(referenceId); } catch { /* No database or personal data in error output. */ }
  if (!confirmed) notFound();
  const { draft } = await searchParams;
  return <>
    <SiteHeader />
    <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-3xl flex-1 px-6 py-16 sm:px-10">
      <div className="rounded-xl border border-slate-300 bg-white p-6 sm:p-10">
        <p className="font-bold text-primary">Submission complete</p>
        <h1 className="mt-3 text-3xl font-bold sm:text-4xl">Thank you for submitting your checklist</h1>
        <p className="mt-5 leading-relaxed text-slate-700">Your checklist has been saved. A PDF copy was accepted by the mail service for delivery to KTI Health recruiting.</p>
        <h2 className="mt-8 text-lg font-bold">Confirmation reference ID</h2>
        <p className="mt-2 break-all rounded-lg bg-primary-light p-4 font-mono text-lg">{referenceId}</p>
        <p className="mt-4 text-sm text-slate-600">Keep this reference for questions about your submission.</p>
        {draft === "retained" && <p role="alert" className="mt-5 rounded-lg bg-orange-50 p-4 text-primary">Your submission succeeded, but this browser could not remove the saved draft. Clear it through your browser&apos;s site storage settings.</p>}
        <Link href="/" className="mt-8 inline-flex min-h-12 items-center rounded-lg bg-accent px-6 py-3 font-bold text-primary-dark hover:bg-accent-hover">Return to Skills Checklists</Link>
      </div>
    </main>
  </>;
}
