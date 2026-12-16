import assert from "node:assert/strict";
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import {
  REQUIRED_DIST_PATHS,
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
  ]) {
    const file = path.join(publicDir, relPath);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, "fixture\n");
  }

  for (const relPath of ["tools/check-i18n.mjs", "locales-src/en-GB/ui.json", "tools/icons/sheet.html"]) {
    const file = path.join(root, relPath);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, "maintenance\n");
  }

  cpSync(publicDir, distDir, { recursive: true });
  for (const relPath of ["assets/index.js", "legacy/v1/index.html"]) {
    const file = path.join(distDir, relPath);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, "built\n");
  }

  return { root, publicDir, distDir };
}

test("verifyPagesDist accepts new public assets without a hard-coded allowlist", () => {
  const { root, publicDir, distDir } = createFixtureDirs();
  try {
    writeFileSync(path.join(publicDir, "mask.svg"), "<svg />");
    assert.throws(
      () => verifyPagesDist({ publicDir, distDir }),
      /Missing expected top-level dist entry: mask\.svg/,
    );
    cpSync(path.join(publicDir, "mask.svg"), path.join(distDir, "mask.svg"));

    const result = verifyPagesDist({ publicDir, distDir });
    assert.equal(result.entries.includes("mask.svg"), true);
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

test("verifyPagesDist rejects maintenance directories placed back under public", () => {
  const { root, publicDir, distDir } = createFixtureDirs();
  try {
    for (const entry of ["tools", "locales-src", "icons"]) {
      mkdirSync(path.join(publicDir, entry));
      assert.throws(
        () => verifyPagesDist({ publicDir, distDir }),
        new RegExp(`Non-runtime entry must be kept outside public/: ${entry}`),
      );
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("verifyPagesDist rejects missing runtime assets or missing repo workflow directories", () => {
  const { root, publicDir, distDir } = createFixtureDirs();
  try {
    rmSync(path.join(distDir, REQUIRED_DIST_PATHS[0]));
    assert.throws(
      () => verifyPagesDist({ publicDir, distDir }),
      /Missing expected top-level dist entry: index\.html/,
    );
    cpSync(publicDir, distDir, { recursive: true });

    rmSync(path.join(root, "locales-src"), { recursive: true, force: true });
    assert.throws(
      () => verifyPagesDist({ publicDir, distDir }),
      /Missing repository workflow directory outside public\/: locales-src/,
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("verifyPagesDist scales with versions.json after V1 retirement and V2 promotion", () => {
  const { root, publicDir, distDir } = createFixtureDirs();
  try {
    rmSync(path.join(distDir, "legacy"), { recursive: true, force: true });
    rmSync(path.join(distDir, "assets"), { recursive: true, force: true });

    const v1RetiredManifest = {
      current: "v2",
      versions: [
        {
          id: "v2",
          status: "current",
          route: "/",
          build: { type: "public-static" },
          routes: [{ path: "" }, { path: "river.html" }, { path: "hall.html" }, { path: "terms.html" }],
        },
      ],
      retired: [{ id: "v1" }],
    };
    assert.doesNotThrow(() => verifyPagesDist({ publicDir, distDir, manifest: v1RetiredManifest }));

    mkdirSync(path.join(distDir, "legacy/v1"), { recursive: true });
    writeFileSync(path.join(distDir, "legacy/v1/index.html"), "stale\n");
    assert.throws(
      () => verifyPagesDist({ publicDir, distDir, manifest: v1RetiredManifest }),
      /Retired version must not be published in dist: legacy\/v1/,
    );

    const v3DistDir = path.join(root, "dist-v3");
    const v3PublicDir = path.join(root, "public-v3");
    for (const relPath of ["locales/en-GB/translation.json", "v2/index.html"]) {
      const file = path.join(v3PublicDir, relPath);
      mkdirSync(path.dirname(file), { recursive: true });
      writeFileSync(file, "shared\n");
    }
    for (const relPath of ["index.html", "assets/v3.js", "legacy/v2/index.html", "legacy/v2/river.html", "legacy/v1/index.html"]) {
      const file = path.join(v3DistDir, relPath);
      mkdirSync(path.dirname(file), { recursive: true });
      writeFileSync(file, "built\n");
    }
    const v3PromotedManifest = {
      current: "v3",
      versions: [
        { id: "v3", status: "current", route: "/", build: { type: "vite-entry" }, routes: [{ path: "" }] },
        {
          id: "v2",
          status: "legacy",
          route: "/legacy/v2/",
          build: { type: "static-dir", sourceDir: "legacy/v2" },
          routes: [{ path: "" }, { path: "river.html" }],
        },
        { id: "v1", status: "legacy", route: "/legacy/v1/", build: { type: "vite-entry" }, routes: [{ path: "" }] },
      ],
      retired: [],
    };
    assert.throws(
      () => verifyPagesDist({ publicDir: v3PublicDir, distDir: v3DistDir, manifest: v3PromotedManifest }),
      /locales\/en-GB\/translation\.json/,
    );
    cpSync(v3PublicDir, v3DistDir, { recursive: true });
    assert.doesNotThrow(() =>
      verifyPagesDist({ publicDir: v3PublicDir, distDir: v3DistDir, manifest: v3PromotedManifest }),
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
