import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = { title: "Privacy notice" };

export default function PrivacyPage() {
  return (
    <>
    <SiteHeader />
    <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-6 py-12 sm:px-10">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Privacy notice</h1>
      <div className="mt-6 max-w-2xl space-y-5 leading-relaxed text-slate-700">
        <p>This page is a placeholder for KTI Health&apos;s privacy notice. The completed notice and privacy contact information will be added here.</p>
        <p>The current checklist directory lets you browse and complete sample checklists. Search filters the list in your browser. Drafts are saved in this browser&apos;s local storage, separately for each checklist, so you can return later on the same device. Drafts include applicant details, the last four SSN digits, certification, and skill ratings. Reset removes the saved draft for that checklist. Browser settings can also clear stored drafts.</p>
        <p>Submitting sends your applicant details, certification, and ratings to KTI Health. The completed checklist is stored in the submission database, and a PDF copy is emailed to the configured recruiting address. A confirmed successful submission clears the saved draft. Failed attempts retain your draft so you can retry. Printing and Download PDF create copies on your device.</p>
        <p>A random submission token and a fingerprint of your completed answers are stored in this browser to prevent duplicate submissions when you retry. The server uses short-lived, hashed request identifiers for spam prevention. Applicant details are not written to application logs. KTI Health must provide its retention policy and privacy contact before collecting real applicant information.</p>
        <Link href="/" className="inline-flex min-h-11 items-center font-bold text-primary underline underline-offset-4">Return to Skills Checklists</Link>
      </div>
    </main>
    </>
  );
}
