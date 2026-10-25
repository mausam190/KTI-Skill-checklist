import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readdirSync, readFileSync } from "node:fs";

const catalog = readdirSync("data/checklists").filter(name => name.endsWith(".json")).map(name => JSON.parse(readFileSync(`data/checklists/${name}`, "utf8")) as { title: string });

test("groups JSON checklists and filters names as the user types", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page).toHaveTitle("Skills Checklists | KTI Health");
  await expect(page.getByRole("heading", { level: 1, name: "Skills Checklists", exact: true })).toBeVisible();
  for (const name of ["Nurse Skills Checklists", "Therapist Skills Checklists", "Other Skills Checklists"]) {
    await expect(page.getByRole("heading", { level: 2, name, exact: true })).toBeVisible();
  }
  await expect(page.getByText("Fill out and submit your skills checklist", { exact: true })).toHaveCount(3);
  const input = page.getByRole("searchbox", { name: "Search checklists by name" });
  await input.fill("  iCu  ");
  await expect(page.getByRole("link", { name: /^ICU / })).toBeVisible();
  await expect(page.getByRole("link", { name: /^Medical Assistant / })).toHaveCount(0);
  const matches = catalog.filter(checklist => checklist.title.toLowerCase().includes("icu")).length;
  await expect(page.getByRole("status")).toContainText(`${matches} ${matches === 1 ? "checklist" : "checklists"} found.`);
  await input.fill("no such checklist");
  await expect(page.getByRole("status")).toContainText("No checklists found.");
  await page.getByRole("button", { name: "Clear search" }).click();
  await expect(input).toBeFocused();
  await expect(input).toHaveValue("");
  await expect(page.getByRole("link", { name: /^Medical Assistant / })).toBeVisible();
  expect(errors).toEqual([]);
});

test("keyboard access and linked destinations work", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("searchbox")).toBeFocused();
  await page.getByRole("searchbox").fill("ICU");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Clear search" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: /^ICU / })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/checklists\/icu$/);
  await expect(page.getByRole("heading", { level: 1, name: "ICU Skills Checklist" })).toBeVisible();
  await page.getByRole("link", { name: "All checklists" }).click();
  await page.getByRole("link", { name: /^Medical Assistant / }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Medical Assistant Skills Checklist" })).toBeVisible();
  await page.getByRole("link", { name: "Privacy notice", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Privacy notice" })).toBeVisible();
  await page.getByRole("link", { name: "KTI Health home" }).click();
  await expect(page).toHaveURL("/");
  const response = await page.goto("/checklists/nonexistent-domain");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
});

for (const width of [320, 768, 1440]) {
  test(`responsive layout and accessibility at ${width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/");
    await expect(page.getByRole("searchbox")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    expect(results.violations).toEqual([]);
    await page.getByRole("searchbox").fill("medical");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await expect(page.getByRole("link", { name: /^Medical Assistant / })).toBeVisible();
    await page.getByRole("button", { name: "Clear search" }).click();
    await page.screenshot({ path: testInfo.outputPath(`directory-${width}.png`), fullPage: true });
  });
}
