"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CERTIFICATION_STATEMENT, checklistFormDefaults, createChecklistFormSchema, localToday, type ChecklistFormValues } from "@/lib/checklist-form";
import { PROFICIENCY_SCALE, type Checklist } from "@/lib/checklist-types";
import { ChecklistSection } from "@/components/checklist-section";
import { useChecklistDraft } from "@/lib/use-checklist-draft";
import { submitChecklistWithDraftCleanup, type ChecklistSubmitter } from "@/lib/checklist-submission";
import { ChecklistPrintDocument } from "@/components/checklist-print-document";
import { createChecklistDocument } from "@/lib/checklist-document";
import { createChecklistSubmitter } from "@/lib/submit-checklist";

const applicantFields = [
  { name: "fullName", label: "Full name", type: "text", autoComplete: "name" },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  { name: "phone", label: "Phone", type: "tel", autoComplete: "tel" },
  { name: "licenseNumber", label: "Professional license number (optional)", type: "text", autoComplete: "off" },
  { name: "yearsExperience", label: "Years of experience", type: "number", autoComplete: "off" },
  { name: "date", label: "Date", type: "date", autoComplete: "off" },
  { name: "ssnLast4", label: "Last 4 SSN", type: "text", autoComplete: "off" },
] as const;

export function ChecklistForm({ checklist, submitChecklist }: { checklist: Checklist; submitChecklist?: ChecklistSubmitter }) {
  const router = useRouter();
  const [website, setWebsite] = useState("");
  const skills = useMemo(() => checklist.sections.flatMap((section) => section.skills), [checklist]);
  const skillIds = useMemo(() => skills.map((skill) => skill.id), [skills]);
  const sendChecklist = useMemo(() => submitChecklist ?? createChecklistSubmitter(checklist.slug, skillIds, () => website), [submitChecklist, checklist.slug, skillIds, website]);
  const total = skills.length;
  const sectionStarts = checklist.sections.map((_, index) => checklist.sections.slice(0, index).reduce((sum, section) => sum + section.skills.length, 0));
  const [expanded, setExpanded] = useState(() => checklist.sections.map(() => true));
  const [validated, setValidated] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submissionMessage, setSubmissionMessage] = useState("");
  const [sectionUndo, setSectionUndo] = useState<Record<number, string[] | undefined>>({});
  const [pdfBusy, setPdfBusy] = useState(false);
  const [pdfMessage, setPdfMessage] = useState("");
  const [pdfFailed, setPdfFailed] = useState(false);
  const statusRef = useRef<HTMLDivElement>(null);
  const form = useForm<ChecklistFormValues>({
    resolver: zodResolver(createChecklistFormSchema(total)),
    defaultValues: checklistFormDefaults(total),
    shouldFocusError: false,
    reValidateMode: "onChange",
  });
  const { register, handleSubmit, control, reset, setValue, getValues, formState: { errors, isSubmitting, submitCount } } = form;
  const { status: draftStatus, clearDraft } = useChecklistDraft(checklist.slug, skillIds, form);
  const ratings = useWatch({ control, name: "ratings" });
  const completed = ratings.filter((rating) => /^[1-4]$/.test(rating)).length;
  const errorCount = applicantFields.filter(({ name }) => errors[name]).length + Number(Boolean(errors.certification)) + skills.filter((_, index) => errors.ratings?.[index]).length;

  function clearSectionUndo(sectionIndex: number) {
    setSectionUndo((current) => ({ ...current, [sectionIndex]: undefined }));
    setValidated(false);
  }

  function rateSkill(skillIndex: number, rating: string, sectionIndex: number) {
    if (submitted || isSubmitting) return;
    setValue(`ratings.${skillIndex}`, rating, { shouldDirty: true, shouldValidate: submitCount > 0 });
    clearSectionUndo(sectionIndex);
  }

  function markSection(sectionIndex: number, rating: string) {
    if (!/^[1-4]$/.test(rating)) return;
    const next = [...getValues("ratings")];
    const start = sectionStarts[sectionIndex];
    const count = checklist.sections[sectionIndex].skills.length;
    // Capture before mutating: React may defer the state updater until after next.fill().
    const previous = next.slice(start, start + count);
    setSectionUndo((current) => ({ ...current, [sectionIndex]: previous }));
    next.fill(rating, start, start + count);
    setValue("ratings", next, { shouldDirty: true, shouldValidate: submitCount > 0 });
    setValidated(false);
  }

  function undoSection(sectionIndex: number) {
    const previous = sectionUndo[sectionIndex];
    if (!previous) return;
    const next = [...getValues("ratings")];
    next.splice(sectionStarts[sectionIndex], previous.length, ...previous);
    setValue("ratings", next, { shouldDirty: true, shouldValidate: submitCount > 0 });
    clearSectionUndo(sectionIndex);
  }

  function revealAndFocus(id: string, containerId = id) {
    requestAnimationFrame(() => {
      const target = document.getElementById(id);
      target?.focus({ preventScroll: true });
      document.getElementById(containerId)?.scrollIntoView({
        block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      });
    });
  }

  function focusFirstError(currentErrors: FieldErrors<ChecklistFormValues>) {
    setValidated(false);
    const firstField = applicantFields.find(({ name }) => currentErrors[name]);
    if (firstField) return revealAndFocus(firstField.name, `field-${firstField.name}`);
    if (currentErrors.certification) return revealAndFocus("certification", "certification-section");
    const skillIndex = skills.findIndex((_, index) => currentErrors.ratings?.[index]);
    if (skillIndex >= 0) {
      const sectionIndex = checklist.sections.findIndex((section, index) => skillIndex >= sectionStarts[index] && skillIndex < sectionStarts[index] + section.skills.length);
      setExpanded((current) => current.map((open, index) => index === sectionIndex || open));
      revealAndFocus(`rating-${skillIndex}-1`, `skill-${skillIndex}`);
    }
  }

  function resetChecklist() {
    if (!window.confirm("Reset this checklist? All applicant information, skill ratings, and its saved draft will be cleared.")) return;
    reset(checklistFormDefaults(total, localToday()));
    clearDraft();
    setSectionUndo({});
    setExpanded(checklist.sections.map(() => true));
    setValidated(false);
    revealAndFocus("fullName");
  }

  async function onValid(values: ChecklistFormValues) {
    setSubmissionMessage("");
    {
      try {
        const result = await submitChecklistWithDraftCleanup(values, sendChecklist, clearDraft);
        if (result.success) {
          setSubmitted(true);
          setSubmissionMessage(result.draftCleared ? "Your checklist has been submitted. The saved draft has been cleared." : "Your checklist has been submitted, but the saved draft could not be removed from this browser.");
          if (result.referenceId) {
            router.push(`/thank-you/${result.referenceId}${result.draftCleared ? "" : "?draft=retained"}`);
            return;
          }
        } else {
          setSubmissionMessage(result.message || "Submission failed. Your draft has been kept. Please try again.");
        }
      } catch {
        setSubmissionMessage("Submission failed. Your draft has been kept. Please try again.");
      }
    }
    setValidated(true);
    requestAnimationFrame(() => {
      statusRef.current?.focus();
      statusRef.current?.scrollIntoView({ block: "center" });
    });
  }

  async function downloadPdf(values: ChecklistFormValues) {
    setPdfBusy(true);
    setPdfMessage("");
    setPdfFailed(false);
    try {
      const { downloadChecklistPdf } = await import("@/lib/checklist-pdf");
      await downloadChecklistPdf(createChecklistDocument(checklist, values));
      setPdfMessage("PDF downloaded. Your saved draft has been kept.");
    } catch {
      setPdfFailed(true);
      setPdfMessage("The PDF could not be created. Please try again, or use Print to save a PDF from your browser.");
    } finally { setPdfBusy(false); }
  }

  return (
    <>
    <noscript><p role="alert" className="my-4 rounded-lg bg-orange-50 p-4">Enable JavaScript to complete and submit this checklist. Your information will not be submitted without it.</p></noscript>
    <form method="post" action="/api/submit" noValidate onSubmit={(event) => { void handleSubmit(onValid, focusFirstError)(event); }} onChange={() => setValidated(false)} className="screen-only mt-8 space-y-8">
      <div hidden aria-hidden="true">
        <label htmlFor="website">Leave this field empty</label>
        <input value={website} onChange={(event) => setWebsite(event.target.value)} id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="screen-only flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
        <p>Drafts, including applicant details, are saved on this device. Reset clears this checklist&apos;s draft.</p>
        <p role="status" aria-live="polite" aria-atomic="true" className="shrink-0 font-medium">
          {draftStatus === "saved" ? "Draft saved" : draftStatus === "restored" ? "Draft restored" : draftStatus === "saving" ? "Saving draft…" : draftStatus === "unavailable" ? "Draft could not be saved or cleared. Browser storage is unavailable." : draftStatus === "invalid" ? "Saved draft could not be restored. New edits will start a new draft." : draftStatus === "cleared" ? "Draft cleared" : "Draft saves automatically"}
        </p>
      </div>
      <fieldset disabled={isSubmitting || submitted} className="min-w-0 space-y-8">
      <section aria-labelledby="applicant-heading" className="rounded-xl border border-slate-300 bg-white p-5 sm:p-7">
        <h2 id="applicant-heading" className="text-2xl font-bold">Applicant information</h2>
        <p className="mt-2 text-sm text-slate-600">All fields are required unless marked optional.</p>
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          {applicantFields.map((field) => {
            const error = errors[field.name]?.message;
            return (
              <div key={field.name} id={`field-${field.name}`} className="min-w-0 scroll-mt-8">
                <label htmlFor={field.name} className="mb-2 block text-sm font-bold">{field.label}</label>
                <input
                  {...register(field.name)} id={field.name} type={field.type} autoComplete={field.autoComplete}
                  required={field.name !== "licenseNumber"}
                  aria-invalid={Boolean(error)}
                  aria-describedby={[field.name === "ssnLast4" ? "ssn-hint" : "", error ? `${field.name}-error` : ""].filter(Boolean).join(" ") || undefined}
                  inputMode={field.name === "ssnLast4" ? "numeric" : field.name === "yearsExperience" ? "decimal" : undefined}
                  maxLength={field.name === "ssnLast4" ? 4 : undefined}
                  min={field.name === "yearsExperience" ? 0 : undefined}
                  step={field.name === "yearsExperience" ? "any" : undefined}
                  className={`min-h-12 w-full min-w-0 rounded-lg border bg-white px-3 py-3 text-base text-primary ${error ? "border-red-700 bg-red-50 ring-1 ring-red-700" : "border-slate-500"}`}
                />
                {field.name === "ssnLast4" && <p id="ssn-hint" className="mt-2 text-sm text-slate-600">Enter only the last four digits, not your full SSN.</p>}
                {error && <p id={`${field.name}-error`} className="mt-2 text-sm font-semibold text-red-800">{error}</p>}
              </div>
            );
          })}
        </div>
      </section>

      <section id="certification-section" aria-labelledby="certification-heading" className={`scroll-mt-8 rounded-xl border p-5 sm:p-7 ${errors.certification ? "border-red-700 bg-red-50 ring-1 ring-red-700" : "border-slate-300 bg-white"}`}>
        <h2 id="certification-heading" className="text-2xl font-bold">Certification</h2>
        <label className="mt-4 flex min-h-12 cursor-pointer items-start gap-3 leading-relaxed text-slate-700">
          <input {...register("certification")} id="certification" type="checkbox" required aria-invalid={Boolean(errors.certification)} aria-describedby={errors.certification ? "certification-error" : undefined} className="mt-1 size-6 shrink-0 accent-primary" />
          <span>{CERTIFICATION_STATEMENT} <span className="font-bold">(Required)</span></span>
        </label>
        {errors.certification && <p id="certification-error" className="mt-3 text-sm font-semibold text-red-800">{errors.certification.message}</p>}
      </section>

      <section aria-labelledby="instructions-heading">
        <h2 id="instructions-heading" className="text-2xl font-bold">Instructions &amp; proficiency scale</h2>
        <p className="mt-3 leading-relaxed text-slate-700">Select one rating for every skill based on your current experience. Use 1 for a skill you have not performed. You can expand or collapse each section. The optional section helper applies one rating to all its skills; Undo restores the previous ratings until you edit that section again.</p>
        <p id="rating-shortcuts" className="screen-only mt-3 text-sm text-slate-600">Keyboard: focus a skill row and press 1, 2, 3, or 4 to rate it. Arrow keys also work within each radio group.</p>
        <ol aria-label="Proficiency scale" className="mt-5 grid gap-3 sm:grid-cols-2">
          {PROFICIENCY_SCALE.map(({ value, label }) => <li key={value} className="flex items-center gap-3 rounded-lg bg-primary-light p-4 text-sm"><span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white font-bold">{value}</span>{label}</li>)}
        </ol>
      </section>

      <section aria-labelledby="progress-heading" className="rounded-xl border border-slate-300 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="progress-heading" className="text-lg font-bold">Checklist progress</h2>
          <p role="status" aria-live="polite" aria-atomic="true" className="text-sm font-semibold">{completed} of {total} skills rated</p>
        </div>
        <progress aria-label="Skills rated" value={completed} max={total || 1} className="mt-4 block h-3 w-full overflow-hidden rounded-full" />
      </section>

      {errorCount > 0 && <div role="alert" className="screen-only rounded-lg border border-red-700 bg-red-50 p-5 text-red-800">
        <p className="font-bold">Please correct {errorCount} {errorCount === 1 ? "item" : "items"} before submitting or downloading a PDF.</p>
        <button type="button" onClick={() => focusFirstError(errors)} className="mt-2 min-h-11 text-left text-sm font-bold underline underline-offset-4">Go to the first incomplete or invalid item</button>
      </div>}

      {checklist.sections.map((section, index) => <ChecklistSection key={index} section={section} sectionIndex={index} startIndex={sectionStarts[index]} expanded={expanded[index]} toggle={() => setExpanded((current) => current.map((open, sectionIndex) => sectionIndex === index ? !open : open))} ratings={ratings} register={register} errors={errors} onRate={(skillIndex, rating) => rateSkill(skillIndex, rating, index)} onManualRate={() => clearSectionUndo(index)} onMarkAll={(rating) => markSection(index, rating)} onUndo={() => undoSection(index)} canUndo={Boolean(sectionUndo[index])} />)}

      <div className="screen-only rounded-xl border border-slate-300 bg-white p-5 sm:p-7">
        <p className="mb-5 text-sm leading-relaxed text-slate-600">Submit your completed checklist to KTI Health recruiting. A PDF copy will be emailed to the recruiting team, and you will receive a confirmation reference.</p>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={resetChecklist} className="min-h-12 rounded-lg border border-slate-500 px-6 py-3 font-bold hover:bg-primary-light">Reset</button>
          <button type="submit" disabled={isSubmitting} className="min-h-12 rounded-lg bg-accent px-6 py-3 font-bold text-primary-dark hover:bg-accent-hover disabled:opacity-60 sm:ml-auto">{isSubmitting ? "Submitting…" : "Submit"}</button>
        </div>
      </div>
      </fieldset>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => window.print()} className="min-h-12 rounded-lg border border-primary bg-primary-light px-6 py-3 font-bold hover:bg-slate-200">Print</button>
        <button type="button" disabled={pdfBusy || isSubmitting} onClick={() => { setPdfMessage(""); void handleSubmit(downloadPdf, focusFirstError)(); }} className="min-h-12 rounded-lg border border-primary bg-white px-6 py-3 font-bold hover:bg-primary-light disabled:opacity-60">{pdfBusy ? "Creating PDF…" : "Download PDF"}</button>
        <p className="text-sm text-slate-600">PDF download requires a completed checklist. Print can include an unfinished draft.</p>
      </div>
      {pdfMessage && <p role={pdfFailed ? "alert" : "status"} className={`text-sm font-medium ${pdfFailed ? "text-red-800" : "text-primary"}`}>{pdfMessage}</p>}
      {validated && <div ref={statusRef} role="status" tabIndex={-1} className="screen-only mt-5 rounded-lg border border-primary bg-primary-light p-4 leading-relaxed">
        {submissionMessage}
      </div>}
    </form>
    <ChecklistPrintDocument checklist={checklist} control={control} />
    </>
  );
}
