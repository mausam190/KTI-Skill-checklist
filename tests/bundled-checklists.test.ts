import assert from "node:assert/strict";
import { test } from "node:test";
import { getAllChecklists as loadSource } from "../lib/build/checklists";
import { getAllChecklists, getChecklistBySlug } from "../lib/checklists";

test("the bundled catalog exactly matches validated source JSON and rejects unknown slugs", async () => {
  assert.deepEqual(await getAllChecklists(), await loadSource());
  for (const checklist of await getAllChecklists()) {
    assert.deepEqual(await getChecklistBySlug(checklist.slug), checklist);
  }
  assert.equal(await getChecklistBySlug("../../package.json"), undefined);
  assert.equal(await getChecklistBySlug("missing-domain"), undefined);
});
