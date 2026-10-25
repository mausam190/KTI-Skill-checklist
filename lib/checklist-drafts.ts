import { z } from "zod";
import type { ChecklistFormValues } from "./checklist-form";

export const checklistDraftKey = (slug: string) => `kti-health:checklist-draft:${slug}`;

const draftSchema = z.object({
  version: z.literal(1),
  slug: z.string(),
  savedAt: z.string(),
  values: z.object({
    fullName: z.string(), email: z.string(), phone: z.string(), licenseNumber: z.string(),
    yearsExperience: z.string(), date: z.string(), ssnLast4: z.string(), certification: z.boolean(),
    ratings: z.record(z.string(), z.enum(["", "1", "2", "3", "4"])),
  }),
});

export type DraftStatus = "empty" | "saving" | "saved" | "restored" | "invalid" | "unavailable" | "cleared";
type StorageAccess = () => Pick<Storage, "getItem" | "setItem" | "removeItem">;

/** Debounced, flushable persistence. Clear cancels pending writes before removing a draft. */
export function createChecklistDraftStore(slug: string, skillIds: string[], storage: StorageAccess, onStatus: (status: DraftStatus) => void) {
  const key = checklistDraftKey(slug);
  let pending: string | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;

  function flush() {
    clearTimeout(timer);
    if (pending === undefined) return;
    try {
      storage().setItem(key, pending);
      pending = undefined;
      onStatus("saved");
    } catch {
      onStatus("unavailable");
    }
  }

  return {
    restore(): ChecklistFormValues | undefined {
      let raw: string | null;
      try { raw = storage().getItem(key); } catch { onStatus("unavailable"); return; }
      if (raw === null) { onStatus("empty"); return; }
      try {
        const draft = draftSchema.parse(JSON.parse(raw));
        if (draft.slug !== slug) throw new Error("Mismatched checklist");
        onStatus("restored");
        return {
          ...draft.values,
          ratings: skillIds.map((id) => Object.hasOwn(draft.values.ratings, id) ? draft.values.ratings[id] : ""),
        };
      } catch { onStatus("invalid"); }
    },
    save(values: ChecklistFormValues) {
      // Serialize immediately; React Hook Form may mutate its values after this callback.
      pending = JSON.stringify({
        version: 1, slug, savedAt: new Date().toISOString(),
        values: { ...values, ratings: Object.fromEntries(skillIds.map((id, index) => [id, values.ratings[index] ?? ""])) },
      });
      onStatus("saving");
      clearTimeout(timer);
      timer = setTimeout(flush, 250);
    },
    clear(): boolean {
      clearTimeout(timer);
      pending = undefined;
      try {
        storage().removeItem(key);
        onStatus("cleared");
        return true;
      } catch { onStatus("unavailable"); return false; }
    },
    flush,
  };
}
