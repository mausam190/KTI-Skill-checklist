"use client";

import { JSON_REQUEST_HEADERS } from "@/lib/request-security";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import type { AdminFilters, AdminListItem } from "@/lib/admin-submissions";

type Results = { items: AdminListItem[]; page: number; pageSize: number; total: number };
const emptyFilters: AdminFilters = { checklist: "", name: "", from: "", to: "", page: 1 };

export function AdminDirectory({ initial, checklists }: { initial: Results; checklists: { slug: string; title: string }[] }) {
  const [results, setResults] = useState(initial);
  const [filters, setFilters] = useState(emptyFilters);
  const [applied, setApplied] = useState(emptyFilters);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function requestResults(next: AdminFilters, exportCsv = false) {
    setBusy(true); setError("");
    try {
      const response = await fetch(exportCsv ? "/api/admin/export" : "/api/admin/submissions", { method: "POST", headers: JSON_REQUEST_HEADERS, body: JSON.stringify(next), cache: "no-store" });
      if (response.status === 401) { window.location.replace("/admin/login"); return; }
      if (!response.ok) { setError((await response.json()).message); return; }
      if (exportCsv) {
        const url = URL.createObjectURL(await response.blob());
        const anchor = document.createElement("a");
        anchor.href = url; anchor.download = "kti-submissions.csv";
        document.body.appendChild(anchor); anchor.click(); anchor.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } else { setResults(await response.json()); setApplied(next); }
    } catch { setError("Unable to load submissions. Please try again."); }
    finally { setBusy(false); }
  }
  function apply(event: FormEvent) { event.preventDefault(); void requestResults({ ...filters, page: 1 }); }
  return <div className="mt-8 space-y-6">
    <form method="post" action="/api/admin/submissions" onSubmit={apply} className="rounded-xl border border-slate-300 bg-white p-5">
      <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <legend className="mb-4 text-lg font-bold">Filter submissions</legend>
        <div><label htmlFor="checklist-filter" className="mb-2 block text-sm font-bold">Checklist type</label><select id="checklist-filter" value={filters.checklist} onChange={(event) => setFilters({ ...filters, checklist: event.target.value })} className="min-h-12 w-full rounded-lg border border-slate-500 p-3"><option value="">All checklists</option>{checklists.map((checklist) => <option key={checklist.slug} value={checklist.slug}>{checklist.title}</option>)}</select></div>
        <div><label htmlFor="name-filter" className="mb-2 block text-sm font-bold">Applicant name</label><input id="name-filter" value={filters.name} maxLength={200} autoComplete="off" onChange={(event) => setFilters({ ...filters, name: event.target.value })} className="min-h-12 w-full rounded-lg border border-slate-500 p-3" /></div>
        <div><label htmlFor="from-filter" className="mb-2 block text-sm font-bold">Submitted from (UTC)</label><input id="from-filter" type="date" value={filters.from} onChange={(event) => setFilters({ ...filters, from: event.target.value })} className="min-h-12 w-full min-w-0 rounded-lg border border-slate-500 p-3" /></div>
        <div><label htmlFor="to-filter" className="mb-2 block text-sm font-bold">Submitted through (UTC)</label><input id="to-filter" type="date" value={filters.to} onChange={(event) => setFilters({ ...filters, to: event.target.value })} className="min-h-12 w-full min-w-0 rounded-lg border border-slate-500 p-3" /></div>
        <div className="flex flex-wrap gap-3 sm:col-span-2 lg:col-span-4"><button className="min-h-11 rounded-lg bg-accent px-5 py-2 font-bold text-primary-dark">Apply filters</button><button type="button" onClick={() => { setFilters(emptyFilters); void requestResults(emptyFilters); }} className="min-h-11 rounded-lg border border-primary px-5 py-2 font-bold">Clear filters</button></div>
      </fieldset>
    </form>
    {error && <p role="alert" className="rounded-lg bg-red-50 p-4 text-red-800">{error}</p>}
    <div className="flex flex-wrap items-center justify-between gap-3"><p role="status">{busy ? "Loading…" : `${results.total} submissions found`}</p><button disabled={busy || results.total === 0} onClick={() => void requestResults(applied, true)} className="min-h-11 rounded-lg border border-primary px-5 py-2 font-bold disabled:opacity-60">Export filtered CSV</button></div>
    <p className="text-sm text-slate-600">CSV includes all matching submissions, up to 1,000, with one row per section and its average rating. It excludes SSN digits and license numbers.</p>
    <div className="overflow-x-auto rounded-lg border border-slate-300 bg-white" role="region" aria-label="Submissions table" tabIndex={0}>
      <table className="w-full text-left text-sm"><caption className="sr-only">Submitted skills checklists</caption><thead className="bg-primary-light"><tr>{["Applicant", "Checklist", "Submitted (UTC)", "Email", "Review"].map((label) => <th key={label} scope="col" className="p-4">{label}</th>)}</tr></thead><tbody>
        {results.items.map((record) => <tr key={record.referenceId} className="border-t border-slate-200"><td className="p-4 font-semibold">{record.applicantName}</td><td className="p-4">{checklists.find((checklist) => checklist.slug === record.checklistSlug)?.title ?? record.checklistSlug}</td><td className="whitespace-nowrap p-4">{record.createdAt.slice(0, 16).replace("T", " ")}</td><td className="p-4">{record.emailStatus}</td><td className="p-4"><Link prefetch={false} href={`/admin/submissions/${record.referenceId}`} aria-label={`View ${record.applicantName}'s checklist`} className="inline-flex min-h-11 items-center font-bold underline underline-offset-4">View</Link></td></tr>)}
        {!results.items.length && <tr><td colSpan={5} className="p-6">No submissions match these filters.</td></tr>}
      </tbody></table>
    </div>
    <div className="flex flex-wrap items-center gap-4"><button disabled={busy || results.page <= 1} onClick={() => void requestResults({ ...applied, page: results.page - 1 })} className="min-h-11 rounded-lg border border-primary px-4 py-2 disabled:opacity-50">Previous</button><span>Page {results.page} of {Math.max(1, Math.ceil(results.total / results.pageSize))}</span><button disabled={busy || results.page * results.pageSize >= results.total} onClick={() => void requestResults({ ...applied, page: results.page + 1 })} className="min-h-11 rounded-lg border border-primary px-4 py-2 disabled:opacity-50">Next</button></div>
  </div>;
}
