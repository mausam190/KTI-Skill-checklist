import { CERTIFICATION_STATEMENT, type ChecklistFormValues } from "./checklist-form";
import { PROFICIENCY_SCALE, type Checklist } from "./checklist-types";

export const DOCUMENT_STYLE = {
  primary: "#022E62", header: "#EDF3FA", selected: "#FFF4E5", border: "#94A3B8",
  fontSize: 10, marginMm: 12, ratingWidthMm: 12, logoWidthMm: 30, logoHeightMm: 30 * 104 / 165,
} as const;

/** The print view and downloadable PDF consume exactly the same document content. */
export function createChecklistDocument(checklist: Checklist, values: ChecklistFormValues) {
  const applicant = [
    ["Full name", values.fullName], ["Email", values.email], ["Phone", values.phone],
    ["Professional license number", values.licenseNumber], ["Years of experience", values.yearsExperience],
    ["Date", values.date], ["Last 4 SSN", values.ssnLast4],
  ].map(([label, value]) => ({ label, value: value.trim() || "Not provided" }));
  let index = 0;
  return {
    title: `${checklist.title} Skills Checklist`, slug: checklist.slug, category: checklist.category,
    applicant, certification: CERTIFICATION_STATEMENT,
    certificationStatus: values.certification ? "Certified: Yes" : "Certified: Not yet confirmed",
    scale: PROFICIENCY_SCALE,
    sections: checklist.sections.map((section) => ({
      title: section.title,
      skills: section.skills.map((skill) => {
        const value = values.ratings[index++];
        const rating = /^[1-4]$/.test(value ?? "") ? Number(value) : null;
        return { id: skill.id, label: rating ? skill.label : `${skill.label} (not rated)`, rating };
      }),
    })),
  };
}

export type ChecklistDocument = ReturnType<typeof createChecklistDocument>;
