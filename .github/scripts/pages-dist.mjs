import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { loadVersionsManifest, resolveDistHtmlPath } from "./versions-manifest.mjs";

const EXCLUDED_PUBLIC_ENTRIES = [
  "tools",
  "locales-src",
  "icons",
];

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

export function verifyPagesDist({ publicDir, distDir, manifest = null }) {
  const errors = [];

  if (!existsSync(distDir)) {
    throw new Error(`Pages dist directory does not exist: ${distDir}`);
  }

  const distEntries = readdirSync(distDir).sort();
  const publicEntries = existsSync(publicDir) ? readdirSync(publicDir) : [];
  const hasPublicStatic = manifest
    ? manifest.versions.some((version) => version.build?.type === "public-static")
    : true;
  const hasLegacy = manifest
    ? manifest.versions.some((version) => version.status === "legacy")
    : true;
  const hasViteEntry = manifest
    ? manifest.versions.some((version) => version.build?.type === "vite-entry")
    : true;

  const expectedTopLevel = new Set(publicEntries);
  if (hasViteEntry) expectedTopLevel.add("assets");
  if (hasLegacy) expectedTopLevel.add("legacy");

  for (const entry of expectedTopLevel) {
    if (!distEntries.includes(entry)) {
      errors.push(`Missing expected top-level dist entry: ${entry}`);
    }
  }

  if (hasPublicStatic) {
    for (const relPath of REQUIRED_DIST_PATHS) {
      if (!existsSync(path.join(distDir, relPath))) {
        errors.push(`Missing required runtime dist path: ${relPath}`);
      }
    }

    for (const entry of distEntries) {
      if (!expectedTopLevel.has(entry) && !EXCLUDED_PUBLIC_ENTRIES.includes(entry)) {
        errors.push(`Unexpected top-level entry in dist: ${entry}`);
      }
    }

    for (const entry of ["tools", "locales-src"]) {
      if (!existsSync(path.join(publicDir, "..", entry))) {
        errors.push(`Missing repository workflow directory outside public/: ${entry}`);
      }
    }
  } else {
    if (manifest?.versions.some((version) => version.id === "v1") && !existsSync(path.join(distDir, "locales/en-GB/translation.json"))) {
      errors.push("Missing required runtime dist path for active V1: locales/en-GB/translation.json");
    }
    if (existsSync(path.join(publicDir, "v2")) && !existsSync(path.join(distDir, "v2/index.html"))) {
      errors.push("Missing required runtime dist path: v2/index.html");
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
    if (publicEntries.includes(entry)) {
      errors.push(`Non-runtime entry must be kept outside public/: ${entry}`);
    }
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
