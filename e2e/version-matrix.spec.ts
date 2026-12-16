import { expect, test } from "@playwright/test";
import {
  expectsRotatePrompt,
  loadVersionsManifest,
  resolveVersionRouteUrl,
} from "../.github/scripts/versions-manifest.mjs";

const manifest = loadVersionsManifest({ checkFiles: true });

for (const version of manifest.versions) {
  test.describe(`version ${version.id} (${version.status}: ${version.route})`, () => {
    for (const formFactor of manifest.formFactors) {
      test.describe(`${formFactor.label} (${formFactor.viewport.width}×${formFactor.viewport.height})`, () => {
        test.use({
          viewport: formFactor.viewport,
          hasTouch: formFactor.hasTouch,
        });

        test(`loads all registered routes cleanly`, async ({ page, baseURL }) => {
          const origin = new URL(baseURL!).origin;
          const pageErrors: string[] = [];
          const failedSameOriginRequests: string[] = [];

          page.on("pageerror", (error) => {
            pageErrors.push(error.message);
          });
          page.on("response", (response) => {
            if (response.url().startsWith(origin) && response.status() >= 400) {
              failedSameOriginRequests.push(`${response.status()} ${response.url()}`);
            }
          });

          await page.addInitScript(() => {
            localStorage.setItem("reqe_tour_dismissed", "true");
            localStorage.setItem("roe-sound", "off");
          });

          const rotatePromptExpected = expectsRotatePrompt(version, formFactor);

          for (const route of version.routes) {
            const targetUrl = resolveVersionRouteUrl(version, route.path);
            await page.goto(targetUrl, { waitUntil: "domcontentloaded" });

            if (rotatePromptExpected) {
              await expect
                .poll(
                  () =>
                    page.locator("body").evaluate((body) => getComputedStyle(body, "::after").content),
                  { timeout: 15_000 },
                )
                .toContain(version.portraitBehavior.text);
              continue;
            }

            const ready = page.locator(route.readySelector).first();
            await expect(ready).toBeVisible({ timeout: 15_000 });
            if (route.readyText) {
              await expect(ready).toContainText(route.readyText);
            }

            const interactiveCount = await page
              .locator('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex="0"]')
              .count();
            expect(interactiveCount, `${version.id}/${route.path} should expose interactive controls`).toBeGreaterThan(0);
          }

          expect(pageErrors, `Uncaught page errors in ${version.id} (${formFactor.id})`).toEqual([]);
          expect(
            failedSameOriginRequests,
            `Failed same-origin requests in ${version.id} (${formFactor.id})`,
          ).toEqual([]);
        });
      });
    }
  });
}
