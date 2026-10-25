import { z } from "zod";
import { plainText } from "./input-sanitization";
import type { ChecklistDocument } from "./checklist-document";

export const adminFiltersSchema = z.object({
  checklist: z.string().max(100).default(""),
  name: plainText().max(200).default(""),
  from: z.union([z.iso.date(), z.literal("")]).default(""),
  to: z.union([z.iso.date(), z.literal("")]).default(""),
  page: z.number().int().min(1).max(100000).default(1),
}).strict().refine((value) => !value.from || !value.to || value.from <= value.to, "Start date must be on or before end date.");
export type AdminFilters = z.infer<typeof adminFiltersSchema>;
export type AdminListItem = { referenceId: string; applicantName: string; checklistSlug: string; createdAt: string; emailStatus: string };

export function sectionAverages(document: ChecklistDocument) {
  return document.sections.map((section) => {
    const ratings = section.skills.flatMap((skill) => skill.rating !== null && skill.rating >= 1 && skill.rating <= 4 ? [skill.rating] : []);
    return { title: section.title, count: ratings.length, total: section.skills.length, average: ratings.length ? ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length : null };
  });
}

export function csvCell(value: string | number) {
  let text = String(value);
  // Quoting keeps separators/newlines in one cell; an apostrophe neutralizes formula prefixes.
  if (/^[\s\u0000-\u001f]*[=+\-@＝＋－＠]/u.test(text) || /^[\t\r\n]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}
