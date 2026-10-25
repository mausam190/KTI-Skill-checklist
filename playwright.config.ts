import { defineConfig } from "@playwright/test";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

process.env.E2E_DATA_DIR ??= mkdtempSync(path.join(tmpdir(), "kti-checklist-e2e-"));

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  workers: 3,
  timeout: 60_000,
  use: {
    baseURL: "http://127.0.0.1:3100",
    browserName: "chromium",
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
    headless: true,
    trace: "retain-on-failure",
  },
  webServer: {
    command: "node --import tsx tests/start-test-server.ts",
    url: "http://127.0.0.1:3100",
    reuseExistingServer: false,
  },
});
