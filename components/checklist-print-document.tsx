"use client";

import { useWatch, type Control } from "react-hook-form";
import { checklistFormDefaults, type ChecklistFormValues } from "@/lib/checklist-form";
import { createChecklistDocument } from "@/lib/checklist-document";
import type { Checklist } from "@/lib/checklist-types";
import { ChecklistDocumentView } from "./checklist-document-view";

export function ChecklistPrintDocument({ checklist, control }: { checklist: Checklist; control: Control<ChecklistFormValues> }) {
  const watched = useWatch({ control });
  const values = { ...checklistFormDefaults(0), ...watched, ratings: watched.ratings?.map((value) => value ?? "") ?? [] };
  return <ChecklistDocumentView document={createChecklistDocument(checklist, values)} />;
}
