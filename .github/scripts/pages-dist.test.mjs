import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import {
  EXCLUDED_PUBLIC_ENTRIES,
  REQUIRED_DIST_PATHS,
  RUNTIME_PUBLIC_ASSETS,
  copyRuntimePublicAssets,
  verifyPagesDist,
} from "./pages-dist.mjs";

function createFixtureDirs() {
  const root = mkdtempSync(path.join(os.tmpdir(), "pages-dist-test-"));
  const publicDir = path.join(root, "public");
  const distDir = path.join(root, "dist");

  for (const relPath of [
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
    "tools/check-i18n.mjs",
    "locales-src/en-GB/ui.json",
    "icons/sheet.html",
    "scratch/notes.txt",
  ]) {
    const file = path.join(publicDir, relPath);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, "fixture\n");
  }

  for (const relPath of ["assets/index.js", "legacy/v1/index.html"]) {
    const file = path.join(distDir, relPath);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, "built\n");
  }

  return { root, publicDir, distDir };
}

test("copyRuntimePublicAssets copies only allowlisted runtime entries and leaves repo dirs intact", () => {
  const { root, publicDir, distDir } = createFixtureDirs();
  try {
    copyRuntimePublicAssets(publicDir, distDir);

    for (const entry of RUNTIME_PUBLIC_ASSETS) {
      assert.equal(existsSync(path.join(distDir, entry)), true, `expected ${entry} in dist`);
    }
    for (const entry of [...EXCLUDED_PUBLIC_ENTRIES, "scratch"]) {
      assert.equal(existsSync(path.join(distDir, entry)), false, `did not expect ${entry} in dist`);
    }
    assert.equal(existsSync(path.join(publicDir, "tools/check-i18n.mjs")), true);
    assert.equal(existsSync(path.join(publicDir, "locales-src/en-GB/ui.json")), true);

    const result = verifyPagesDist({ publicDir, distDir });
    assert.equal(result.entries.includes("tools"), false);
    assert.equal(result.entries.includes("locales-src"), false);
    assert.equal(result.entries.includes("icons"), false);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("verifyPagesDist rejects excluded or unexpected entries in dist", () => {
  const { root, publicDir, distDir } = createFixtureDirs();
  try {
    copyRuntimePublicAssets(publicDir, distDir);

    mkdirSync(path.join(distDir, "tools"), { recursive: true });
    assert.throws(
      () => verifyPagesDist({ publicDir, distDir }),
      /Non-runtime entry must not be published in dist: tools/,
    );
    rmSync(path.join(distDir, "tools"), { recursive: true, force: true });

    mkdirSync(path.join(distDir, "locales-src"), { recursive: true });
    assert.throws(
      () => verifyPagesDist({ publicDir, distDir }),
      /Non-runtime entry must not be published in dist: locales-src/,
    );
    rmSync(path.join(distDir, "locales-src"), { recursive: true, force: true });

    writeFileSync(path.join(distDir, "draft.md"), "oops\n");
    assert.throws(
      () => verifyPagesDist({ publicDir, distDir }),
      /Unexpected top-level entry in dist: draft\.md/,
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("verifyPagesDist rejects missing runtime assets or missing repo workflow directories", () => {
  const { root, publicDir, distDir } = createFixtureDirs();
  try {
    copyRuntimePublicAssets(publicDir, distDir);

    rmSync(path.join(distDir, REQUIRED_DIST_PATHS[0]));
    assert.throws(
      () => verifyPagesDist({ publicDir, distDir }),
      /Missing expected top-level dist entry: index\.html/,
    );
    copyRuntimePublicAssets(publicDir, distDir);

    rmSync(path.join(publicDir, "locales-src"), { recursive: true, force: true });
    assert.throws(
      () => verifyPagesDist({ publicDir, distDir }),
      /Repository workflow directory missing from public\/: locales-src/,
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
