import { createHash } from "node:crypto";
import { readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";

// Static HTML cannot use a per-request nonce. Publish hashes of the exact
// emitted inline scripts. next start consumes .meta files; Vercel's adapter
// has already packaged its own output before npm postbuild runs, so update
// that output as well. Never modify the HTML itself.
const root = path.resolve(".next/server/app");
const manifestPath = ".next/prerender-manifest.json";
const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
const policies = new Map();
const writes = new Map();

async function* files(directory) {
  let entries;
  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch (error) {
    if (error.code === "ENOENT") return;
    throw error;
  }
  for (const entry of entries) {
    const filename = path.join(directory, entry.name);
    // Function bundles and symlinks are not static responses.
    if (entry.isDirectory() && !entry.name.endsWith(".func")) yield* files(filename);
    else if (entry.isFile()) yield filename;
  }
}

async function policyFor(filename) {
  const html = await readFile(filename, "utf8");
  const hashes = new Set();
  for (const [, attributes, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
    if (/\bsrc\s*=/i.test(attributes) || !body) continue;
    hashes.add(`'sha256-${createHash("sha256").update(body).digest("base64")}'`);
  }
  if (!hashes.size) throw new Error(`No inline script hashes found in ${path.relative(root, filename)}.`);
  return [
    "default-src 'self'",
    `script-src 'self' ${[...hashes].join(" ")}`,
    "script-src-attr 'none'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:", "font-src 'self'", "media-src 'none'",
    "connect-src 'self'", "object-src 'none'", "base-uri 'none'",
    "form-action 'self'", "frame-src 'none'", "frame-ancestors 'none'",
  ].join("; ");
}

function routeFor(relative) {
  const route = `/${relative.split(path.sep).join("/")}`;
  return route === "/index" ? "/" : route;
}

for await (const filename of files(root)) {
  if (!filename.endsWith(".html")) continue;
  const policy = await policyFor(filename);
  const metaPath = filename.replace(/\.html$/, ".meta");
  const meta = JSON.parse(await readFile(metaPath, "utf8"));
  meta.headers = { ...meta.headers, "content-security-policy": policy };
  writes.set(metaPath, meta);
  policies.set(routeFor(path.relative(root, filename).slice(0, -5)), policy);
}

// @next-community/adapter-vercel emits Build Output API files here. See:
// https://github.com/nextjs/adapter-vercel/blob/main/packages/adapter/src/outputs.ts
const outputRoot = path.resolve(".next/output");
const configPath = path.join(outputRoot, "config.json");
let config;
try {
  config = JSON.parse(await readFile(configPath, "utf8"));
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
const deploymentPolicies = new Map();
if (config) {
  const functionsRoot = path.join(outputRoot, "functions");
  for await (const filename of files(functionsRoot)) {
    if (!filename.endsWith(".prerender-config.json")) continue;
    const prerender = JSON.parse(await readFile(filename, "utf8"));
    if (!prerender.fallback?.endsWith(".html")) continue;
    const htmlPath = path.resolve(path.dirname(filename), prerender.fallback);
    const relative = path.relative(functionsRoot, htmlPath);
    if (relative.startsWith("..") || path.isAbsolute(relative)) {
      throw new Error("Prerender fallback must be inside the deployment output.");
    }
    const policy = await policyFor(htmlPath);
    prerender.initialHeaders = { ...prerender.initialHeaders, "content-security-policy": policy };
    writes.set(filename, prerender);
    deploymentPolicies.set(routeFor(path.relative(functionsRoot, filename).replace(/\.prerender-config\.json$/, "")), policy);
  }
  const staticRoot = path.join(outputRoot, "static");
  const headerRoutes = [];
  for await (const filename of files(staticRoot)) {
    if (!filename.endsWith(".html")) continue;
    const relative = path.relative(staticRoot, filename).split(path.sep).join("/");
    const override = config.overrides?.[relative];
    // Only adapter-produced pages have an HTML override. Leave public assets alone.
    if (!override?.contentType?.startsWith("text/html")) continue;
    const route = routeFor(override.path ?? relative);
    const policy = await policyFor(filename);
    deploymentPolicies.set(route, policy);
    headerRoutes.push({
      src: `^${route.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
      headers: { "Content-Security-Policy": policy },
      continue: true,
    });
    // An unknown URL reaches the adapter's error phase without matching /404.
    // Attach the same policy when the adapter serves that static error page.
    for (const errorRoute of config.routes) {
      if (errorRoute.dest === route && errorRoute.status >= 400) {
        errorRoute.headers = { ...errorRoute.headers, "Content-Security-Policy": policy };
      }
    }
  }
  // Run after configured headers, before the first filesystem/routing phase.
  const sources = new Set(headerRoutes.map(route => route.src));
  config.routes = config.routes.filter(route => !(sources.has(route.src) && route.continue === true &&
    Object.keys(route.headers ?? {}).length === 1 && route.headers["Content-Security-Policy"]));
  const firstHandle = config.routes.findIndex(route => route.handle);
  config.routes.splice(firstHandle < 0 ? config.routes.length : firstHandle, 0, ...headerRoutes);
  writes.set(configPath, config);
  for (const [route, policy] of deploymentPolicies) policies.set(route, policy);
}

if (!policies.size) throw new Error("No statically generated pages found in Next.js or Vercel output.");
for (const [route, policy] of policies) {
  const prerender = manifest.routes[route];
  if (prerender) prerender.initialHeaders = { ...prerender.initialHeaders, "content-security-policy": policy };
}
const checklists = JSON.parse(await readFile("generated/checklists.json", "utf8"));
for (const { slug } of checklists) {
  const route = manifest.routes[`/checklists/${slug}`];
  if (!route || route.initialRevalidateSeconds !== false || !policies.has(`/checklists/${slug}`) ||
      (config && !deploymentPolicies.has(`/checklists/${slug}`))) {
    throw new Error(`Checklist was not fully prerendered with CSP: ${slug}`);
  }
}
if (manifest.dynamicRoutes["/checklists/[slug]"]?.fallback !== false) {
  throw new Error("Checklist routes must reject unknown slugs without runtime generation.");
}
writes.set(manifestPath, manifest);
for (const [filename, value] of writes) await writeFile(filename, JSON.stringify(value));
console.log(`Added hash-based CSP to ${policies.size} static pages${config ? " (including Vercel deployment output)" : ""}; verified ${checklists.length} SSG checklists and fallback: false.`);
