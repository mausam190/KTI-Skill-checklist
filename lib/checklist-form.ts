import { z } from "zod";
import { plainText } from "./input-sanitization";

export const CERTIFICATION_STATEMENT = "I certify that all information provided on this checklist is true and accurate. I understand that misrepresentation or omission may result in disqualification.";

export function createChecklistFormSchema(skillCount: number) {
  return z.object({
    fullName: plainText().min(1, "Enter your full name.").max(200, "Use at most 200 characters."),
    email: plainText().min(1, "Enter your email address.").max(254, "Use at most 254 characters.").email("Enter a valid email address."),
    phone: plainText().min(1, "Enter your phone number.").max(40, "Use at most 40 characters.").refine(
      (value) => /^\+?[\d\s().-]+$/.test(value) && value.replace(/\D/g, "").length >= 7 && value.replace(/\D/g, "").length <= 15,
      "Enter a valid phone number with 7 to 15 digits.",
    ),
    licenseNumber: plainText().max(100, "Use at most 100 characters."),
    yearsExperience: plainText().min(1, "Enter your years of experience.").max(10, "Enter a valid number of years.").refine(
      (value) => /^\d+(?:\.\d+)?$/.test(value) && Number.isFinite(Number(value)),
      "Enter zero or a positive number of years.",
    ),
    date: z.iso.date("Choose a valid date."),
    ssnLast4: z.string().regex(/^\d{4}$/, "Enter exactly the last 4 digits of your SSN."),
    certification: z.boolean().refine((value) => value, "Confirm the certification statement to continue."),
    ratings: z.array(z.string().regex(/^[1-4]$/, "Choose a proficiency rating from 1 to 4.")).length(skillCount, "Rate every skill."),
  });
}

export type ChecklistFormValues = z.infer<ReturnType<typeof createChecklistFormSchema>>;

/** Use the applicant's local calendar date, never a UTC conversion or build date. */
export function localToday(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function checklistFormDefaults(skillCount: number, date = ""): ChecklistFormValues {
  return {
    fullName: "", email: "", phone: "", licenseNumber: "", yearsExperience: "",
    date, ssnLast4: "", certification: false, ratings: Array.from({ length: skillCount }, () => ""),
  };
}
