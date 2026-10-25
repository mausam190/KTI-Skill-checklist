import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/server/admin-auth";
import { getDatabase } from "@/lib/server/database";
import type { ChecklistDocument } from "@/lib/checklist-document";
import { sectionAverages } from "@/lib/admin-submissions";
import { ChecklistDocumentView } from "@/components/checklist-document-view";
import { AdminControls } from "@/components/admin-controls";
import { SiteHeader } from "@/components/site-header";

export default async function SubmissionDetail({ params }: { params: Promise<{ referenceId: string }> }) {
  await requireAdmin();
  const { referenceId } = await params;
  if (!z.uuid().safeParse(referenceId).success) notFound();
  const result = await (async () => {
    try {
      const record = await getDatabase().submission.findUnique({ where: { referenceId } });
      return record ? { record, document: JSON.parse(record.documentJson) as ChecklistDocument } : null;
    } catch { return undefined; }
  })();
  if (result === null) notFound();
  return <><SiteHeader /><main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-8">
    <div className="screen-only mb-6 flex flex-wrap items-center justify-between gap-3"><Link href="/admin" prefetch={false} className="inline-flex min-h-11 items-center font-bold underline">Back to submissions</Link><AdminControls print={Boolean(result)} /></div>
    {result ? <>
      <div className="screen-only mb-6 break-words text-sm text-slate-600"><p>Reference: {referenceId}</p><p>Submitted: {result.record.createdAt.toISOString().replace("T", " ")} (UTC)</p><p>Email status: {result.record.emailStatus}</p></div>
      <ChecklistDocumentView document={result.document} visible />
      <section className="screen-only mt-8 rounded-xl border border-slate-300 bg-white p-5" aria-labelledby="averages-heading"><h2 id="averages-heading" className="text-2xl font-bold">Average rating per section</h2><p className="mt-2 text-sm text-slate-600">Mean of rated skills on the 1–4 proficiency scale.</p><dl className="mt-5 space-y-4">{sectionAverages(result.document).map((section, index) => <div key={index} className="flex flex-wrap justify-between gap-2 border-t border-slate-200 pt-3"><dt>{section.title}</dt><dd className="font-bold">{section.average === null ? "No rated skills" : `${section.average.toFixed(2)} / 4`} <span className="text-sm font-normal">({section.count} of {section.total} rated)</span></dd></div>)}</dl></section>
    </> : <><h1 className="text-2xl font-bold">Submission unavailable</h1><p className="mt-4" role="alert">Please try again later.</p></>}
  </main></>;
}
