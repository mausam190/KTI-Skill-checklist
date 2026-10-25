import { JSON_REQUEST_HEADERS } from "@/lib/request-security";
import type { ChecklistFormValues } from "./checklist-form";
import type { ChecklistSubmitter } from "./checklist-submission";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Reuse a request token after network failures or page reloads, without storing another copy of answers. */
export function createChecklistSubmitter(slug: string, skillIds: string[], honeypot: () => string): ChecklistSubmitter {
  let previous: { fingerprint: string; key: string } | undefined;
  const storageKey = `kti-health:submission-token:${slug}`;
  return async (values: ChecklistFormValues) => {
    const fingerprint = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify({ values, skillIds })))), (byte) => byte.toString(16).padStart(2, "0")).join("");
    if (!previous) {
      try {
        const stored = JSON.parse(localStorage.getItem(storageKey) || "null");
        if (stored && typeof stored.fingerprint === "string" && typeof stored.key === "string" && UUID.test(stored.key)) previous = stored;
      } catch { /* In-memory retries still work when storage is blocked. */ }
    }
    if (previous?.fingerprint !== fingerprint) previous = { fingerprint, key: crypto.randomUUID() };
    try { localStorage.setItem(storageKey, JSON.stringify(previous)); } catch { /* Storage is optional. */ }
    const response = await fetch("/api/submit", {
      method: "POST", headers: JSON_REQUEST_HEADERS,
      body: JSON.stringify({ checklistSlug: slug, skillIds, values, website: honeypot(), idempotencyKey: previous.key }),
    });
    const result = await response.json();
    if (response.ok && result.success === true && typeof result.referenceId === "string" && UUID.test(result.referenceId)) {
      // Keep the non-PII retry token until the next edit; it recovers a lost redirect/response.
      return { success: true, referenceId: result.referenceId };
    }
    return { success: false, message: typeof result.message === "string" ? result.message : "Submission failed. Your draft is kept. Please try again." };
  };
}
