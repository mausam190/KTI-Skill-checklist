import { createHash } from "node:crypto";
import { readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";

// Static HTML cannot use a per-request nonce. Publish hashes of the exact
// emitted inline scripts in Next's prerender response metadata, consumed by
// both next start and Vercel's Next.js builder. Never modify the HTML itself.
const root = path.resolve(".next/server/app");
const manifestPath = ".next/prerender-manifest.json";
const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
let pages = 0;

async function visit(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const filename = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      await visit(filename);
      continue;
    }
    if (!entry.name.endsWith(".html")) continue;
    const html = await readFile(filename, "utf8");
    const hashes = new Set();
    for (const [, attributes, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
      if (/\bsrc\s*=/i.test(attributes) || !body) continue;
      hashes.add(`'sha256-${createHash("sha256").update(body).digest("base64")}'`);
    }
    if (!hashes.size) throw new Error(`No inline script hashes found in ${path.relative(root, filename)}.`);
    const policy = [
      "default-src 'self'",
      `script-src 'self' ${[...hashes].join(" ")}`,
      "script-src-attr 'none'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob:", "font-src 'self'", "media-src 'none'",
      "connect-src 'self'", "object-src 'none'", "base-uri 'none'",
      "form-action 'self'", "frame-src 'none'", "frame-ancestors 'none'",
    ].join("; ");
    const metaPath = filename.replace(/\.html$/, ".meta");
    const meta = JSON.parse(await readFile(metaPath, "utf8"));
    meta.headers = { ...meta.headers, "content-security-policy": policy };
    await writeFile(metaPath, JSON.stringify(meta));
    const route = `/${path.relative(root, filename).split(path.sep).join("/").slice(0, -5)}`;
    const prerender = manifest.routes[route === "/index" ? "/" : route];
    if (prerender) prerender.initialHeaders = { ...prerender.initialHeaders, "content-security-policy": policy };
    pages++;
  }
}

await visit(root);
if (!pages) throw new Error("No statically generated pages found.");
const checklists = JSON.parse(await readFile("generated/checklists.json", "utf8"));
for (const { slug } of checklists) {
  const route = manifest.routes[`/checklists/${slug}`];
  if (!route || route.initialRevalidateSeconds !== false || !route.initialHeaders?.["content-security-policy"]) {
    throw new Error(`Checklist was not fully prerendered with CSP: ${slug}`);
  }
}
if (manifest.dynamicRoutes["/checklists/[slug]"]?.fallback !== false) {
  throw new Error("Checklist routes must reject unknown slugs without runtime generation.");
}
await writeFile(manifestPath, JSON.stringify(manifest));
console.log(`Added hash-based CSP to ${pages} static pages; verified ${checklists.length} SSG checklists and fallback: false.`);
