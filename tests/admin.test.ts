import assert from "node:assert/strict";
import { test } from "node:test";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { adminFiltersSchema, csvCell, sectionAverages } from "../lib/admin-submissions";
import { adminConfig, credentialsMatch } from "../lib/server/admin-auth";
import { createChecklistDocument } from "../lib/checklist-document";
import { checklistFormDefaults } from "../lib/checklist-form";

test("admin migrations preserve and backfill older submission snapshots", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(readFileSync("prisma/migrations/20261024033449_initial_submissions/migration.sql", "utf8"));
    db.prepare('INSERT INTO "Submission" ("referenceId", "idempotencyKey", "payloadHash", "checklistSlug", "documentJson") VALUES (?, ?, ?, ?, ?)')
      .run("old-reference", "old-key", "hash", "retired-domain", JSON.stringify({ applicant: [{ label: "Full name", value: "Legacy Applicant" }] }));
    db.exec(readFileSync("prisma/migrations/20261024034907_admin_sessions/migration.sql", "utf8"));
    db.exec(readFileSync("prisma/migrations/20261024035000_backfill_applicant_names/migration.sql", "utf8"));
    assert.equal(db.prepare('SELECT "applicantName" FROM "Submission" WHERE "referenceId" = ?').get("old-reference")?.applicantName, "Legacy Applicant");
  } finally { db.close(); }
});

test("section averages exclude missing ratings and represent empty sections without division by zero", () => {
  const document = createChecklistDocument({ id: "example", slug: "example", title: "Example", category: "Nurse", description: "", sections: [
    { title: "Mixed", skills: [{ id: "a", label: "A" }, { id: "b", label: "B" }, { id: "c", label: "C" }] }, { title: "Empty", skills: [] },
  ] }, { ...checklistFormDefaults(3), ratings: ["1", "4", ""] });
  assert.deepEqual(sectionAverages(document), [{ title: "Mixed", count: 2, total: 3, average: 2.5 }, { title: "Empty", count: 0, total: 0, average: null }]);
});

test("CSV escapes separators, quotes, newlines, and spreadsheet formula prefixes", () => {
  assert.equal(csvCell('Name, "Example"'), '"Name, ""Example"""');
  for (const value of ["=1+2", "+1", "-1", "@SUM(A1)", " \t=1", "＝1", "\tvalue", "\rvalue", "\nvalue"]) assert.ok(csvCell(value).startsWith('"\''));
  assert.equal(csvCell("Ordinary name"), '"Ordinary name"');
  assert.equal(csvCell(2.5), '"2.5"');
});

test("filters reject impossible or reversed dates and invalid pagination", () => {
  assert.equal(adminFiltersSchema.safeParse({ from: "2026-02-30" }).success, false);
  assert.equal(adminFiltersSchema.safeParse({ from: "2026-10-24", to: "2026-10-23" }).success, false);
  assert.equal(adminFiltersSchema.safeParse({ page: 0 }).success, false);
  assert.equal(adminFiltersSchema.safeParse({ name: " Example " }).data?.name, "Example");
});

test("admin fails closed without credentials, requires HTTPS, and permits only explicit loopback HTTP", () => {
  const original = { ...process.env };
  try {
    Object.assign(process.env, { ADMIN_USERNAME: "admin", ADMIN_PASSWORD: "synthetic-password-for-testing", ADMIN_SESSION_SECRET: "a".repeat(32), APP_ORIGIN: "https://example.test", ADMIN_ALLOW_LOCAL_HTTP: "false" });
    assert.equal(adminConfig().secure, true);
    assert.equal(adminConfig().cookieName, "__Host-kti-admin");
    assert.equal(credentialsMatch("admin", "synthetic-password-for-testing"), true);
    assert.equal(credentialsMatch("Admin", "synthetic-password-for-testing"), false);
    assert.equal(credentialsMatch("admin", "wrong"), false);
    process.env.APP_ORIGIN = "http://example.test";
    assert.throws(adminConfig);
    process.env.ADMIN_ALLOW_LOCAL_HTTP = "true";
    assert.throws(adminConfig);
    process.env.APP_ORIGIN = "http://localhost:3000";
    assert.equal(adminConfig().secure, false);
    process.env.ADMIN_PASSWORD = "";
    assert.throws(adminConfig);
  } finally {
    for (const key of Object.keys(process.env)) if (!(key in original)) delete process.env[key];
    Object.assign(process.env, original);
  }
});
