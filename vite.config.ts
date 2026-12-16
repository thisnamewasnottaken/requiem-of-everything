import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { cpSync, existsSync, readFileSync, statSync } from "node:fs";
import path from "path";
import {
  getStaticDirCopies,
  getViteBuildInputs,
  loadVersionsManifest,
} from "./.github/scripts/versions-manifest.mjs";
import { copyRuntimePublicAssets } from "./.github/scripts/pages-dist.mjs";

// VITE_BASE_PATH lets you configure the deployment sub-path.
// GitHub Pages repos: set VITE_BASE_PATH=/repo-name/ in your CI environment.
// Root domain deployments (e.g. username.github.io): leave unset (defaults to "/").
const base = process.env.VITE_BASE_PATH ?? "/";
const manifest = loadVersionsManifest({ rootDir: import.meta.dirname, checkFiles: true });
const viteInputs = getViteBuildInputs(manifest, import.meta.dirname);
const staticDirCopies = getStaticDirCopies(manifest, import.meta.dirname).sort(
  (a, b) => b.outSubdir.length - a.outSubdir.length,
);
const hasPublicStaticVersion = manifest.versions.some((version) => version.build.type === "public-static");
const staticVersionRoutes = manifest.versions
  .filter((version) => version.build.type === "public-static" || version.build.type === "static-dir")
  .map((version) => version.route.replace(/^\/+/, ""));

const mimeTypes: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".mp3": "audio/mpeg",
  ".ogg": "audio/ogg",
};

export default defineConfig({
  base,
  appType: "mpa",
  plugins: [
    react(),
    {
      name: "package-static-versions",
      configureServer(server) {
        const root = server.config.base;
        const directoryIndexes = new Set([
          root,
          `${root}v2/`,
          ...staticVersionRoutes.map((route) => `${root}${route}`),
        ]);
        server.middlewares.use((req, res, next) => {
          const url = req.url ?? "";
          const pathname = url.split("?", 1)[0];
          if (directoryIndexes.has(pathname)) {
            req.url = `${pathname}index.html${url.slice(pathname.length)}`;
          }
          const resolvedPath = (req.url ?? "").split("?", 1)[0];
          for (const copy of staticDirCopies) {
            const prefix = copy.outSubdir ? `${root}${copy.outSubdir}/` : root;
            if (resolvedPath.startsWith(prefix)) {
              const rel = resolvedPath.slice(prefix.length) || "index.html";
              const candidate = path.resolve(copy.sourceDir, rel);
              if (
                (candidate === copy.sourceDir || candidate.startsWith(`${copy.sourceDir}${path.sep}`))
                && existsSync(candidate)
                && statSync(candidate).isFile()
              ) {
                const ext = path.extname(candidate).toLowerCase();
                res.setHeader("Content-Type", mimeTypes[ext] ?? "application/octet-stream");
                res.end(readFileSync(candidate));
                return;
              }
            }
          }
          next();
        });
      },
    },
    {
      name: "package-static-versions-build",
      apply: "build",
      closeBundle() {
        const distDir = path.resolve(import.meta.dirname, "dist");
        for (const copy of staticDirCopies) {
          const target = copy.outSubdir ? path.join(distDir, copy.outSubdir) : distDir;
          cpSync(copy.sourceDir, target, { recursive: true });
        }
      },
    },
    {
      name: "copy-runtime-public-assets",
      apply: "build",
      writeBundle(options) {
        if (!hasPublicStaticVersion) return;
        const outDir = options.dir ?? path.resolve(import.meta.dirname, "dist");
        copyRuntimePublicAssets(path.resolve(import.meta.dirname, "public"), outDir);
      },
    },
  ],
  build: {
    copyPublicDir: false,
    rollupOptions: {
      input: viteInputs,
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  server: {
    port: 5173,
    // Proxy for development against a local AI service.
    // API key authentication should be added here (server-side), never in client code.
    proxy: {
      "/api/ai": {
        target: process.env.VITE_AI_SERVICE_URL || "http://localhost:3001",
        changeOrigin: true,
      },
    },
  },
});
