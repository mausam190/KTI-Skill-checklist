import assert from "node:assert/strict";
import { test } from "node:test";
import { checklistFormDefaults } from "../lib/checklist-form";
import { checklistDraftKey, createChecklistDraftStore, type DraftStatus } from "../lib/checklist-drafts";
import { submitChecklistWithDraftCleanup } from "../lib/checklist-submission";

function memoryStorage() {
  const entries = new Map<string, string>();
  return { entries, getItem: (key: string) => entries.get(key) ?? null, setItem: (key: string, value: string) => { entries.set(key, value); }, removeItem: (key: string) => { entries.delete(key); } };
}

test("drafts preserve incomplete fields and match ratings by ID after skills are reordered or added", () => {
  const storage = memoryStorage();
  const store = createChecklistDraftStore("icu", ["first", "second"], () => storage, () => {});
  const values = { ...checklistFormDefaults(2, "2026-10-24"), email: "unfinished@", ssnLast4: "00", ratings: ["2", "4"] };
  store.save(values);
  values.ratings[0] = "1";
  store.flush();
  const restored = createChecklistDraftStore("icu", ["second", "added", "first"], () => storage, () => {}).restore();
  assert.equal(restored?.email, "unfinished@");
  assert.equal(restored?.ssnLast4, "00");
  assert.equal(restored?.date, "2026-10-24");
  assert.deepEqual(restored?.ratings, ["4", "", "2"]);
});

test("clear cancels pending writes and only removes the current checklist", () => {
  const storage = memoryStorage();
  storage.setItem(checklistDraftKey("other"), "keep");
  const store = createChecklistDraftStore("icu", ["first"], () => storage, () => {});
  store.save(checklistFormDefaults(1));
  assert.equal(store.clear(), true);
  store.flush();
  assert.equal(storage.getItem(checklistDraftKey("icu")), null);
  assert.equal(storage.getItem(checklistDraftKey("other")), "keep");
});

test("removed skill IDs cannot restore ratings or inflate progress after a content replacement", () => {
  const storage = memoryStorage();
  const oldStore = createChecklistDraftStore("icu", ["removed", "kept", "also-removed"], () => storage, () => {});
  oldStore.save({ ...checklistFormDefaults(3, "2026-10-25"), fullName: "Draft Applicant", ratings: ["4", "2", "3"] });
  oldStore.flush();
  const current = createChecklistDraftStore("icu", ["new", "kept"], () => storage, () => {});
  const restored = current.restore();
  assert.ok(restored);
  assert.equal(restored.fullName, "Draft Applicant");
  assert.deepEqual(restored.ratings, ["", "2"]);
  assert.equal(restored.ratings.filter(rating => /^[1-4]$/.test(rating)).length, 1);
  current.save(restored);
  current.flush();
  const saved = JSON.parse(storage.getItem(checklistDraftKey("icu"))!);
  assert.deepEqual(Object.keys(saved.values.ratings), ["new", "kept"]);
  const fullyReplaced = createChecklistDraftStore("icu", ["replacement"], () => storage, () => {}).restore();
  assert.deepEqual(fullyReplaced?.ratings, [""]);
});

test("corrupt or mismatched drafts and blocked storage fail gracefully", () => {
  const storage = memoryStorage();
  let status: DraftStatus = "empty";
  const store = createChecklistDraftStore("icu", [], () => storage, (next) => { status = next; });
  storage.setItem(checklistDraftKey("icu"), "{");
  assert.equal(store.restore(), undefined);
  assert.equal(status, "invalid");
  store.save(checklistFormDefaults(0));
  store.flush();
  const data = JSON.parse(storage.getItem(checklistDraftKey("icu"))!);
  storage.setItem(checklistDraftKey("icu"), JSON.stringify({ ...data, slug: "other" }));
  assert.equal(store.restore(), undefined);
  assert.equal(status, "invalid");
  const blocked = createChecklistDraftStore("icu", [], () => { throw new Error("Storage disabled"); }, (next) => { status = next; });
  assert.equal(blocked.restore(), undefined);
  blocked.save(checklistFormDefaults(0));
  blocked.flush();
  assert.equal(status, "unavailable");
  assert.equal(blocked.clear(), false);
});

test("only confirmed successful delivery clears drafts, including queued autosaves", async () => {
  const storage = memoryStorage();
  const store = createChecklistDraftStore("icu", ["first"], () => storage, () => {});
  const values = checklistFormDefaults(1);
  store.save(values);
  store.flush();
  await submitChecklistWithDraftCleanup(values, async () => ({ success: false, message: "Rejected" }), store.clear);
  assert.notEqual(storage.getItem(checklistDraftKey("icu")), null);
  await assert.rejects(() => submitChecklistWithDraftCleanup(values, async () => { throw new Error("Offline"); }, store.clear));
  assert.notEqual(storage.getItem(checklistDraftKey("icu")), null);
  store.save({ ...values, fullName: "Latest draft" });
  const result = await submitChecklistWithDraftCleanup(values, async () => ({ success: true }), store.clear);
  store.flush();
  assert.deepEqual(result, { success: true, draftCleared: true });
  assert.equal(storage.getItem(checklistDraftKey("icu")), null);
});
