test.use({ extraHTTPHeaders: { Origin: "http://127.0.0.1:3100", "X-KTI-Request": "same-origin" } });
import { JSON_REQUEST_HEADERS } from "../../lib/request-security";
import { test, expect, type APIRequestContext } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { createHash, createHmac, randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import { readFile } from "node:fs/promises";
import checklist from "../../data/checklists/icu.json" with { type: "json" };

test.describe.configure({ mode: "serial" });
const origin = "http://127.0.0.1:3100";
const headers = { Origin: origin, ...JSON_REQUEST_HEADERS };
const credentials = { username: "test-admin", password: "synthetic-admin-password-only" };
const ratingPattern = ["1", "4", "2", "2", "3", "4", "1", "2"];
const ratings = checklist.sections.flatMap(section => section.skills).map((_, index) => ratingPattern[index % ratingPattern.length]);
const firstSectionAverage = (ratings.slice(0, checklist.sections[0].skills.length).reduce((sum, rating) => sum + Number(rating), 0) / checklist.sections[0].skills.length).toFixed(2);
let referenceId: string;

function database() {
  const db = new DatabaseSync(path.join(process.env.E2E_DATA_DIR!, "submissions.db"));
  db.exec("PRAGMA busy_timeout=5000");
  return db;
}
function clearLoginBudget() {
  const key = createHmac("sha256", "synthetic-admin-secret-with-at-least-32-characters").update(`admin-login:${Math.floor(Date.now() / (15 * 60_000))}`).digest("hex");
  const db = database();
  try { db.prepare('DELETE FROM "RateLimitBucket" WHERE "key" = ?').run(key); } finally { db.close(); }
}
async function login(request: APIRequestContext) { expect((await request.post("/api/admin/login", { headers, data: credentials })).status()).toBe(200); }

test.beforeAll(async ({ request }) => {
  const result = await request.post("/api/submit", { data: {
    checklistSlug: "icu", idempotencyKey: randomUUID(), website: "",
    skillIds: checklist.sections.flatMap((section) => section.skills.map((skill) => skill.id)),
    values: { fullName: "Admin Review Example", email: "review@example.test", phone: "202-555-0123", licenseNumber: "TEST-LICENSE", yearsExperience: "4", date: "2026-10-24", ssnLast4: "0097", certification: true, ratings },
  } });
  expect(result.status()).toBe(201);
  referenceId = (await result.json()).referenceId;
  const db = database();
  try { db.prepare('UPDATE "Submission" SET "createdAt" = ? WHERE "referenceId" = ?').run("2026-10-23T23:59:59.000+00:00", referenceId); } finally { db.close(); }
});
test.beforeEach(clearLoginBudget);

test("all admin data routes reject missing or forged sessions, and login rejects cross-origin requests", async ({ page, request }) => {
  await page.goto(`/admin/submissions/${referenceId}`);
  await expect(page).toHaveURL(/\/admin\/login$/);
  expect(await page.content()).not.toContain("review@example.test");
  for (const route of ["submissions", "export", "logout"]) {
    const response = await request.post(`/api/admin/${route}`, { data: {}, headers });
    expect(response.status()).toBe(401);
    expect(response.headers()["cache-control"]).toContain("no-store");
  }
  await page.context().addCookies([{ name: "kti-admin-local", value: "a".repeat(64), domain: "127.0.0.1", path: "/" }]);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login$/);
  expect((await request.post("/api/admin/login", { data: credentials, headers: { Origin: "https://evil.example" } })).status()).toBe(403);
  expect((await request.post("/api/admin/login", { data: credentials, headers: { Origin: "" } })).status()).toBe(403);
  expect((await request.post("/api/admin/login", { data: { ...credentials, password: "wrong" }, headers })).status()).toBe(401);
});

test("login, combined filters, printable detail averages, CSV download and logout work", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("/admin");
  await page.getByLabel("Username", { exact: true }).fill(credentials.username);
  await page.getByLabel("Password", { exact: true }).fill(credentials.password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/admin$/);
  const cookie = (await page.context().cookies()).find((cookie) => cookie.name === "kti-admin-local")!;
  expect(cookie.httpOnly).toBe(true); expect(cookie.sameSite).toBe("Strict"); expect(cookie.path).toBe("/");
  const db = database();
  try { expect(db.prepare('SELECT "tokenHash" FROM "AdminSession" WHERE "tokenHash" = ?').get(createHash("sha256").update(cookie.value).digest("hex"))).toBeTruthy(); } finally { db.close(); }
  await page.getByLabel("Applicant name", { exact: true }).fill("admin review");
  await page.getByLabel("Checklist type", { exact: true }).selectOption("icu");
  await page.getByLabel("Submitted from (UTC)").fill("2026-10-23");
  await page.getByLabel("Submitted through (UTC)").fill("2026-10-23");
  await page.getByRole("button", { name: "Apply filters" }).click();
  await expect(page.getByRole("status")).toHaveText("1 submissions found");
  expect(page.url()).not.toContain("review");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze()).violations).toEqual([]);
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export filtered CSV" }).click();
  const file = await download;
  const csv = await readFile((await file.path())!, "utf8");
  expect(csv).toContain('"Admin Review Example"'); expect(csv).toContain(`"${firstSectionAverage}"`);
  expect(csv).not.toContain("0097"); expect(csv).not.toContain("TEST-LICENSE");
  await page.getByRole("link", { name: "View Admin Review Example's checklist" }).click();
  await expect(page.getByRole("heading", { name: "ICU Skills Checklist" })).toBeVisible();
  await expect(page.getByText(`${firstSectionAverage} / 4`, { exact: false }).first()).toBeVisible();
  await expect(page.getByRole("cell", { name: "0097", exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze()).violations).toEqual([]);
  await page.emulateMedia({ media: "print" });
  await expect(page.getByRole("article", { name: "Printable checklist" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Sign out" })).toBeHidden();
  await page.emulateMedia({ media: "screen" });
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/admin\/login$/);
  await page.context().addCookies([cookie]);
  expect((await page.request.post("/api/admin/export", { headers, data: {} })).status()).toBe(401);
});

test("sessions expire, exports use the applied filter, and invalid ranges fail clearly", async ({ request }) => {
  await login(request);
  const namesDatabase = database();
  try {
    namesDatabase.prepare('UPDATE "Submission" SET "applicantName" = ? WHERE "referenceId" = ?').run("Literal %_ Name", referenceId);
    const literal = await request.post("/api/admin/submissions", { headers, data: { name: "%_" } });
    expect((await literal.json()).items.map((item: { referenceId: string }) => item.referenceId)).toEqual([referenceId]);
  } finally {
    namesDatabase.prepare('UPDATE "Submission" SET "applicantName" = ? WHERE "referenceId" = ?').run("Admin Review Example", referenceId);
    namesDatabase.close();
  }
  const filtered = await request.post("/api/admin/submissions", { headers, data: { name: "Admin Review", from: "2026-10-24" } });
  expect((await filtered.json()).total).toBe(0);
  expect((await request.post("/api/admin/submissions", { headers, data: { from: "2026-10-24", to: "2026-10-23" } })).status()).toBe(400);
  expect((await request.post("/api/admin/export", { data: {}, headers: { Origin: "https://evil.example" } })).status()).toBe(403);
  const noMatch = await request.post("/api/admin/export", { headers, data: { name: "No such synthetic applicant" } });
  expect(noMatch.status()).toBe(200); expect(await noMatch.text()).not.toContain("review@example.test");
  const cookie = (await request.storageState()).cookies.find((cookie) => cookie.name === "kti-admin-local")!;
  const db = database();
  try { db.prepare('UPDATE "AdminSession" SET "expiresAt" = ? WHERE "tokenHash" = ?').run(new Date(Date.now() - 1000).toISOString(), createHash("sha256").update(cookie.value).digest("hex")); } finally { db.close(); }
  expect((await request.post("/api/admin/submissions", { headers, data: {} })).status()).toBe(401);
});

test("login guesses are throttled with Retry-After", async ({ request }) => {
  for (let attempt = 0; attempt < 10; attempt++) expect((await request.post("/api/admin/login", { headers, data: { username: "unknown", password: "wrong" } })).status()).toBe(401);
  const limited = await request.post("/api/admin/login", { headers, data: credentials });
  expect(limited.status()).toBe(429); expect(Number(limited.headers()["retry-after"])).toBeGreaterThan(0);
});
