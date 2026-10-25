import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

const script = fileURLToPath(new URL("../scripts/static-csp.mjs", import.meta.url));
const body = 'self.__next_f.push([1,"synthetic test"]);';
const html = `<html><script src="/external.js"></script><script>${body}</script></html>`;
const hash = `'sha256-${createHash("sha256").update(body).digest("base64")}'`;

async function fixture() {
  const root = await mkdtemp(path.join(tmpdir(), "kti-csp-test-"));
  const put = async (name: string, value: unknown) => {
    const filename = path.join(root, name);
    await mkdir(path.dirname(filename), { recursive: true });
    await writeFile(filename, typeof value === "string" ? value : JSON.stringify(value));
  };
  const get = async (name: string) => JSON.parse(await readFile(path.join(root, name), "utf8"));
  await put("generated/checklists.json", [{ slug: "icu" }]);
  await put(".next/prerender-manifest.json", {
    routes: { "/checklists/icu": { initialRevalidateSeconds: false } },
    dynamicRoutes: { "/checklists/[slug]": { fallback: false } },
  });
  const run = () => spawnSync(process.execPath, [script], { cwd: root, encoding: "utf8" });
  const cleanup = () => rm(root, { recursive: true, force: true });
  return { root, put, get, run, cleanup };
}

test("CSP postbuild preserves next start metadata and hashes the emitted script", async () => {
  const f = await fixture();
  try {
    await f.put(".next/server/app/checklists/icu.html", html);
    await f.put(".next/server/app/checklists/icu.meta", { headers: { "x-existing": "kept" } });
    const result = f.run();
    assert.equal(result.status, 0, result.stderr);
    const meta = await f.get(".next/server/app/checklists/icu.meta");
    assert.equal(meta.headers["x-existing"], "kept");
    assert.ok(meta.headers["content-security-policy"].includes(hash));
    assert.ok(meta.headers["content-security-policy"].includes("script-src-attr 'none'"));
    assert.equal(await readFile(path.join(f.root, ".next/server/app/checklists/icu.html"), "utf8"), html);
  } finally { await f.cleanup(); }
});

test("Vercel output gets CSP without any .next/server/app HTML", async () => {
  const f = await fixture();
  try {
    await f.put(".next/output/config.json", {
      version: 3,
      overrides: { "404.html": { contentType: "text/html; charset=utf-8", path: "404" } },
      routes: [{ src: "^/.*$", headers: { "X-Robots-Tag": "noindex, nofollow" }, continue: true },
        { handle: "filesystem" }, { handle: "error" }, { src: "/.*", dest: "/404", status: 404 }],
    });
    await f.put(".next/output/static/404.html", html);
    await f.put(".next/output/functions/checklists/icu.prerender-fallback.html", html);
    await f.put(".next/output/functions/checklists/icu.prerender-config.json", {
      expiration: false, fallback: "icu.prerender-fallback.html",
      initialHeaders: { "content-type": "text/html", vary: "rsc" },
    });
    const result = f.run();
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /including Vercel deployment output/);
    const prerender = await f.get(".next/output/functions/checklists/icu.prerender-config.json");
    assert.equal(prerender.expiration, false);
    assert.equal(prerender.initialHeaders.vary, "rsc");
    assert.ok(prerender.initialHeaders["content-security-policy"].includes(hash));
    const config = await f.get(".next/output/config.json");
    assert.equal(config.routes[0].headers["X-Robots-Tag"], "noindex, nofollow");
    assert.equal(config.routes[1].src, "^/404$");
    assert.ok(config.routes[1].headers["Content-Security-Policy"].includes(hash));
    assert.equal(config.routes[2].handle, "filesystem");
    assert.ok(config.routes[4].headers["Content-Security-Policy"].includes(hash));
    assert.equal(f.run().status, 0);
    assert.deepEqual(await f.get(".next/output/config.json"), config);
    const manifest = await f.get(".next/prerender-manifest.json");
    assert.ok(manifest.routes["/checklists/icu"].initialHeaders["content-security-policy"].includes(hash));
  } finally { await f.cleanup(); }
});

test("CSP build fails closed when a packaged checklist is missing even if local HTML exists", async () => {
  const f = await fixture();
  try {
    await f.put(".next/server/app/checklists/icu.html", html);
    await f.put(".next/server/app/checklists/icu.meta", { headers: {} });
    await f.put(".next/output/config.json", { version: 3, routes: [], overrides: {} });
    const result = f.run();
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Checklist was not fully prerendered with CSP: icu/);
    assert.deepEqual(await f.get(".next/server/app/checklists/icu.meta"), { headers: {} });
  } finally { await f.cleanup(); }
});

test("CSP build still rejects an empty build", async () => {
  const f = await fixture();
  try {
    const result = f.run();
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /No statically generated pages found/);
  } finally { await f.cleanup(); }
});
