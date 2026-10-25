import type { ChecklistFormValues } from "./checklist-form";

export type ChecklistSubmitter = (values: ChecklistFormValues) => Promise<{ success: true; referenceId?: string } | { success: false; message: string }>;

/** Integrations must explicitly confirm delivery. Validation or a rejected request never clears a draft. */
export async function submitChecklistWithDraftCleanup(values: ChecklistFormValues, submit: ChecklistSubmitter, clearDraft: () => boolean) {
  const result = await submit(values);
  if (result.success !== true) return result;
  return { ...result, draftCleared: clearDraft() };
}
