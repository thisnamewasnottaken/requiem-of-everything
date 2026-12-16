import { expect, test, type Page } from "@playwright/test";

type HazeWindow = typeof window & { hazeDraws: number };

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const state = window as HazeWindow;
    state.hazeDraws = 0;
    const draw = WebGLRenderingContext.prototype.drawArrays;
    WebGLRenderingContext.prototype.drawArrays = function (...args: Parameters<typeof draw>) {
      if (this.canvas instanceof HTMLCanvasElement && this.canvas.id === "haze") state.hazeDraws++;
      draw.apply(this, args);
    };
  });
});

const draws = (page: Page) => page.evaluate(() => (window as HazeWindow).hazeDraws);

async function waitForFrames(page: Page) {
  await page.evaluate(async () => {
    for (let i = 0; i < 8; i++) await new Promise(requestAnimationFrame);
  });
}

function hazePixels(page: Page) {
  return page.locator("#haze").evaluate((canvas: HTMLCanvasElement) => {
    const gl = canvas.getContext("webgl")!;
    const pixel = new Uint8Array(4);
    gl.readPixels(Math.floor(canvas.width / 2), Math.floor(canvas.height / 2), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    return Array.from(pixel);
  });
}

async function expectStaticHaze(page: Page, count: number) {
  await expect.poll(() => draws(page)).toBe(count);
  const pixel = await hazePixels(page);
  expect(pixel[0]).toBeGreaterThan(8);
  await waitForFrames(page);
  expect(await draws(page)).toBe(count);
  expect(await hazePixels(page)).toEqual(pixel);
}

for (const [device, viewport, hasTouch] of [
  ["desktop", { width: 1440, height: 900 }, false],
  ["tablet", { width: 1024, height: 768 }, true],
  ["phone", { width: 740, height: 390 }, true],
] as const) {
  test.describe(device, () => {
    test.use({ viewport, hasTouch });

    test("keeps a visible static haze and redraws once on resize", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("terms.html?lang=en-GB");
      await expectStaticHaze(page, 1);
      await page.setViewportSize({ width: viewport.width - 40, height: viewport.height - 20 });
      await expectStaticHaze(page, 2);
      await expect(page.locator("#haze")).toHaveAttribute("width", String((viewport.width - 40) / 2));
      await expect(page.locator("#haze")).toHaveAttribute("height", String((viewport.height - 20) / 2));
    });
  });
}

test("keeps default haze motion but stops drawing after a live reduced-motion change", async ({ page }) => {
  await page.goto("terms.html?lang=en-GB");
  await expect.poll(() => draws(page)).toBeGreaterThan(1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await waitForFrames(page);
  await expectStaticHaze(page, await draws(page));
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const frozenDraws = await draws(page);
  await expect.poll(() => draws(page)).toBeGreaterThan(frozenDraws);
});

test("repaints static haze on display density change and WebGL context restoration", async ({ page, context }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("terms.html?lang=en-GB");
  await expectStaticHaze(page, 1);
  const cdp = await context.newCDPSession(page);
  // Zero leaves the viewport size alone so Chromium delivers the resolution media query change.
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 0, height: 0, mobile: false, deviceScaleFactor: 2 });
  expect(await page.evaluate(() => ({ width: innerWidth, height: innerHeight, dpr: devicePixelRatio })))
    .toEqual({ ...page.viewportSize(), dpr: 2 });
  await expectStaticHaze(page, 2);

  await page.locator("#haze").evaluate(async (canvas: HTMLCanvasElement) => {
    const extension = canvas.getContext("webgl")!.getExtension("WEBGL_lose_context");
    if (!extension) throw new Error("WEBGL_lose_context is unavailable");
    const lost = new Promise(resolve => canvas.addEventListener("webglcontextlost", resolve, { once: true }));
    extension.loseContext();
    await lost;
    const restored = new Promise(resolve => canvas.addEventListener("webglcontextrestored", resolve, { once: true }));
    await new Promise(requestAnimationFrame);
    extension.restoreContext();
    await restored;
  });
  await expectStaticHaze(page, 3);
});
