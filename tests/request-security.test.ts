import assert from "node:assert/strict";
import { test } from "node:test";
import { isTrustedMutation, JSON_REQUEST_HEADERS } from "../lib/request-security";

test("CSRF guard requires the configured origin and a non-simple request header", () => {
  const origin = "https://checklists.example.test";
  const valid = { ...JSON_REQUEST_HEADERS, Origin: origin };
  const trusted = (headers: Record<string, string>) => isTrustedMutation(new Request(`${origin}/api/submit`, { method: "POST", headers }), origin);
  assert.equal(trusted(valid), true);
  assert.equal(trusted({ ...valid, "Sec-Fetch-Site": "same-origin" }), true);
  const changes: Record<string, string>[] = [
    { Origin: "" }, { Origin: "null" }, { Origin: "https://evil.example.test" },
    { Origin: `${origin}.evil.test` }, { Origin: "http://checklists.example.test" },
    { "X-KTI-Request": "" }, { "Sec-Fetch-Site": "cross-site" }, { "Sec-Fetch-Site": "same-site" },
  ];
  for (const change of changes) assert.equal(trusted({ ...valid, ...change }), false);
  assert.equal(trusted(JSON_REQUEST_HEADERS), false);
});
