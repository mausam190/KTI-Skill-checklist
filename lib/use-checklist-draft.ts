"use client";

import { useEffect, useRef, useState } from "react";
import type { UseFormReturn } from "react-hook-form";
import { checklistFormDefaults, localToday, type ChecklistFormValues } from "./checklist-form";
import { createChecklistDraftStore, type DraftStatus } from "./checklist-drafts";

export function useChecklistDraft(slug: string, skillIds: string[], form: UseFormReturn<ChecklistFormValues>) {
  const { reset, subscribe } = form;
  const [status, setStatus] = useState<DraftStatus>("empty");
  const storeRef = useRef<ReturnType<typeof createChecklistDraftStore> | null>(null);

  useEffect(() => {
    let active = true;
    const store = createChecklistDraftStore(slug, skillIds, () => window.localStorage, (next) => { if (active) setStatus(next); });
    storeRef.current = store;
    const restored = store.restore();
    reset(restored ?? checklistFormDefaults(skillIds.length, localToday()));
    // Subscribe only after recovery; initial defaults must never overwrite a saved draft.
    const unsubscribe = subscribe({ formState: { values: true }, callback: ({ values }) => store.save(values) });
    const onHidden = () => { if (document.visibilityState === "hidden") store.flush(); };
    window.addEventListener("pagehide", store.flush);
    document.addEventListener("visibilitychange", onHidden);
    return () => {
      active = false;
      unsubscribe();
      store.flush();
      window.removeEventListener("pagehide", store.flush);
      document.removeEventListener("visibilitychange", onHidden);
      storeRef.current = null;
    };
  }, [slug, skillIds, reset, subscribe]);

  return { status, clearDraft: () => storeRef.current?.clear() ?? false };
}
