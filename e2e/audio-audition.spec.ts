import { expect, test, type Page } from "@playwright/test";
import { createServer } from "vite";
import type { AddressInfo } from "node:net";

const audition = "samples/audition/";
const isSample = (url: string) => url.endsWith(".mp3");

test("Vite dev serves the audition directory under the project base path", async ({ request }) => {
  const base = "/requiem-of-everything/";
  const server = await createServer({ base, server: { host: "127.0.0.1", port: 0, hmr: false } });
  try {
    await server.listen();
    const { port } = server.httpServer!.address() as AddressInfo;
    const response = await request.get(`http://127.0.0.1:${port}${base}${audition}?from=dev`);
    expect(response.status()).toBe(200);
    expect(await response.text()).toContain("Play Steinway B");
  } finally {
    await server.close();
  }
});

async function monitorAudio(page: Page) {
  await page.addInitScript(() => {
    const connect = AudioNode.prototype.connect;
    let analyser: AnalyserNode | undefined;
    let frames: Float32Array<ArrayBuffer>;
    AudioNode.prototype.connect = function (destination: AudioNode | AudioParam, ...args: number[]) {
      if (destination === this.context.destination) {
        if (!analyser) {
          analyser = this.context.createAnalyser();
          analyser.fftSize = 256;
          frames = new Float32Array(analyser.fftSize);
          Reflect.apply(connect, analyser, [destination]);
        }
        destination = analyser;
      }
      return Reflect.apply(connect, this, [destination, ...args]);
    };
    Object.assign(window, {
      isAudible: () => {
        if (!analyser) return false;
        analyser.getFloatTimeDomainData(frames);
        return frames.some(value => Math.abs(value) > .0005);
      },
    });
  });
}

function audible(page: Page) {
  return page.evaluate(() => (window as Window & { isAudible(): boolean }).isAudible());
}

test("loads only the selected side, plays real audio, stops, and reuses decoded samples", async ({ page }) => {
  await monitorAudio(page);
  const requests: string[] = [];
  page.on("request", request => {
    if (isSample(request.url())) requests.push(new URL(request.url()).pathname);
  });
  await page.goto(audition, { waitUntil: "networkidle" });
  expect(requests).toEqual([]);
  expect(await audible(page)).toBe(false);

  const stop = page.getByRole("button", { name: "Stop", exact: true });
  const status = page.getByRole("status");
  const sides = [
    ["Play current upright", "/samples/piano/"],
    ["Play Steinway B", "/samples/audition/media/steinway-"],
    ["Play current (rights unresolved)", "/samples/choir/"],
    ["Play VocalSet SATB ah", "/samples/audition/media/choir-"],
  ];
  for (const [name, prefix] of sides) {
    const before = requests.length;
    const button = page.getByRole("button", { name });
    await button.focus();
    await page.keyboard.press("Enter");
    await expect(status).toContainText("Playing:");
    await expect.poll(() => audible(page), { intervals: [25, 50] }).toBe(true);
    expect(requests.slice(before)).toHaveLength(4);
    expect(requests.slice(before).every(url => url.includes(prefix))).toBe(true);
    await stop.click();
    await expect(status).toHaveText("Stopped.");
    await expect.poll(() => audible(page)).toBe(false);
  }

  await page.getByRole("button", { name: "Play Steinway B" }).click();
  await expect.poll(() => audible(page), { intervals: [25, 50] }).toBe(true);
  expect(requests).toHaveLength(16);
});

test("switching and stopping while loading do not schedule stale audio", async ({ page }) => {
  await monitorAudio(page);
  let unblock!: () => void;
  const blocked = new Promise<void>(resolve => { unblock = resolve; });
  await page.route("**/media/steinway-*.mp3", async route => {
    await blocked;
    await route.continue();
  });
  await page.goto(audition);
  const candidate = page.getByRole("button", { name: "Play Steinway B" });
  const status = page.getByRole("status");
  await candidate.click();
  await expect(status).toContainText("Loading:");
  await page.getByRole("button", { name: "Play VocalSet SATB ah" }).click();
  await expect(status).toContainText("Playing: B · Play VocalSet SATB ah");
  await expect.poll(() => audible(page), { intervals: [25, 50] }).toBe(true);
  await page.getByRole("button", { name: "Stop", exact: true }).click();
  const completed = page.waitForResponse("**/media/steinway-64.mp3");
  unblock();
  await completed;
  await page.waitForLoadState("networkidle");
  await expect(status).toHaveText("Stopped.");
  expect(await audible(page)).toBe(false);
});

test("reports a broken sample without resuming audio and can retry", async ({ page }) => {
  await monitorAudio(page);
  const failed = "**/media/choir-t.mp3";
  await page.route(failed, route => route.fulfill({ status: 503 }));
  await page.goto(audition);
  const button = page.getByRole("button", { name: "Play VocalSet SATB ah" });
  await button.click();
  await expect(page.getByRole("status")).toHaveText("Audio could not play. Try again.");
  expect(await audible(page)).toBe(false);
  await page.unroute(failed);
  await button.click();
  await expect.poll(() => audible(page), { intervals: [25, 50] }).toBe(true);
});

for (const viewport of [{ width: 820, height: 1180 }, { width: 375, height: 667 }]) {
  test.describe(`${viewport.width}px touch layout`, () => {
    test.use({ viewport, hasTouch: true });
    test("plays and stops with wrapping, reachable controls", async ({ page }) => {
      await monitorAudio(page);
      await page.goto(audition);
      for (const button of await page.getByRole("button").all()) {
        const box = await button.boundingBox();
        expect(box).not.toBeNull();
        expect(box!.height).toBeGreaterThanOrEqual(44);
        expect(box!.x).toBeGreaterThanOrEqual(0);
        expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width);
      }
      await page.getByRole("button", { name: "Play Steinway B" }).tap();
      await expect.poll(() => audible(page), { intervals: [25, 50] }).toBe(true);
      await page.getByRole("button", { name: "Stop", exact: true }).tap();
      await expect.poll(() => audible(page)).toBe(false);
    });
  });
}
