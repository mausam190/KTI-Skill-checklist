import assert from "node:assert/strict";
import { test } from "node:test";
import { checklistFormDefaults, createChecklistFormSchema, localToday } from "../lib/checklist-form";

const schema = createChecklistFormSchema(2);
const valid = {
  fullName: "Example Applicant", email: "applicant@example.com", phone: "+1 (202) 555-0123",
  licenseNumber: "", yearsExperience: "0", date: "2026-10-24", ssnLast4: "0012",
  certification: true, ratings: ["1", "4"],
};

test("normalizes applicant text while preserving international names and punctuation", () => {
  const result = schema.parse({ ...valid, fullName: "  Jose\u0301 O’Neill-शर्मा  ", licenseNumber: " RN-001 ", email: " applicant@example.com " });
  assert.equal(result.fullName, "José O’Neill-शर्मा");
  assert.equal(result.licenseNumber, "RN-001");
  assert.equal(result.email, "applicant@example.com");
});

test("rejects markup, hidden controls, oversized fields, unknown keys and non-string ratings", () => {
  for (const value of ["<script>alert(1)</script>", "Name\r\nInjected: yes", "Name\0", "Name\u202e", "Name\u2066"]) {
    for (const key of ["fullName", "licenseNumber", "phone", "email"]) {
      assert.equal(schema.safeParse({ ...valid, [key]: value }).success, false);
    }
  }
  for (const change of [{ fullName: "a".repeat(201) }, { licenseNumber: "a".repeat(101) }, { ratings: [1, 4] }, { ratings: ["1", "4", "4"] }]) {
    assert.equal(schema.safeParse({ ...valid, ...change }).success, false);
  }
  assert.equal(schema.strict().safeParse({ ...valid, unexpected: "value" }).success, false);
});

test("accepts zero experience, optional license, and leading-zero SSN digits", () => {
  const result = schema.parse(valid);
  assert.equal(result.ssnLast4, "0012");
  assert.equal(result.licenseNumber, "");
  assert.equal(schema.safeParse({ ...valid, yearsExperience: "2.5" }).success, true);
});

test("rejects missing applicant data, certification, and every missing rating", () => {
  const result = schema.safeParse(checklistFormDefaults(2));
  assert.equal(result.success, false);
  if (!result.success) {
    const paths = result.error.issues.map((issue) => issue.path.join("."));
    for (const key of ["fullName", "email", "phone", "yearsExperience", "date", "ssnLast4", "certification", "ratings.0", "ratings.1"]) {
      assert.ok(paths.includes(key), `Missing validation for ${key}`);
    }
    assert.ok(!paths.includes("licenseNumber"));
  }
});

test("rejects invalid field formats, impossible dates, and incomplete or out-of-range ratings", () => {
  for (const change of [
    { fullName: "   " }, { email: "invalid-email" }, { phone: "abcdefg1234567" }, { phone: "123" },
    { yearsExperience: "-1" }, { yearsExperience: "Infinity" }, { date: "2026-02-30" },
    { ssnLast4: "123" }, { ssnLast4: "12345" }, { ssnLast4: "12a4" },
    { certification: false }, { ratings: ["1"] }, { ratings: ["1", "5"] }, { ratings: ["1", ""] },
  ]) {
    assert.equal(schema.safeParse({ ...valid, ...change }).success, false, JSON.stringify(change));
  }
  assert.equal(localToday(new Date(2026, 9, 24, 0, 15)), "2026-10-24");
});
