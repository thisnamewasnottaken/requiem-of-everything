import { cpSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { loadVersionsManifest, resolveDistHtmlPath } from "./versions-manifest.mjs";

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

export function verifyPagesDist({ publicDir, distDir, manifest = null }) {
  const errors = [];

  if (!existsSync(distDir)) {
    throw new Error(`Pages dist directory does not exist: ${distDir}`);
  }

  const distEntries = readdirSync(distDir).sort();
  const hasPublicStatic = manifest
    ? manifest.versions.some((version) => version.build?.type === "public-static")
    : true;
  const hasLegacy = manifest
    ? manifest.versions.some((version) => version.status === "legacy")
    : true;
  const hasViteEntry = manifest
    ? manifest.versions.some((version) => version.build?.type === "vite-entry")
    : true;

  const expectedBuiltEntries = [];
  if (hasViteEntry) expectedBuiltEntries.push("assets");
  if (hasLegacy) expectedBuiltEntries.push("legacy");

  if (hasPublicStatic) {
    const allowedTopLevel = new Set([...RUNTIME_PUBLIC_ASSETS, ...expectedBuiltEntries]);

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
  } else {
    for (const entry of expectedBuiltEntries) {
      if (!distEntries.includes(entry)) {
        errors.push(`Missing expected top-level dist entry: ${entry}`);
      }
    }
  }

  if (manifest) {
    for (const version of manifest.versions) {
      for (const route of version.routes) {
        const distFile = resolveDistHtmlPath(version, route.path, distDir);
        if (!existsSync(distFile)) {
          errors.push(`Missing required version dist path: ${path.relative(distDir, distFile)}`);
        }
      }
    }
    for (const retired of manifest.retired ?? []) {
      if (existsSync(path.join(distDir, "legacy", retired.id))) {
        errors.push(`Retired version must not be published in dist: legacy/${retired.id}`);
      }
    }
  } else if (!existsSync(path.join(distDir, "legacy/v1/index.html"))) {
    errors.push("Missing required runtime dist path: legacy/v1/index.html");
  }

  for (const entry of EXCLUDED_PUBLIC_ENTRIES) {
    if (distEntries.includes(entry)) {
      errors.push(`Non-runtime entry must not be published in dist: ${entry}`);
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
  const manifest = loadVersionsManifest({ checkFiles: true });
  const { entries } = verifyPagesDist({
    distDir: path.resolve(distArg),
    publicDir: path.resolve(publicArg),
    manifest,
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
