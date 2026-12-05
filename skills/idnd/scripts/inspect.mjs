#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { pathToFileURL } from "node:url";

const sourceExtensions = [".tsx", ".jsx", ".ts", ".js", ".mjs", ".vue", ".svelte", ".html", ".css", ".scss"];
const skip = new Set(["node_modules", "vendor", "build", "dist", "coverage", "out", "Pods", "__tests__", "test-results"]);
const usage = "Usage: idnd inspect [project-directory] [--json]";

function sourceFiles(dir, root, files, skipped) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".") || skip.has(entry.name)) continue;
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) sourceFiles(file, root, files, skipped);
    if (!entry.isFile() || !sourceExtensions.includes(path.extname(file))) continue;
    if (/\.(test|spec|stories|min|d)\.[^.]+$/.test(file)) continue;
    const relative = path.relative(root, file).split(path.sep).join("/");
    if (fs.statSync(file).size > 1024 * 1024) skipped.push(relative);
    else files.push(relative);
  }
}

function resolveLocal(file, specifier, known) {
  const base = path.posix.join(path.posix.dirname(file), specifier);
  const candidates = [base, ...sourceExtensions.map(ext => base + ext),
    ...sourceExtensions.map(ext => path.posix.join(base, "index" + ext))];
  return candidates.find(candidate => known.has(candidate));
}

export function inspectProject(directory) {
  const root = path.resolve(directory);
  const files = [], skipped = [], exports = [], imports = [], tokens = [], responsive = [], styles = [];
  sourceFiles(root, root, files, skipped);
  files.sort();
  const known = new Set(files);
  for (const file of files) {
    const lines = fs.readFileSync(path.join(root, file), "utf8").split(/\r?\n/);
    const isStyle = /\.(css|scss)$/.test(file);
    const isMarkup = /\.(html|vue|svelte)$/.test(file);
    let inStyle = isStyle;
    lines.forEach((line, index) => {
      const ref = { file, line: index + 1 };
      if (isMarkup && /<style(?:\s|>)/i.test(line)) inStyle = true;
      if (inStyle) {
        for (const m of line.matchAll(/(--[\w-]+)\s*:\s*([^;{}]+)(?=[;}])/g)) {
          tokens.push({ name: m[1], value: m[2].trim(), ...ref });
        }
        const query = line.match(/@(?:media|container)\s+[^{}]+/);
        if (query) responsive.push({ rule: query[0].trim(), ...ref });
        const selector = line.match(/^\s*(\.[\w-]+)[^{}]*\{/);
        if (selector) styles.push({ selector: selector[1], ...ref });
      }
      if (isMarkup && /<\/style>/i.test(line)) inStyle = false;
      if (isStyle) return;
      const symbol = line.match(/^\s*export\s+(default\s+)?(?:async\s+)?(?:function|class|const)\s+([\w$]+)/);
      if (symbol) exports.push({ name: symbol[2], binding: symbol[1] ? "default" : symbol[2], ...ref });
    });

    // Limit matches to static imports. Record the declaration as evidence of a consumer.
    if (!isStyle) {
      const source = lines.join("\n");
      const pattern = /^\s*import[ \t]+(?!type\b)([\w$]+(?:\s*,\s*\{[^}]*\})?|\{[^}]*\})\s+from\s*["'](\.[^"']+)["']/gm;
      let lineNumber = 1, cursor = 0;
      for (const match of source.matchAll(pattern)) {
        const start = match.index + match[0].indexOf("import");
        lineNumber += source.slice(cursor, start).split("\n").length - 1;
        cursor = start;
        const target = resolveLocal(file, match[2], known);
        if (!target) continue;
        const clause = match[1];
        const add = (binding, local) => imports.push({ target, binding, local, file, line: lineNumber });
        const defaultName = clause.match(/^[\w$]+/);
        if (defaultName) add("default", defaultName[0]);
        for (const item of (clause.match(/\{([^}]*)\}/)?.[1] || "").split(",")) {
          const names = item.trim().match(/^([\w$]+)(?:\s+as\s+([\w$]+))?$/);
          if (names) add(names[1], names[2] || names[1]);
        }
      }
    }
  }
  const consumers = new Map();
  for (const { target, binding, ...site } of imports) {
    const key = target + ":" + binding;
    if (!consumers.has(key)) consumers.set(key, []);
    consumers.get(key).push(site);
  }
  const symbols = exports.map(({ binding, ...item }) => ({
    ...item, importedBy: consumers.get(item.file + ":" + binding) || []
  })).sort((a, b) => b.importedBy.length - a.importedBy.length);
  return { scanned: files.length, skipped: skipped.sort(), symbols, tokens, responsive, styles };
}

function printEvidence(result) {
  console.log(`Scanned ${result.scanned} source files. ${result.skipped.length} files exceeded 1 MiB.`);
  for (const symbol of result.symbols) {
    console.log(`${symbol.file}:${symbol.line}  export ${symbol.name}`);
    for (const site of symbol.importedBy) console.log(`  ${site.file}:${site.line}  imports as ${site.local}`);
  }
  for (const item of [...result.tokens, ...result.responsive, ...result.styles]) {
    console.log(`${item.file}:${item.line}  ${item.rule ?? item.selector ?? (item.name + " = " + item.value)}`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try {
    const { values, positionals } = parseArgs({ allowPositionals: true, options: {
      help: { type: "boolean", short: "h" }, json: { type: "boolean" }
    } });
    if (values.help) console.log(usage);
    else {
      if (positionals.length > 1) throw new Error(usage);
      const result = inspectProject(positionals[0] || ".");
      if (values.json) console.log(JSON.stringify(result, null, 2));
      else printEvidence(result);
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
