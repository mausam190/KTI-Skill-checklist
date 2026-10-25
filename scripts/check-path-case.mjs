import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const root = process.cwd();
const excluded = new Set([".git", ".next", "node_modules", "generated", "reference-snapshots", "test-results", "playwright-report"]);
const files = [];
function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (excluded.has(entry.name)) continue;
    const filename = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(filename);
    else if (/\.(?:[cm]?[jt]sx?|css)$/.test(entry.name)) files.push(filename);
  }
}
walk(root);

const errors = new Set();
function exact(filename, source, reference) {
  const absolute = path.resolve(filename);
  let current = path.parse(absolute).root;
  for (const segment of absolute.slice(current.length).split(path.sep).filter(Boolean)) {
    const names = fs.readdirSync(current);
    if (!names.includes(segment)) {
      errors.add(`${path.relative(root, source)}: ${reference} -> ${names.find(name => name.toLowerCase() === segment.toLowerCase()) ? "capitalization mismatch" : "missing path"}: ${segment}`);
      return;
    }
    current = path.join(current, segment);
  }
}

const config = ts.readConfigFile("tsconfig.json", ts.sys.readFile);
const options = ts.parseJsonConfigFileContent(config.config, ts.sys, root).options;
let imports = 0;
let assets = 0;
for (const filename of files) {
  const source = fs.readFileSync(filename, "utf8");
  const ast = ts.createSourceFile(filename, source, ts.ScriptTarget.Latest, true);
  const references = new Set(ts.preProcessFile(source, true, true).importedFiles.map(entry => entry.fileName));
  for (const reference of references) {
    imports++;
    if (reference.startsWith("node:")) continue;
    if (reference.startsWith(".") || reference.startsWith("@/")) {
      const base = reference.startsWith("@/") ? path.join(root, reference.slice(2)) : path.resolve(path.dirname(filename), reference);
      const candidate = [base, ...[".ts", ".tsx", ".js", ".mjs", ".json", ".d.ts", "/index.ts", "/index.tsx", "/index.js"].map(ext => base + ext)]
        .find(file => fs.existsSync(file) && fs.statSync(file).isFile());
      if (!candidate) errors.add(`${path.relative(root, filename)}: unresolved ${reference}`);
      else exact(candidate, filename, reference);
    } else {
      const packageName = reference.split("/").slice(0, reference.startsWith("@") ? 2 : 1).join("/");
      const packageDirectory = path.join(root, "node_modules", packageName);
      if (fs.existsSync(packageDirectory)) exact(packageDirectory, filename, reference);
      const resolved = ts.resolveModuleName(reference, filename, options, ts.sys).resolvedModule;
      if (resolved) exact(resolved.resolvedFileName, filename, reference);
      else if (!fs.existsSync(packageDirectory)) errors.add(`${path.relative(root, filename)}: unresolved package ${reference}`);
    }
  }
  function visit(node) {
    if (ts.isStringLiteralLike(node)) {
      const value = node.text;
      // Literal browser URLs, server filesystem paths, and test route patterns.
      const asset = /^(?:\*\*)?\/(?:images\/|favicon\.)/.test(value) ? `public${value.replace(/^\*\*/, "").split(/[?#]/)[0]}`
        : /^(?:\.\/)?public\//.test(value) ? value.replace(/^\.\//, "") : undefined;
      if (asset && !/[\*{}]/.test(asset)) { assets++; exact(path.resolve(asset), filename, value); }
    }
    ts.forEachChild(node, visit);
  }
  visit(ast);
  if (filename.endsWith(".css")) {
    for (const match of source.matchAll(/url\(\s*["']?(\/[^\s"')]+)["']?\s*\)/g)) {
      assets++; exact(path.join(root, "public", match[1]), filename, match[1]);
    }
  }
}
if (errors.size) { console.error([...errors].join("\n")); process.exitCode = 1; }
else console.log(`Exact case verified: ${imports} import references and ${assets} public asset references in ${files.length} source files.`);
