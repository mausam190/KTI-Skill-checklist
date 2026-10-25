import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { createChecklistDocument } from "../lib/checklist-document";
import { checklistFormDefaults } from "../lib/checklist-form";
import { buildChecklistPdf } from "../lib/checklist-pdf";
import type { Checklist } from "../lib/checklist-types";
import { pdfPageTexts } from "./pdf-helpers";

test("PDF repeats section headings and keeps every long skill row on a single page", async () => {
  const checklist: Checklist = {
    id: "long-checklist", slug: "long-checklist", title: "Long Checklist", category: "Nurse", description: "PDF pagination fixture",
    sections: [{ title: "Repeated assessment heading", skills: Array.from({ length: 90 }, (_, index) => ({ id: `skill-${index}`, label: `RowStart${index} ${"Assess and document the sample skill carefully. ".repeat(5)} RowEnd${index}` })) }],
  };
  const values = { ...checklistFormDefaults(90, "2026-10-24"), fullName: "Example Applicant", email: "test@example.com", phone: "202-555-0123", yearsExperience: "3", ssnLast4: "0012", certification: true, ratings: Array.from({ length: 90 }, (_, index) => String(index % 4 + 1)) };
  const document = createChecklistDocument(checklist, values);
  const logo = new Uint8Array(await readFile("public/images/kti-health-logo.png"));
  const pdf = buildChecklistPdf(document, logo);
  const pages = await pdfPageTexts(new Uint8Array(pdf.output("arraybuffer")));
  assert.ok(pages.length > 2);
  for (const page of pages.filter((text) => text.includes("Repeated assessment heading"))) {
    assert.match(page, /RowStart\d+ /, "Section header must share a page with a skill row");
  }
  const allText = pages.join(" ");
  for (const expected of [document.title, "Example Applicant", "0012", "Certified: Yes", "Proficiency scale"]) assert.ok(allText.includes(expected), expected);
  for (let index = 0; index < 90; index++) {
    const matching = pages.filter((page) => page.includes(`RowStart${index} `));
    assert.equal(matching.length, 1, `Missing or duplicated row ${index}`);
    assert.ok(matching[0].includes(`RowEnd${index}`), `Split row ${index}`);
    assert.ok(matching[0].includes("Repeated assessment heading"), `Missing repeated header for row ${index}`);
  }
});

test("print and PDF model retain exact applicant values and mark unrated draft skills", () => {
  const checklist: Checklist = { id: "sample", slug: "sample", title: "Sample", category: "Therapist", description: "Sample", sections: [{ title: "Skills", skills: [{ id: "a", label: "First skill" }, { id: "b", label: "Second skill" }] }] };
  const document = createChecklistDocument(checklist, { ...checklistFormDefaults(2), ssnLast4: "0012", ratings: ["4", ""] });
  assert.equal(document.applicant.find((field) => field.label === "Last 4 SSN")?.value, "0012");
  assert.equal(document.sections[0].skills[0].rating, 4);
  assert.equal(document.sections[0].skills[1].label, "Second skill (not rated)");
  assert.equal(document.certificationStatus, "Certified: Not yet confirmed");
});
