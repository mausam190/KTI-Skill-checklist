import "server-only";

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { CHECKLIST_CATEGORIES, type Checklist } from "../checklist-types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isText(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

/** Validate external JSON before exposing it as typed application data. */
function validateChecklist(value: unknown, filename: string): asserts value is Checklist {
  function requireValid(condition: unknown, message: string): asserts condition {
    if (!condition) throw new Error(`Invalid checklist "${filename}": ${message}`);
  }

  requireValid(isRecord(value), "expected an object.");
  for (const field of ["id", "slug", "title", "description"] as const) {
    requireValid(isText(value[field]), `${field} must be a non-empty string.`);
  }
  requireValid(
    typeof value.slug === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value.slug),
    "slug must use lowercase letters, numbers, and single hyphens.",
  );
  requireValid(
    CHECKLIST_CATEGORIES.some((category) => category === value.category),
    `category must be one of: ${CHECKLIST_CATEGORIES.join(", ")}.`,
  );
  requireValid(Array.isArray(value.sections), "sections must be an array.");
  requireValid(value.reviewStatus === undefined || value.reviewStatus === "draft" || value.reviewStatus === "approved", "reviewStatus must be draft or approved when provided.");

  const skillIds = new Set<string>();
  for (const [sectionIndex, section] of value.sections.entries()) {
    const sectionPath = `sections[${sectionIndex}]`;
    requireValid(isRecord(section), `${sectionPath} must be an object.`);
    requireValid(isText(section.title), `${sectionPath}.title must be a non-empty string.`);
    requireValid(Array.isArray(section.skills), `${sectionPath}.skills must be an array.`);
    for (const [skillIndex, skill] of section.skills.entries()) {
      const skillPath = `${sectionPath}.skills[${skillIndex}]`;
      requireValid(isRecord(skill), `${skillPath} must be an object.`);
      requireValid(isText(skill.id), `${skillPath}.id must be a non-empty string.`);
      requireValid(isText(skill.label), `${skillPath}.label must be a non-empty string.`);
      requireValid(!skillIds.has(skill.id), `duplicate skill id "${skill.id}".`);
      skillIds.add(skill.id);
    }
  }
}

/** Load every domain JSON file, validate it, and return checklists sorted by title. */
export async function getAllChecklists(): Promise<Checklist[]> {
  const directory = path.join(process.cwd(), "data", "checklists");
  const entries = await readdir(directory, { withFileTypes: true });
  const filenames = entries
    .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith(".json"))
    .map((entry) => entry.name)
    .sort();

  const checklists = await Promise.all(filenames.map(async (filename) => {
    const source = await readFile(path.join(directory, filename), "utf8");
    let data: unknown;
    try {
      data = JSON.parse(source);
    } catch (cause) {
      throw new Error(`Invalid JSON in checklist "${filename}".`, { cause });
    }
    validateChecklist(data, filename);
    return data;
  }));

  for (const field of ["id", "slug"] as const) {
    const seen = new Set<string>();
    for (const [index, checklist] of checklists.entries()) {
      if (seen.has(checklist[field])) {
        throw new Error(`Duplicate checklist ${field} "${checklist[field]}" in "${filenames[index]}".`);
      }
      seen.add(checklist[field]);
    }
  }

  return checklists.sort((a, b) => a.title.localeCompare(b.title, "en"));
}

/** Return undefined when no checklist matches. Slugs are never used as file paths. */
export async function getChecklistBySlug(slug: string): Promise<Checklist | undefined> {
  return (await getAllChecklists()).find((checklist) => checklist.slug === slug);
}
