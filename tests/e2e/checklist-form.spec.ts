import ma from "../../data/checklists/medical-assistant.json" with { type: "json" };
import icu from "../../data/checklists/icu.json" with { type: "json" };
import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.use({ timezoneId: "Asia/Kathmandu" });
// Filling the expanded source checklist and auditing both valid/invalid states
// takes longer than the former 40-skill placeholder. Keep every assertion.
test.describe.configure({ timeout: 180_000 });

async function fillApplicant(page: Page) {
  await page.getByRole("textbox", { name: "Full name", exact: true }).fill("Example Applicant");
  await page.getByRole("textbox", { name: "Email", exact: true }).fill("applicant@example.com");
  await page.getByRole("textbox", { name: "Phone", exact: true }).fill("202-555-0123");
  await page.getByRole("spinbutton", { name: "Years of experience" }).fill("0");
  await page.getByRole("textbox", { name: "Last 4 SSN", exact: true }).fill("0012");
}

test("failed delivery retains the draft and reuses the submission token after reload", async ({ page }) => {
  await page.goto("/checklists/icu");
  await fillApplicant(page);
  await page.getByRole("checkbox").check();
  for (const skill of await page.locator(".skill-row").all()) await skill.getByRole("radio").last().check();
  let firstToken = "";
  await page.route("**/api/submit", async (route) => {
    firstToken = route.request().postDataJSON().idempotencyKey;
    await route.fulfill({ status: 503, json: { success: false, message: "Email delivery failed. Your draft is kept. Please retry." } });
  }, { times: 1 });
  await page.getByRole("button", { name: "Submit", exact: true }).click();
  await expect(page.getByText("Email delivery failed. Your draft is kept. Please retry.", { exact: true })).toBeVisible();
  await expect.poll(() => page.evaluate(() => localStorage.getItem("kti-health:checklist-draft:icu"))).not.toBeNull();
  await page.reload();
  await expect(page.getByRole("textbox", { name: "Full name", exact: true })).toHaveValue("Example Applicant");
  const sent = page.waitForRequest((request) => request.url().endsWith("/api/submit") && request.method() === "POST");
  await page.getByRole("button", { name: "Submit", exact: true }).click();
  expect((await sent).postDataJSON().idempotencyKey).toBe(firstToken);
  await expect(page).toHaveURL(/\/thank-you\/[0-9a-f-]{36}$/, { timeout: 30_000 });
  await expect.poll(() => page.evaluate(() => localStorage.getItem("kti-health:checklist-draft:icu"))).toBeNull();
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(results.violations).toEqual([]);
});

test("validation follows reading order, reveals hidden skills, and confirms real submission", async ({ page }) => {
  const pageErrors: string[] = [];
  const writes: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("request", (request) => { if (request.method() === "POST") writes.push(request.url()); });
  await page.clock.setFixedTime(new Date("2026-10-23T23:30:00Z"));
  await page.goto("/checklists/icu");
  await expect(page.getByLabel("Date", { exact: true })).toHaveValue("2026-10-24");
  await page.getByRole("button", { name: "Submit", exact: true }).click();
  await expect(page.getByRole("textbox", { name: "Full name", exact: true })).toBeFocused();
  await expect(page.getByText("Enter your full name.", { exact: true })).toBeVisible();
  await expect(page.locator("form").getByRole("alert")).toContainText("Please correct");
  await fillApplicant(page);
  await page.getByRole("button", { name: "Submit", exact: true }).click();
  await expect(page.getByRole("checkbox")).toBeFocused();
  await page.getByRole("checkbox").check();
  const toggle = page.locator(".section-header").first().getByRole("button");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await page.getByRole("button", { name: "Submit", exact: true }).click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  const firstSkill = page.getByRole("group", { name: icu.sections[0].skills[0].label, exact: true });
  await expect(firstSkill.getByRole("radio", { name: "1 — No Experience", exact: true })).toBeFocused();
  await expect(firstSkill).toHaveAttribute("aria-invalid", "true");
  await page.keyboard.press("ArrowRight");
  await expect(firstSkill.getByRole("radio", { name: "2 — Need Training", exact: true })).toBeChecked();
  await expect(page.getByRole("progressbar", { name: "Skills rated" })).toHaveAttribute("value", "1");
  for (const skill of await page.locator(".skill-row").all()) {
    await skill.getByRole("radio", { name: "4 — Able to perform independently", exact: true }).check();
  }
  await expect(page.getByText(`${icu.sections.flatMap(section => section.skills).length} of ${icu.sections.flatMap(section => section.skills).length} skills rated`, { exact: true })).toBeVisible();
  await expect(page.locator(".section-header").first().getByRole("button")).toContainText(`${icu.sections[0].skills.length} of ${icu.sections[0].skills.length} rated`);
  await page.getByRole("button", { name: "Submit", exact: true }).click();
  await expect(page).toHaveURL(/\/thank-you\/[0-9a-f-]{36}$/, { timeout: 30_000 });
  await expect(page.getByRole("heading", { name: "Thank you for submitting your checklist" })).toBeVisible();
  expect(writes).toHaveLength(1);
  expect(pageErrors).toEqual([]);
  await expect.poll(() => page.evaluate(() => localStorage.getItem("kti-health:checklist-draft:icu"))).toBeNull();
  expect(await page.evaluate(() => sessionStorage.length)).toBe(0);
});

test("reset supports cancellation and clears entries, errors, ratings, and collapsed state", async ({ page }) => {
  await page.goto("/checklists/medical-assistant");
  await fillApplicant(page);
  await page.getByRole("checkbox").check();
  await page.getByRole("group", { name: ma.sections[0].skills[0].label, exact: true }).getByRole("radio", { name: "3 — Able to perform with supervision", exact: true }).check();
  await page.locator(".section-header").first().getByRole("button").click();
  page.once("dialog", (dialog) => dialog.dismiss());
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(page.getByRole("textbox", { name: "Full name", exact: true })).toHaveValue("Example Applicant");
  await expect(page.getByRole("progressbar")).toHaveAttribute("value", "1");
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(page.getByRole("textbox", { name: "Full name", exact: true })).toHaveValue("");
  await expect(page.getByRole("textbox", { name: "Full name", exact: true })).toBeFocused();
  await expect(page.getByRole("checkbox")).not.toBeChecked();
  await expect(page.locator('input[type="radio"]:checked')).toHaveCount(0);
  await expect(page.getByRole("progressbar")).toHaveAttribute("value", "0");
  await expect(page.locator(".section-header").first().getByRole("button")).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("form").getByRole("alert")).toHaveCount(0);
  await expect(page.getByLabel("Date", { exact: true })).not.toHaveValue("");
});

test("print invokes browser printing and includes collapsed sections and selected ratings", async ({ page }, testInfo) => {
  await page.goto("/checklists/icu");
  await page.evaluate(() => { window.print = () => { document.body.dataset.printInvoked = "true"; }; });
  await fillApplicant(page);
  const skill = page.getByRole("group", { name: icu.sections[0].skills[0].label, exact: true });
  await skill.getByRole("radio", { name: "4 — Able to perform independently", exact: true }).check();
  await page.locator(".section-header").first().getByRole("button").click();
  await expect(skill).toBeHidden();
  await page.getByRole("button", { name: "Print", exact: true }).click();
  await expect(page.locator("body")).toHaveAttribute("data-print-invoked", "true");
  await page.emulateMedia({ media: "print" });
  const printDocument = page.getByRole("article", { name: "Printable checklist" });
  await expect(printDocument).toBeVisible();
  const printedRow = printDocument.getByRole("row", { name: icu.sections[0].skills[0].label });
  await expect(printedRow).toBeVisible();
  await expect(printedRow.getByRole("cell", { name: "Rating 4 selected" })).toHaveText("4");
  await expect(page.getByRole("button", { name: "Submit", exact: true })).toBeHidden();
  await expect(page.getByRole("progressbar")).toBeHidden();
  await expect(printDocument.getByRole("img", { name: "KTI Health" })).toBeVisible();
  for (const header of await printDocument.locator("thead").all()) await expect(header).toHaveCSS("display", "table-header-group");
  await page.pdf({ path: testInfo.outputPath("checklist-print.pdf"), printBackground: true });
  await page.emulateMedia({ media: "screen" });
  await expect(skill).toBeHidden();
});

for (const width of [320, 768, 1440]) {
  test(`form touch targets, sticky headers, and accessibility at ${width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/checklists/icu");
    await expect(page.getByRole("textbox", { name: "Full name", exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    const skill = page.getByRole("group", { name: icu.sections[0].skills[0].label, exact: true });
    await skill.getByRole("radio", { name: "4 — Able to perform independently", exact: true }).check();
    const target = await skill.locator("label").first().boundingBox();
    expect(target?.width).toBeGreaterThanOrEqual(44);
    expect(target?.height).toBeGreaterThanOrEqual(44);
    await expect(page.locator(".section-header").first()).toHaveCSS("position", "sticky");
    let results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    expect(results.violations).toEqual([]);
    await page.screenshot({ path: testInfo.outputPath(`form-${width}.png`), fullPage: true });
    await page.getByRole("button", { name: "Submit", exact: true }).click();
    await expect(page.getByRole("textbox", { name: "Full name", exact: true })).toBeFocused();
    results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    expect(results.violations).toEqual([]);
  });
}
