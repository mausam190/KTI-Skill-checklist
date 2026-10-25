"use client";

import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { useRef, useState } from "react";
import type { ChecklistFormValues } from "@/lib/checklist-form";
import { PROFICIENCY_SCALE, type ChecklistSection as Section } from "@/lib/checklist-types";

type Props = {
  section: Section;
  sectionIndex: number;
  startIndex: number;
  expanded: boolean;
  toggle: () => void;
  ratings: string[];
  register: UseFormRegister<ChecklistFormValues>;
  errors: FieldErrors<ChecklistFormValues>;
  onRate: (skillIndex: number, rating: string) => void;
  onManualRate: () => void;
  onMarkAll: (rating: string) => void;
  onUndo: () => void;
  canUndo: boolean;
};

export function ChecklistSection({ section, sectionIndex, startIndex, expanded, toggle, ratings, register, errors, onRate, onManualRate, onMarkAll, onUndo, canUndo }: Props) {
  const [bulkRating, setBulkRating] = useState("");
  const applyRef = useRef<HTMLButtonElement>(null);
  const completed = section.skills.filter((_, index) => /^[1-4]$/.test(ratings[startIndex + index] ?? "")).length;
  const hasErrors = section.skills.some((_, index) => errors.ratings?.[startIndex + index]);
  const headingId = `section-heading-${sectionIndex}`;
  const panelId = `section-panel-${sectionIndex}`;

  return (
    <section aria-labelledby={headingId} className="checklist-section rounded-xl border border-slate-300 bg-white">
      <div className="section-header sticky top-0 z-10 rounded-t-xl border-b border-slate-300 bg-primary-light p-4 sm:px-6">
        <h2 id={headingId}>
          <button type="button" aria-expanded={expanded} aria-controls={panelId} onClick={toggle} className="flex min-h-11 w-full flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-sm text-left">
            <span className="text-lg font-bold sm:text-xl">{section.title}</span>
            <span className="flex items-center gap-3 text-sm font-medium">
              <span className={hasErrors ? "text-red-800" : "text-slate-700"}>{completed} of {section.skills.length} rated{hasErrors ? " · Rating required" : ""}</span>
              <span aria-hidden="true" className="screen-only text-xl">{expanded ? "−" : "+"}</span>
            </span>
          </button>
        </h2>
        <div className="rating-columns mt-2" aria-hidden="true">
          <span className="hidden text-sm font-bold sm:block">Skill</span>
          {PROFICIENCY_SCALE.map(({ value }) => <span key={value} className="text-center text-sm font-bold">{value}</span>)}
        </div>
      </div>
      <div id={panelId} className={`skills-panel divide-y divide-slate-200 ${expanded ? "" : "is-collapsed"}`}>
        {section.skills.length > 0 && <div className="screen-only p-4 sm:px-6">
          <label htmlFor={`bulk-rating-${sectionIndex}`} className="mb-2 block text-sm font-semibold">Mark all as… <span className="font-normal text-slate-600">(optional)</span></label>
          <div className="flex flex-wrap items-center gap-2">
            <select id={`bulk-rating-${sectionIndex}`} value={bulkRating} onChange={(event) => setBulkRating(event.target.value)} className="min-h-11 w-full min-w-0 rounded-lg border border-slate-500 bg-white px-3 py-2 text-base sm:w-auto sm:max-w-sm">
              <option value="">Choose a rating</option>
              {PROFICIENCY_SCALE.map(({ value, label }) => <option key={value} value={value}>{value} — {label}</option>)}
            </select>
            <button ref={applyRef} type="button" disabled={!bulkRating} onClick={() => onMarkAll(bulkRating)} className="min-h-11 rounded-lg bg-primary-light px-4 py-2 text-sm font-bold hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-60">Apply to section</button>
            <button type="button" disabled={!canUndo} onClick={() => { onUndo(); applyRef.current?.focus(); }} className="min-h-11 rounded-lg px-4 py-2 text-sm font-bold underline underline-offset-4 disabled:cursor-not-allowed disabled:opacity-60">Undo</button>
          </div>
          <p role="status" aria-live="polite" className="mt-2 text-xs text-slate-600">{canUndo ? "Section ratings updated. Undo is available." : "Applies to every skill in this section."}</p>
        </div>}
        {section.skills.map((skill, index) => {
          const skillIndex = startIndex + index;
          const error = errors.ratings?.[skillIndex]?.message;
          const errorId = `skill-error-${skillIndex}`;
          return (
            <fieldset key={skill.id} id={`skill-${skillIndex}`} tabIndex={0} aria-keyshortcuts="1 2 3 4" aria-invalid={Boolean(error)} aria-describedby={`rating-shortcuts${error ? ` ${errorId}` : ""}`} onKeyDown={(event) => {
              if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey || event.nativeEvent.isComposing || !/^[1-4]$/.test(event.key)) return;
              const target = event.target;
              if (target !== event.currentTarget && !(target instanceof HTMLInputElement && target.type === "radio")) return;
              event.preventDefault();
              onRate(skillIndex, event.key);
            }} className={`skill-row min-w-0 scroll-mt-40 px-4 py-3 sm:px-6 ${error ? "bg-red-50 ring-2 ring-inset ring-red-700" : ""}`}>
              <legend className="sr-only">{skill.label}</legend>
              <div className="rating-columns items-center gap-y-3">
                <span aria-hidden="true" className="col-span-4 text-sm leading-relaxed font-medium sm:col-span-1">{skill.label}</span>
                {PROFICIENCY_SCALE.map(({ value, label }) => {
                  const selected = ratings[skillIndex] === String(value);
                  return (
                    <label key={value} className={`rating-option flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1 rounded-lg border-2 py-2 text-sm font-bold ${selected ? "border-primary bg-primary text-white" : "border-slate-300 bg-white text-primary hover:border-primary"}`}>
                      <input
                        {...register(`ratings.${skillIndex}`, { onChange: onManualRate })}
                        id={`rating-${skillIndex}-${value}`}
                        type="radio"
                        value={String(value)}
                        aria-label={`${value} — ${label}`}
                        required
                        aria-describedby={error ? errorId : undefined}
                        className="size-4 accent-accent"
                      />
                      <span aria-hidden="true">{value}</span>
                    </label>
                  );
                })}
              </div>
              {error && <p id={errorId} className="mt-3 text-sm font-semibold text-red-800">{error}</p>}
            </fieldset>
          );
        })}
        {section.skills.length === 0 && <p className="p-6 text-sm text-slate-600">No skills have been added to this section yet.</p>}
      </div>
    </section>
  );
}
