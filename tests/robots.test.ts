import assert from "node:assert/strict";
import { test } from "node:test";
import robots from "../app/robots";
import nextConfig from "../next.config";

for (const value of [undefined, "", "false", "TRUE", "1", "true ", "true"]) {
  test(`indexing policy for ALLOW_INDEXING=${JSON.stringify(value) ?? "unset"}`, async () => {
    const previous = process.env.ALLOW_INDEXING;
    try {
      if (value === undefined) delete process.env.ALLOW_INDEXING;
      else process.env.ALLOW_INDEXING = value;
      const allowed = value === "true";
      assert.deepEqual(robots(), {
        rules: allowed ? { userAgent: "*", allow: "/" } : { userAgent: "*", disallow: "/" },
      });
      const headers = await nextConfig.headers!();
      const globalRule = headers.find(rule => rule.source === "/:path*");
      assert.ok(globalRule);
      assert.deepEqual(globalRule.headers.filter(header => header.key === "X-Robots-Tag"),
        allowed ? [] : [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]);
      for (const source of ["/admin/:path*", "/api/:path*"]) {
        assert.ok(headers.find(rule => rule.source === source)?.headers.some(header =>
          header.key === "X-Robots-Tag" && header.value === "noindex, nofollow"));
      }
    } finally {
      if (previous === undefined) delete process.env.ALLOW_INDEXING;
      else process.env.ALLOW_INDEXING = previous;
    }
  });
}
