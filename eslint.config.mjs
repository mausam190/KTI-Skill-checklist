import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  { files: ["app/**/*.{ts,tsx}", "components/**/*.{ts,tsx}", "lib/**/*.ts"], rules: { "no-console": "error" } },
  globalIgnores([".next/**", "generated/**", "test-results/**", "playwright-report/**", "next-env.d.ts"]),
]);
