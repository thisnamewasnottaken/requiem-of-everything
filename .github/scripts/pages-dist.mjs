import { cpSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

export const RUNTIME_PUBLIC_ASSETS = Object.freeze([
  "index.html",
  "river.html",
  "hall.html",
  "terms.html",
  "icon.svg",
  "favicon.svg",
  "common",
  "locales",
  "samples",
  "v2",
]);

export const BUILT_DIST_ENTRIES = Object.freeze([
  "assets",
  "legacy",
]);

export const EXCLUDED_PUBLIC_ENTRIES = Object.freeze([
  "tools",
  "locales-src",
  "icons",
]);

export const REPO_WORKFLOW_PUBLIC_ENTRIES = Object.freeze([
  "tools",
  "locales-src",
]);

export const REQUIRED_DIST_PATHS = Object.freeze([
  "index.html",
  "river.html",
  "hall.html",
  "terms.html",
  "icon.svg",
  "favicon.svg",
  "common/data.js",
  "common/i18n.js",
  "locales/en-GB/translation.json",
  "samples/manifest.json",
  "v2/index.html",
  "legacy/v1/index.html",
]);

export function copyRuntimePublicAssets(publicDir, outDir) {
  mkdirSync(outDir, { recursive: true });
  for (const entry of RUNTIME_PUBLIC_ASSETS) {
    const src = path.join(publicDir, entry);
    if (!existsSync(src)) {
      throw new Error(`Missing runtime public asset: ${src}`);
    }
    cpSync(src, path.join(outDir, entry), { recursive: true });
  }
}

export function verifyPagesDist({ publicDir, distDir }) {
  const errors = [];

  if (!existsSync(distDir)) {
    throw new Error(`Pages dist directory does not exist: ${distDir}`);
  }

  const distEntries = readdirSync(distDir).sort();
  const allowedTopLevel = new Set([...RUNTIME_PUBLIC_ASSETS, ...BUILT_DIST_ENTRIES]);

  for (const entry of allowedTopLevel) {
    if (!distEntries.includes(entry)) {
      errors.push(`Missing expected top-level dist entry: ${entry}`);
    }
  }

  for (const relPath of REQUIRED_DIST_PATHS) {
    if (!existsSync(path.join(distDir, relPath))) {
      errors.push(`Missing required runtime dist path: ${relPath}`);
    }
  }

  for (const entry of EXCLUDED_PUBLIC_ENTRIES) {
    if (distEntries.includes(entry)) {
      errors.push(`Non-runtime entry must not be published in dist: ${entry}`);
    }
  }

  for (const entry of distEntries) {
    if (!allowedTopLevel.has(entry) && !EXCLUDED_PUBLIC_ENTRIES.includes(entry)) {
      errors.push(`Unexpected top-level entry in dist: ${entry}`);
    }
  }

  for (const entry of REPO_WORKFLOW_PUBLIC_ENTRIES) {
    if (!existsSync(path.join(publicDir, entry))) {
      errors.push(`Repository workflow directory missing from public/: ${entry}`);
    }
  }

  if (errors.length) {
    throw new Error(`Pages artifact verification failed:\n  - ${errors.join("\n  - ")}`);
  }

  return { entries: distEntries };
}

function main([distArg = "dist", publicArg = "public", ...extra]) {
  if (extra.length) {
    throw new Error("Usage: node .github/scripts/pages-dist.mjs [distDir] [publicDir]");
  }
  const { entries } = verifyPagesDist({
    distDir: path.resolve(distArg),
    publicDir: path.resolve(publicArg),
  });
  console.log(`Pages dist verified (${entries.length} runtime entries): ${entries.join(", ")}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
