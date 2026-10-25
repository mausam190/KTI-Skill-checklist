import "server-only";

import catalog from "../generated/checklists.json";
import type { Checklist } from "./checklist-types";

// Validated by scripts/generate-checklists.ts before compilation. The bundler
// embeds this catalog, so API/admin requests never read data/checklists.
const checklists = catalog as Checklist[];

export async function getAllChecklists(): Promise<Checklist[]> {
  return checklists;
}

export async function getChecklistBySlug(slug: string): Promise<Checklist | undefined> {
  return checklists.find((checklist) => checklist.slug === slug);
}
