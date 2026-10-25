import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readdirSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { JSON_REQUEST_HEADERS } from "../../lib/request-security";

const origin = "http://127.0.0.1:3100";
const domains = readdirSync("data/checklists").filter(name => name.endsWith(".json")).map(name => name.slice(0, -5));
for (const route of ["/", "/privacy", "/admin/login", "/checklists/does-not-exist", ...domains.map(slug => `/checklists/${slug}`)]) {
  test(`WCAG 2.1 AA automated audit and 320px reflow: ${route}`, async ({ page }, testInfo) => {
    // Reference checklists can contain more than 400 rows; axe must inspect
    // all of them, including the accessible print document, on shared workers.
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(route);
    const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    await testInfo.attach("axe-results", { body: JSON.stringify(result), contentType: "application/json" });
    expect(result.violations).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("main")).toBeFocused();
  });
}

test("invalid form, expanded text spacing, and forced colors retain accessible controls", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/checklists/icu");
  await page.addStyleTag({ content: "* { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important; } p { margin-bottom: 2em !important; }" });
  await page.getByRole("button", { name: "Submit", exact: true }).click();
  await expect(page.getByLabel("Full name", { exact: true })).toBeFocused();
  expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze()).violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
  const row = page.locator(".skill-row").first();
  await row.focus();
  await page.keyboard.press("4");
  await expect(row.getByRole("radio").last()).toBeChecked();
  await expect(row).toBeFocused();
});

test("static CSP hashes block injected scripts and private pages retain fresh nonces", async ({ page, request }) => {
  // Insert an attacker-controlled parser script into HTML. DevTools evaluate()
  // runs with browser automation privileges and is not an HTML injection test.
  await page.route("**/checklists/icu", async route => {
    const response = await route.fetch();
    const html = await response.text();
    await route.fulfill({ response, body: html.replace("</body>", "<script>document.documentElement.dataset.injected = 'yes'</script></body>") });
  });
  const first = await page.goto("/checklists/icu");
  const headers = first!.headers();
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["referrer-policy"]).toBe("no-referrer");
  expect(headers["strict-transport-security"]).toContain("max-age=31536000");
  expect(headers["permissions-policy"]).toContain("camera=()");
  const csp = headers["content-security-policy"];
  expect(csp).toContain("'sha256-");
  expect(csp).not.toContain("'nonce-");
  expect(csp.split(";").find(directive => directive.trim().startsWith("script-src "))).not.toContain("'unsafe-inline'");
  expect(csp).not.toContain("'unsafe-eval'");
  const second = await request.get("/checklists/icu");
  expect(second.headers()["content-security-policy"]).toEqual(csp);
  const login = await request.get("/admin/login");
  const secondLogin = await request.get("/admin/login");
  expect(login.headers()["content-security-policy"]).toContain("'strict-dynamic'");
  expect(login.headers()["content-security-policy"]).toContain("'nonce-");
  expect(secondLogin.headers()["content-security-policy"]).not.toEqual(login.headers()["content-security-policy"]);
  expect(login.headers()["cache-control"]).toContain("no-store");
  expect(await page.locator("html").getAttribute("data-injected")).toBeNull();
  await page.getByRole("button", { name: "Submit", exact: true }).click();
  await expect(page.getByLabel("Full name", { exact: true })).toBeFocused();
  for (const route of ["/", "/privacy", "/api/submit", "/admin/login", "/checklists/missing"]) {
    const response = await request.get(route);
    expect(response.headers()["x-content-type-options"]).toBe("nosniff");
    expect(response.headers()["referrer-policy"]).toBe("no-referrer");
  }
});

test("POST endpoints reject missing origins, forged origins, simple forms and missing CSRF headers", async ({ request }) => {
  for (const route of ["/api/submit", "/api/admin/login"]) {
    const attempts: Record<string, string>[] = [
      JSON_REQUEST_HEADERS, { ...JSON_REQUEST_HEADERS, Origin: "null" },
      { ...JSON_REQUEST_HEADERS, Origin: "https://evil.example.test" },
      { Origin: origin, "Content-Type": "application/json" },
      { ...JSON_REQUEST_HEADERS, Origin: origin, "Sec-Fetch-Site": "same-site" },
      { Origin: origin, "Content-Type": "application/x-www-form-urlencoded" },
    ];
    for (const headers of attempts) expect((await request.post(route, { headers, data: "{}" })).status()).toBe(403);
    const preflight = await request.fetch(route, { method: "OPTIONS", headers: { Origin: "https://evil.example.test", "Access-Control-Request-Headers": "x-kti-request" } });
    expect(preflight.headers()["access-control-allow-origin"]).toBeUndefined();
  }
});

test("JavaScript-disabled forms never put applicant details or passwords in URLs or server logs", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  const sentinel = "Synthetic-Privacy-Sentinel-4589";
  const urls: string[] = [];
  page.on("request", request => urls.push(request.url()));
  try {
    await page.goto(`${origin}/checklists/icu`);
    await page.getByLabel("Full name", { exact: true }).fill(sentinel);
    await page.getByLabel("Email", { exact: true }).fill("sentinel-4589@example.test");
    const submission = page.waitForRequest(request => request.url().endsWith("/api/submit"));
    await page.getByRole("button", { name: "Submit", exact: true }).click();
    expect((await submission).method()).toBe("POST");
    await page.goto(`${origin}/admin/login`);
    await page.getByLabel("Username", { exact: true }).fill(sentinel);
    await page.getByLabel("Password", { exact: true }).fill(sentinel);
    const login = page.waitForRequest(request => request.url().endsWith("/api/admin/login"));
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    expect((await login).method()).toBe("POST");
    expect(urls.join(" ")).not.toContain(sentinel);
    expect(urls.join(" ")).not.toContain("sentinel-4589");
    const logs = await readFile(path.join(process.env.E2E_DATA_DIR!, "server.log"), "utf8");
    expect(logs.includes(sentinel) || logs.includes("sentinel-4589")).toBe(false);
  } finally { await context.close(); }
});
