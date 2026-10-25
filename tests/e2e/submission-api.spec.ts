test.use({ extraHTTPHeaders: { Origin: "http://127.0.0.1:3100", "X-KTI-Request": "same-origin" } });
import { expect, test } from "@playwright/test";
import { createHmac, randomUUID } from "node:crypto";
import { readFile, writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import checklist from "../../data/checklists/icu.json" with { type: "json" };
import { createChecklistDocument } from "../../lib/checklist-document";
import type { Checklist } from "../../lib/checklist-types";
import { pdfPageTexts } from "../pdf-helpers";

const directory = process.env.E2E_DATA_DIR!;
const skillIds = checklist.sections.flatMap((section) => section.skills.map((skill) => skill.id));
const values = {
  fullName: "Synthetic Applicant", email: "applicant@example.test", phone: "202-555-0123",
  licenseNumber: "", yearsExperience: "0", date: "2026-10-24", ssnLast4: "0012",
  certification: true, ratings: skillIds.map(() => "4"),
};
const payload = () => ({ checklistSlug: "icu", idempotencyKey: randomUUID(), website: "", skillIds, values });

function query(sql: string, ...parameters: string[]) {
  const database = new DatabaseSync(path.join(directory, "submissions.db"));
  database.exec("PRAGMA busy_timeout=5000");
  try { return database.prepare(sql).all(...parameters); } finally { database.close(); }
}

test("API stores a snapshot, sends the real PDF over SMTP, and deduplicates retries", async ({ request }) => {
  const input = payload();
  const response = await request.post("/api/submit", { data: input });
  expect(response.status()).toBe(201);
  expect(response.headers()["cache-control"]).toContain("no-store");
  const { referenceId, success } = await response.json();
  expect(success).toBe(true);
  const rows = query('SELECT * FROM "Submission" WHERE "referenceId" = ?', referenceId);
  expect(rows).toHaveLength(1);
  expect(rows[0].emailStatus).toBe("sent");
  expect(rows[0].emailAttempts).toBe(1);
  const snapshot = JSON.parse(rows[0].documentJson as string);
  expect(snapshot.applicant).toContainEqual({ label: "Last 4 SSN", value: "0012" });
  expect(snapshot.sections[0].skills[0].rating).toBe(4);
  const mail = await readFile(path.join(directory, `${referenceId}.eml`), "utf8");
  expect(mail).toContain("To: recruiting@example.test");
  expect(mail).toContain("Content-Type: application/pdf");
  const base64 = /Content-Type: application\/pdf[\s\S]*?\r\n\r\n([A-Za-z0-9+/=\r\n]+)/.exec(mail)?.[1];
  expect(base64).toBeTruthy();
  const pdf = Buffer.from(base64!, "base64");
  expect(pdf.subarray(0, 4).toString()).toBe("%PDF");
  const text = (await pdfPageTexts(pdf)).join(" ");
  expect(text).toContain("Synthetic Applicant");
  expect(text).toContain("0012");
  for (const section of checklist.sections) expect(text).toContain(section.title);
  const duplicate = await request.post("/api/submit", { data: input });
  expect(duplicate.status()).toBe(200);
  expect((await duplicate.json()).referenceId).toBe(referenceId);
  expect(query('SELECT "emailAttempts" FROM "Submission" WHERE "referenceId" = ?', referenceId)[0].emailAttempts).toBe(1);
  const conflict = await request.post("/api/submit", { data: { ...input, values: { ...values, fullName: "Different Applicant" } } });
  expect(conflict.status()).toBe(409);
  const confirmation = await request.get(`/thank-you/${referenceId}`);
  expect(confirmation.status()).toBe(200);
  expect(await confirmation.text()).not.toContain("applicant@example.test");
  const logs = await readFile(path.join(directory, "server.log"), "utf8");
  for (const value of [values.fullName, values.email, values.phone]) expect(logs.includes(value)).toBe(false);
});

test("invalid data, missing certification, stale skills, honeypots and malformed bodies never persist", async ({ request }) => {
  for (const change of [{ email: "invalid" }, { ssnLast4: "123456789" }, { certification: false }, { ratings: ["5"] }, { fullName: "x".repeat(201) }, { fullName: "<script>alert(1)</script>" }, { licenseNumber: "RN\r\nInjected: yes" }, { "private-sentinel@example.test": "unexpected field" }]) {
    const input = { ...payload(), values: { ...values, ...change } };
    const result = await request.post("/api/submit", { data: input });
    expect(result.status()).toBe(422);
    expect(await result.text()).not.toContain("private-sentinel@example.test");
    expect(query('SELECT "referenceId" FROM "Submission" WHERE "idempotencyKey" = ?', input.idempotencyKey)).toHaveLength(0);
  }
  const bot = { ...payload(), website: "https://spam.example" };
  expect((await request.post("/api/submit", { data: bot })).status()).toBe(400);
  expect(query('SELECT "referenceId" FROM "Submission" WHERE "idempotencyKey" = ?', bot.idempotencyKey)).toHaveLength(0);
  expect((await request.post("/api/submit", { data: { ...payload(), skillIds: [...skillIds].reverse() } })).status()).toBe(409);
  expect((await request.post("/api/submit", { data: { ...payload(), checklistSlug: "unknown" } })).status()).toBe(404);
  expect((await request.post("/api/submit", { data: "{", headers: { "Content-Type": "application/json" } })).status()).toBe(400);
  expect((await request.post("/api/submit", { data: "text" })).status()).toBe(415);
  expect((await request.post("/api/submit", { data: "x".repeat(65537), headers: { "Content-Type": "application/json" } })).status()).toBe(413);
  expect((await request.post("/api/submit", { data: payload(), headers: { Origin: "https://untrusted.example" } })).status()).toBe(403);
  expect((await request.get("/api/submit")).status()).toBe(405);
  expect((await request.get(`/thank-you/${randomUUID()}`)).status()).toBe(404);
});

test("database-backed rate limiting returns Retry-After and stores no raw IP", async ({ request }) => {
  for (let attempt = 0; attempt < 50; attempt++) {
    expect((await request.post("/api/submit", { data: {}, headers: { "x-test-client-ip": "192.0.2.44" } })).status()).toBe(400);
  }
  const limited = await request.post("/api/submit", { data: payload(), headers: { "x-test-client-ip": "192.0.2.44" } });
  expect(limited.status()).toBe(429);
  expect(Number(limited.headers()["retry-after"])).toBeGreaterThan(0);
  const keys = query('SELECT "key" FROM "RateLimitBucket"');
  expect(keys.every((row) => /^[0-9a-f]{64}$/.test(row.key as string))).toBe(true);
});

test("SMTP rejection keeps the saved record retryable and reuses its reference", async ({ request }) => {
  const input = payload();
  const referenceId = randomUUID();
  const document = createChecklistDocument(checklist as Checklist, values);
  const hash = createHmac("sha256", "synthetic-test-secret-with-at-least-32-characters").update(JSON.stringify({ slug: "icu", ids: skillIds, values })).digest("hex");
  const database = new DatabaseSync(path.join(directory, "submissions.db"));
  try {
    database.exec("PRAGMA busy_timeout=5000");
    database.prepare('INSERT INTO "Submission" ("referenceId", "idempotencyKey", "payloadHash", "checklistSlug", "documentJson") VALUES (?, ?, ?, ?, ?)')
      .run(referenceId, input.idempotencyKey, hash, "icu", JSON.stringify(document));
  } finally { database.close(); }
  await writeFile(path.join(directory, `${referenceId}.reject`), "reject synthetic mail");
  const rejected = await request.post("/api/submit", { data: input });
  expect(rejected.status()).toBe(503);
  expect((await rejected.json()).referenceId).toBe(referenceId);
  expect(query('SELECT "emailStatus" FROM "Submission" WHERE "referenceId" = ?', referenceId)[0].emailStatus).toBe("failed");
  expect((await request.get(`/thank-you/${referenceId}`)).status()).toBe(404);
  await unlink(path.join(directory, `${referenceId}.reject`));
  const retried = await request.post("/api/submit", { data: input });
  expect(retried.status()).toBe(201);
  expect((await retried.json()).referenceId).toBe(referenceId);
  expect(query('SELECT "emailStatus", "emailAttempts" FROM "Submission" WHERE "referenceId" = ?', referenceId)[0]).toEqual({ emailStatus: "sent", emailAttempts: 2 });
});

test("simultaneous retries produce one database record and one email attempt", async ({ request }) => {
  const input = payload();
  const responses = await Promise.all(Array.from({ length: 3 }, () => request.post("/api/submit", { data: input })));
  expect(responses.some((response) => response.status() === 201)).toBe(true);
  expect(responses.every((response) => [200, 201, 409].includes(response.status()))).toBe(true);
  const rows = query('SELECT "emailStatus", "emailAttempts" FROM "Submission" WHERE "idempotencyKey" = ?', input.idempotencyKey);
  expect(rows).toEqual([{ emailStatus: "sent", emailAttempts: 1 }]);
});
