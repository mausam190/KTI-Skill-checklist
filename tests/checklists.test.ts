import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { getAllChecklists, getChecklistBySlug } from "../lib/build/checklists";
import type { Checklist } from "../lib/checklist-types";

const projectDirectory = process.cwd();
let fixtureDirectory: string;

const sample: Checklist = {
  id: "test-domain",
  slug: "test-domain",
  title: "Test domain",
  category: "Therapist",
  description: "A test fixture.",
  sections: [{ title: "Assessment", skills: [{ id: "assessment", label: "Assessment skill" }] }],
};

before(async () => {
  fixtureDirectory = await mkdtemp(path.join(tmpdir(), "kti-checklists-test-"));
  await mkdir(path.join(fixtureDirectory, "data", "checklists"), { recursive: true });
});

after(async () => {
  process.chdir(projectDirectory);
  // Only remove the unique test directory allocated by mkdtemp above.
  if (fixtureDirectory) await rm(fixtureDirectory, { recursive: true, force: true });
});

test("every catalog JSON loads and is retrievable by slug", async () => {
  const checklists = await getAllChecklists();
  const directory = path.join(projectDirectory, "data", "checklists");
  const files = (await readdir(directory, { withFileTypes: true })).filter(entry => entry.isFile() && entry.name.endsWith(".json"));
  const expected = await Promise.all(files.map(async file => JSON.parse(await readFile(path.join(directory, file.name), "utf8")).slug as string));
  assert.ok(expected.length > 0);
  assert.deepEqual(checklists.map((entry) => entry.slug).sort(), expected.sort());
  const allIds = new Set<string>();
  for (const checklist of checklists) {
    assert.equal(checklist.reviewStatus, "draft");
    assert.ok(checklist.sections.length >= 1);
    assert.deepEqual(await getChecklistBySlug(checklist.slug), checklist);
    for (const section of checklist.sections) {
      assert.ok(section.skills.length >= 1);
      for (const skill of section.skills) {
        assert.match(skill.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
        assert.ok(skill.id.length <= 200, "Skill ID must fit the submission API limit");
        assert.ok(!allIds.has(skill.id), `Duplicate catalog skill ID: ${skill.id}`);
        allIds.add(skill.id);
      }
    }
  }
  for (const slug of ["icu", "medical-assistant"]) {
    const checklist = await getChecklistBySlug(slug);
    assert.ok(checklist);
    assert.ok(checklist.sections.length >= 1);
    assert.ok(checklist.sections.every((section) => section.skills.length > 0));
    assert.deepEqual(checklist, checklists.find((entry) => entry.slug === slug));
  }
  assert.equal(await getChecklistBySlug("missing-domain"), undefined);
  assert.equal(await getChecklistBySlug("../../package.json"), undefined);
});

test("discovers new JSON files without registration and ignores other files", async () => {
  process.chdir(fixtureDirectory);
  const directory = path.join(fixtureDirectory, "data", "checklists");
  assert.deepEqual(await getAllChecklists(), []);
  await writeFile(path.join(directory, "notes.md"), "Not a checklist.");
  await mkdir(path.join(directory, "folder.json"));
  await writeFile(path.join(directory, "first.json"), JSON.stringify(sample));
  assert.deepEqual(await getAllChecklists(), [sample]);

  const added = { ...sample, id: "added", slug: "added", title: "Added domain" };
  await writeFile(path.join(directory, "new-domain.json"), JSON.stringify(added));
  assert.deepEqual((await getAllChecklists()).map((entry) => entry.slug), ["added", "test-domain"]);
  assert.deepEqual(await getChecklistBySlug("added"), added);
  process.chdir(projectDirectory);
});

test("rejects malformed JSON, invalid fields, and duplicate identifiers with file context", async () => {
  process.chdir(fixtureDirectory);
  const filename = path.join(fixtureDirectory, "data", "checklists", "invalid.json");
  const invalidCases = [
    { source: "null", error: /invalid\.json.*expected an object/ },
    { source: "[]", error: /invalid\.json.*expected an object/ },
    { source: JSON.stringify({ ...sample, id: "other", slug: "other", title: "  " }), error: /invalid\.json.*title/ },
    { source: JSON.stringify({ ...sample, id: "other", slug: "other", sections: null }), error: /invalid\.json.*sections/ },
    { source: JSON.stringify({ ...sample, id: "other", slug: "other", sections: [{ title: "Assessment", skills: {} }] }), error: /invalid\.json.*skills/ },
    { source: JSON.stringify({ ...sample, id: "other", slug: "other", reviewStatus: "published" }), error: /invalid\.json.*reviewStatus/ },
    { source: "{", error: /Invalid JSON.*invalid\.json/ },
    { source: JSON.stringify({ ...sample, id: "other", slug: "other", category: "Unknown" }), error: /invalid\.json.*category/ },
    { source: JSON.stringify({ ...sample, id: "other", slug: "../other" }), error: /invalid\.json.*slug/ },
    { source: JSON.stringify({ ...sample, id: "other", slug: "other", sections: [{ title: "Bad", skills: [{ id: "skill" }] }] }), error: /invalid\.json.*label/ },
    { source: JSON.stringify({ ...sample, slug: "other" }), error: /Duplicate checklist id.*invalid\.json/ },
    { source: JSON.stringify({ ...sample, id: "other" }), error: /Duplicate checklist slug.*invalid\.json/ },
    { source: JSON.stringify({ ...sample, id: "other", slug: "other", sections: [...sample.sections, ...sample.sections] }), error: /invalid\.json.*duplicate skill id/ },
  ];
  try {
    for (const { source, error } of invalidCases) {
      await writeFile(filename, source);
      await assert.rejects(getAllChecklists(), error);
    }
  } finally {
    await rm(filename, { force: true });
    process.chdir(projectDirectory);
  }
});
