export const CHECKLIST_CATEGORIES = ["Nurse", "Therapist", "Allied/Other"] as const;

export type ChecklistCategory = (typeof CHECKLIST_CATEGORIES)[number];

export interface ChecklistSkill {
  id: string;
  label: string;
}

export interface ChecklistSection {
  title: string;
  skills: ChecklistSkill[];
}

export interface Checklist {
  id: string;
  slug: string;
  title: string;
  category: ChecklistCategory;
  description: string;
  /** Content-review metadata; omitted only for legacy files and test fixtures. */
  reviewStatus?: "draft" | "approved";
  sections: ChecklistSection[];
}

/** Shared by every checklist; keep rating definitions out of domain JSON files. */
export const PROFICIENCY_SCALE = [
  { value: 1, label: "No Experience" },
  { value: 2, label: "Need Training" },
  { value: 3, label: "Able to perform with supervision" },
  { value: 4, label: "Able to perform independently" },
] as const;

export type ProficiencyLevel = (typeof PROFICIENCY_SCALE)[number]["value"];
