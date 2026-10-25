import icu from "../../data/checklists/icu.json" with { type: "json" };
import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import { pdfPageTexts } from "../pdf-helpers";

async function completeChecklist(page: Page) {
  await page.getByRole("textbox", { name: "Full name", exact: true }).fill("Example Applicant");
  await page.getByRole("textbox", { name: "Email", exact: true }).fill("applicant@example.com");
  await page.getByRole("textbox", { name: "Phone", exact: true }).fill("202-555-0123");
  await page.getByRole("spinbutton", { name: "Years of experience" }).fill("2");
  await page.getByRole("textbox", { name: "Last 4 SSN", exact: true }).fill("0012");
  await page.getByRole("checkbox").check();
  for (const section of await page.locator(".checklist-section").all()) {
    await section.getByRole("combobox").selectOption("4");
    await section.getByRole("button", { name: "Apply to section" }).click();
  }
}

test("Download PDF validates, downloads the completed checklist, and keeps the draft", async ({ page }, testInfo) => {
  await page.goto("/checklists/icu");
  await page.getByRole("button", { name: "Download PDF", exact: true }).click();
  await expect(page.getByRole("textbox", { name: "Full name", exact: true })).toBeFocused();
  await expect(page.getByText("Enter your full name.", { exact: true })).toBeVisible();
  await completeChecklist(page);
  await page.locator(".section-header").first().getByRole("button").click();
  const downloadEvent = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download PDF", exact: true }).click();
  const download = await downloadEvent;
  expect(download.suggestedFilename()).toBe("icu-skills-checklist.pdf");
  const filename = testInfo.outputPath(download.suggestedFilename());
  await download.saveAs(filename);
  const contents = await readFile(filename);
  expect(contents.subarray(0, 5).toString()).toBe("%PDF-");
  const pages = await pdfPageTexts(contents);
  const text = pages.join(" ");
  for (const expected of [`${icu.title} Skills Checklist`, "Example Applicant", "0012", "Certified: Yes", icu.sections[0].title, icu.sections[0].skills[0].label, icu.sections.at(-1)!.skills.at(-1)!.label]) expect(text).toContain(expected);
  expect(text).not.toContain("Checklist progress");
  expect(text).not.toContain("Mark all as");
  for (const section of icu.sections) {
    expect(text).toContain(section.title);
    for (const skill of section.skills) expect(text).toContain(skill.label);
  }
  await expect(page.getByText("PDF downloaded. Your saved draft has been kept.")).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("kti-health:checklist-draft:icu"))).not.toBeNull();
});

test("browser print repeats section headers on long tables and keeps rows together", async ({ page }, testInfo) => {
  await page.goto("/checklists/icu");
  await completeChecklist(page);
  await page.locator(".section-header").first().getByRole("button").click();
  await page.emulateMedia({ media: "print" });
  const document = page.locator(".checklist-print-document");
  await expect(document.getByRole("img", { name: "KTI Health" })).toBeVisible();
  await expect(page.getByRole("navigation")).toBeHidden();
  await expect(page.getByRole("progressbar")).toBeHidden();
  expect(await page.locator("button:visible").count()).toBe(0);
  // Extend the printed table only, to exercise page boundaries without changing real checklist JSON.
  await document.locator(".document-skills").first().evaluate((table) => {
    const body = table.querySelector("tbody")!;
    const template = body.querySelector("tr")!;
    body.replaceChildren(...Array.from({ length: 80 }, (_, index) => {
      const row = template.cloneNode(true) as HTMLTableRowElement;
      row.cells[0].textContent = `PrintStart${index} ${"Assess the sample skill and record the result. ".repeat(5)} PrintEnd${index}`;
      return row;
    }));
  });
  const bytes = await page.pdf({ path: testInfo.outputPath("long-checklist-print.pdf"), printBackground: true, preferCSSPageSize: true });
  const pages = await pdfPageTexts(bytes);
  expect(pages.length).toBeGreaterThan(2);
  for (let index = 0; index < 80; index++) {
    const matches = pages.filter((text) => text.includes(`PrintStart${index} `));
    expect(matches).toHaveLength(1);
    expect(matches[0]).toContain(`PrintEnd${index}`);
    expect(matches[0]).toContain(icu.sections[0].title);
  }
  await page.screenshot({ path: testInfo.outputPath("print-layout.png"), fullPage: false });
});

test("failed PDF generation reports an error and preserves the draft", async ({ page }) => {
  await page.goto("/checklists/icu");
  await completeChecklist(page);
  await page.route("**/images/kti-health-logo.png", (route) => route.fulfill({ status: 503, body: "Unavailable" }));
  await page.getByRole("button", { name: "Download PDF", exact: true }).click();
  await expect(page.getByText(/The PDF could not be created/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Download PDF", exact: true })).toBeEnabled();
  expect(await page.evaluate(() => localStorage.getItem("kti-health:checklist-draft:icu"))).not.toBeNull();
});
