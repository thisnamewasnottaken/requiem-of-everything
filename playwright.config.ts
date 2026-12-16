import { defineConfig } from "@playwright/test";

const basePath = "/requiem-of-everything/";
const origin = "http://127.0.0.1:4173";
const previewCommand = process.env.SKIP_PLAYWRIGHT_BUILD
  ? "npm run preview -- --host 127.0.0.1 --port 4173 --strictPort"
  : "npm run build && npm run preview -- --host 127.0.0.1 --port 4173 --strictPort";

export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  use: {
    baseURL: `${origin}${basePath}`,
    viewport: { width: 1440, height: 900 },
    launchOptions: {
      executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
      args: ["--enable-unsafe-swiftshader"],
    },
  },
  webServer: {
    command: previewCommand,
    env: { VITE_BASE_PATH: basePath },
    url: `${origin}${basePath}`,
    stdout: "pipe",
  },
});
