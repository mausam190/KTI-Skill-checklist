"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { Checklist, ChecklistCategory } from "@/lib/checklist-types";

export type ChecklistSummary = Pick<Checklist, "id" | "slug" | "title" | "category" | "description">;

const groups: { category: ChecklistCategory; title: string; id: string }[] = [
  { category: "Nurse", title: "Nurse Skills Checklists", id: "nurse" },
  { category: "Therapist", title: "Therapist Skills Checklists", id: "therapist" },
  { category: "Allied/Other", title: "Other Skills Checklists", id: "other" },
];

export function ChecklistDirectory({ checklists }: { checklists: ChecklistSummary[] }) {
  const [query, setQuery] = useState("");
  const searchInput = useRef<HTMLInputElement>(null);
  const search = query.trim().toLocaleLowerCase("en");
  const filtered = checklists.filter((checklist) => checklist.title.toLocaleLowerCase("en").includes(search));

  return (
    <div id="checklists" className="scroll-mt-6">
      <div role="search" aria-label="Find a skills checklist" className="max-w-2xl">
        <label htmlFor="checklist-search" className="mb-2 block text-sm font-bold">Search checklists by name</label>
        <div className="flex flex-wrap items-center gap-3">
          <input
            ref={searchInput}
            id="checklist-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="e.g. ICU or Medical Assistant"
            aria-controls="checklist-results"
            aria-describedby="search-hint"
            className="min-h-12 min-w-0 flex-1 rounded-lg border border-slate-500 bg-white px-4 py-3 text-base text-primary placeholder:text-slate-500"
          />
          {query && (
            <button type="button" onClick={() => { setQuery(""); searchInput.current?.focus(); }} className="min-h-12 rounded-lg bg-primary-light px-4 py-3 text-sm font-bold hover:bg-slate-200">
              Clear search
            </button>
          )}
        </div>
        <p id="search-hint" className="mt-2 text-sm text-slate-600">Results update as you type.</p>
      </div>

      <p role="status" aria-live="polite" aria-atomic="true" className="mt-6 text-sm font-medium text-slate-600">
        {filtered.length === 0 ? "No checklists found." : `${filtered.length} ${filtered.length === 1 ? "checklist" : "checklists"} found.`}
        {search && " Clear or change your search to see more checklists."}
      </p>

      <div id="checklist-results" className="mt-8 space-y-12">
        {groups.map((group) => {
          const matches = filtered.filter((checklist) => checklist.category === group.category);
          const hasChecklists = checklists.some((checklist) => checklist.category === group.category);
          return (
            <section key={group.category} aria-labelledby={`${group.id}-heading`}>
              <div className="mb-5 border-l-4 border-accent pl-4">
                <h2 id={`${group.id}-heading`} className="text-2xl font-bold tracking-tight">{group.title}</h2>
                <p className="mt-2 text-sm text-slate-600">Fill out and submit your skills checklist</p>
              </div>
              {matches.length > 0 ? (
                <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {matches.map((checklist) => (
                    <li key={checklist.id} className="min-w-0">
                      <Link href={`/checklists/${checklist.slug}`} className="group flex h-full flex-col rounded-xl border border-primary/15 bg-white p-6 transition-colors hover:border-primary/50 hover:bg-primary-light motion-reduce:transition-none">
                        <h3 className="text-xl font-bold break-words group-hover:underline group-hover:underline-offset-4">{checklist.title}</h3>
                        <p className="mt-3 flex-1 text-sm leading-relaxed break-words text-slate-600">{checklist.description}</p>
                        <span aria-hidden="true" className="mt-6 flex items-center justify-between gap-4 text-sm font-bold">
                          View checklist <span className="flex size-9 items-center justify-center rounded-full bg-accent text-primary-dark">&rarr;</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="rounded-xl border border-dashed border-slate-300 bg-white/60 p-6 text-sm leading-relaxed text-slate-600">
                  {hasChecklists ? "No checklists in this category match your search." : "Checklists for this category are coming soon."}
                </p>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
