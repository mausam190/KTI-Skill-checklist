import { test, expect } from "@playwright/test";
import { readdirSync, readFileSync } from "node:fs";
import type { Checklist } from "../../lib/checklist-types";

const catalog: Checklist[] = readdirSync("data/checklists").filter(name => name.endsWith(".json")).map(name => JSON.parse(readFileSync(`data/checklists/${name}`, "utf8")));
const groups = { Nurse: "Nurse Skills Checklists", Therapist: "Therapist Skills Checklists", "Allied/Other": "Other Skills Checklists" };

for (const width of [320, 768, 1440]) {
  test(`catalog grouping and live search at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.locator('#checklist-results a[href^="/checklists/"]')).toHaveCount(catalog.length);
    for (const [category, title] of Object.entries(groups)) {
      const group = page.getByRole("region", { name: title, exact: true });
      const expected = catalog.filter(checklist => checklist.category === category);
      await expect(group.getByRole("link")).toHaveCount(expected.length);
      for (const checklist of expected) await expect(group.locator(`a[href="/checklists/${checklist.slug}"]`)).toContainText(checklist.title);
    }
    await page.getByRole("searchbox").fill("  LABOR  ");
    await expect(page.locator('#checklist-results a[href^="/checklists/"]')).toHaveCount(catalog.filter(checklist => checklist.title.toLowerCase().includes("labor")).length);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
  for (const slug of ["rn-occupational-and-employee-health", "speech-language-pathologist", "sterile-processing-technologist"]) {
    const checklist = catalog.find(checklist => checklist.slug === slug)!;
    const skills = checklist.sections.flatMap(section => section.skills);
    test(`${slug} exact content, rating alignment and progress at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      const errors: string[] = [];
      page.on("pageerror", error => errors.push(error.message));
      const response = await page.goto(`/checklists/${slug}`);
      expect(response?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(`${checklist.title} Skills Checklist`);
      await expect(page.locator(".checklist-section")).toHaveCount(checklist.sections.length);
      await expect(page.locator(".skill-row legend")).toHaveText(skills.map(skill => skill.label));
      await expect(page.getByRole("progressbar")).toHaveAttribute("max", String(skills.length));
      await expect(page.getByRole("progressbar")).toHaveAttribute("value", "0");
      for (const [index, section] of checklist.sections.entries()) {
        const group = page.locator(".checklist-section").nth(index);
        await expect(group.locator("h2 button")).toContainText(section.title);
        await expect(group.locator("h2 button")).toContainText(`0 of ${section.skills.length} rated`);
        const aligned = await group.evaluate(element => {
          const columns = [...element.querySelectorAll('.section-header .rating-columns > span')].slice(-4);
          const options = [...element.querySelectorAll('.skill-row')].flatMap(row => [...row.querySelectorAll('.rating-option')].map((option, i) => {
            const header = columns[i].getBoundingClientRect(), target = option.getBoundingClientRect();
            return { difference: Math.abs(header.x + header.width / 2 - target.x - target.width / 2), width: target.width, height: target.height };
          }));
          return options.every(option => option.difference < 2 && option.width >= 44 && option.height >= 44);
        });
        expect(aligned, `${slug}: ${section.title}`).toBe(true);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      const first = page.locator(".skill-row").first();
      await first.focus(); await page.keyboard.press("4");
      await expect(first.getByRole("radio").last()).toBeChecked();
      await expect(page.getByRole("progressbar")).toHaveAttribute("value", "1");
      expect(errors).toEqual([]);
    });
  }
}

test("obsolete draft ratings do not count toward the replacement checklist", async ({ page }) => {
  const checklist = catalog.find(checklist => checklist.slug === "icu")!;
  const skills = checklist.sections.flatMap(section => section.skills);
  await page.goto("/");
  await page.evaluate(({ currentId }) => {
    localStorage.setItem("kti-health:checklist-draft:icu", JSON.stringify({ version: 1, slug: "icu", savedAt: new Date().toISOString(), values: {
      fullName: "Synthetic Draft", email: "", phone: "", licenseNumber: "", yearsExperience: "", date: "2026-10-25", ssnLast4: "", certification: false,
      ratings: { "retired-generic-skill": "4", "another-retired-skill": "3", [currentId]: "2" },
    } }));
  }, { currentId: skills[0].id });
  await page.goto("/checklists/icu");
  await expect(page.getByLabel("Full name", { exact: true })).toHaveValue("Synthetic Draft");
  await expect(page.getByRole("progressbar")).toHaveAttribute("value", "1");
  await expect(page.getByRole("progressbar")).toHaveAttribute("max", String(skills.length));
  await expect(page.locator('input[type="radio"]:checked')).toHaveCount(1);
  await expect(page.locator(".skill-row").first().getByRole("radio").nth(1)).toBeChecked();
});
