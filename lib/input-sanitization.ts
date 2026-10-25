import { z } from "zod";

/** Normalize ordinary text; reject markup and hidden controls rather than silently
 * changing an applicant's identity. Output still needs context-specific escaping.
 * Unicode names, apostrophes, accents, hyphens and non-Latin scripts are supported.
 */
export function plainText() {
  return z.string().normalize("NFC")
    .refine((value) => !/[\p{Cc}\u202a-\u202e\u2066-\u2069<>]/u.test(value),
      "Use plain text without markup or control characters.")
    .trim();
}
