import assert from "node:assert/strict";
import { access, readdir, readFile } from "node:fs/promises";
import { test } from "node:test";
import path from "node:path";
import { CHECKLIST_CATEGORIES, type Checklist } from "../lib/checklist-types";

const directory = path.resolve("data/checklists");
const forbidden = /communication|teamwork|professionalism|adaptability|punctuality|attitude/i;

test("all checklist files have valid categories, unique identifiers, nonempty content and no prohibited terms", async () => {
  const files = (await readdir(directory, { withFileTypes: true })).filter(entry => entry.isFile() && entry.name.toLowerCase().endsWith(".json"));
  assert.ok(files.length > 0);
  const slugs = new Set<string>();
  const ids = new Set<string>();
  for (const file of files) {
    const checklist = JSON.parse(await readFile(path.join(directory, file.name), "utf8")) as Checklist;
    assert.deepEqual(Object.keys(checklist).sort(), ["id", "slug", "title", "category", "description", "reviewStatus", "sections"].sort(), file.name);
    for (const key of ["id", "slug", "title", "description"] as const) assert.ok(typeof checklist[key] === "string" && checklist[key].trim(), `${file.name}: ${key}`);
    assert.ok(CHECKLIST_CATEGORIES.includes(checklist.category), file.name);
    assert.equal(checklist.reviewStatus, "draft", file.name);
    assert.match(checklist.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.equal(file.name, `${checklist.slug}.json`);
    assert.ok(!slugs.has(checklist.slug), `Duplicate slug: ${checklist.slug}`);
    assert.ok(!ids.has(checklist.id), `Duplicate checklist ID: ${checklist.id}`);
    slugs.add(checklist.slug); ids.add(checklist.id);
    assert.ok(Array.isArray(checklist.sections) && checklist.sections.length > 0, file.name);
    const skillIds = new Set<string>();
    for (const section of checklist.sections) {
      assert.deepEqual(Object.keys(section).sort(), ["skills", "title"]);
      assert.ok(typeof section.title === "string" && section.title.trim());
      assert.doesNotMatch(section.title, forbidden, `${file.name}: ${section.title}`);
      assert.ok(Array.isArray(section.skills) && section.skills.length > 0, `${file.name}: ${section.title}`);
      for (const skill of section.skills) {
        assert.deepEqual(Object.keys(skill).sort(), ["id", "label"]);
        assert.match(skill.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
        assert.ok(skill.id.length <= 200);
        assert.ok(typeof skill.label === "string" && skill.label.trim());
        assert.doesNotMatch(skill.label, forbidden, `${file.name}: ${skill.label}`);
        assert.ok(!skillIds.has(skill.id), `${file.name}: duplicate skill ID ${skill.id}`);
        skillIds.add(skill.id);
      }
    }
    assert.ok(skillIds.size <= 1000, `${file.name}: submission API skill limit`);
    // The existing 64 KiB request limit must accommodate this catalog's IDs and
    // maximum applicant field lengths without changing production validation.
    const payload = { checklistSlug: checklist.slug, idempotencyKey: "a".repeat(36), website: "", skillIds: [...skillIds], values: {
      fullName: "a".repeat(200), email: "a".repeat(254), phone: "1".repeat(40), licenseNumber: "a".repeat(100), yearsExperience: "1".repeat(10), date: "2026-10-25", ssnLast4: "0000", certification: true, ratings: [...skillIds].map(() => "4"),
    } };
    assert.ok(Buffer.byteLength(JSON.stringify(payload)) <= 64 * 1024, `${file.name}: submission request exceeds 64 KiB`);
  }
});

test("catalog matches the counted source snapshots except for explicitly recorded exclusions", async (context) => {
  try {
    await access("reference-snapshots");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    context.skip("Optional local reference archive is not included in deployment checkouts.");
    return;
  }
  type SourceSection = { title: string; skills: { label: string; sourceRow: number }[] };
  type Source = { slug: string; title: string; category: string; referenceSkillCount: number; ratingPanelCount: number; renderedWidgetCount: number; sections: SourceSection[] };
  type Conversion = { slug: string; excludedSkills: { sourceRow: number; label: string; section: string }[] };
  const sources: Source[] = JSON.parse(await readFile("reference-snapshots/source-data.json", "utf8"));
  const conversions: Conversion[] = JSON.parse(await readFile("reference-snapshots/conversion.json", "utf8"));
  assert.equal(sources.length, conversions.length);
  const files = (await readdir(directory)).filter(name => name.endsWith(".json"));
  assert.deepEqual(sources.map(source => `${source.slug}.json`).sort(), files.sort());
  for (const source of sources) {
    const actual: Checklist = JSON.parse(await readFile(path.join(directory, `${source.slug}.json`), "utf8"));
    const conversion = conversions.find(item => item.slug === source.slug)!;
    assert.ok(conversion, source.slug);
    const excluded = new Set(conversion.excludedSkills.map(skill => skill.sourceRow));
    assert.equal(excluded.size, conversion.excludedSkills.length);
    const expected = source.sections.map(section => ({ title: section.title, skills: section.skills.filter(skill => !excluded.has(skill.sourceRow)).map(skill => skill.label) })).filter(section => section.skills.length);
    assert.equal(actual.title, source.title);
    assert.equal(actual.category, source.category);
    assert.deepEqual(actual.sections.map(section => ({ title: section.title, skills: section.skills.map(skill => skill.label) })), expected, source.slug);
    const sourceRows = source.sections.flatMap(section => section.skills);
    assert.equal(sourceRows.length, source.referenceSkillCount);
    assert.equal(source.ratingPanelCount, source.referenceSkillCount);
    assert.equal(source.renderedWidgetCount, source.referenceSkillCount);
    assert.equal(actual.sections.flatMap(section => section.skills).length + excluded.size, source.referenceSkillCount);
    for (const exclusion of conversion.excludedSkills) {
      const section = source.sections.find(section => section.title === exclusion.section && section.skills.some(skill => skill.sourceRow === exclusion.sourceRow));
      assert.ok(section);
      assert.equal(section.skills.find(skill => skill.sourceRow === exclusion.sourceRow)?.label, exclusion.label);
      assert.ok(forbidden.test(section.title) || forbidden.test(exclusion.label) || /time management/i.test(exclusion.label));
    }
    const snapshot = await readFile(`reference-snapshots/${source.slug}.txt`, "utf8");
    assert.deepEqual(snapshot.split("\n").filter(line => line.startsWith("SKILL\t")).map(line => line.slice(6)), sourceRows.map(skill => skill.label), source.slug);
    assert.deepEqual(snapshot.split("\n").filter(line => line.startsWith("SECTION\t")).map(line => line.slice(8)), source.sections.map(section => section.title));
  }
});
