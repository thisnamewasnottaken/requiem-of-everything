import { expect, test } from "@playwright/test";

for (const [width, height] of [[1440, 900], [1024, 768], [568, 320]]) {
  test(`finds the new Irish corpus through the Hall and River at ${width}×${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.addInitScript(() => localStorage.setItem("roe-sound", "off"));
    await page.goto("hall.html?lang=es-ES#composer=charles-villiers-stanford");
    const card = page.locator("#card");
    await expect(card.getByRole("heading", { name: "Charles Villiers Stanford" })).toBeVisible();
    await expect(card).toContainText("Irlandés");
    await expect(card.getByText("Réquiem", { exact: true })).toBeVisible();
    await expect(card.locator("li [data-roe-key]")).toHaveCount(0);

    const lifeLink = card.locator('a[href="river.html#focus=charles-villiers-stanford"]');
    await lifeLink.tap();
    await expect(page.locator("#lName")).toHaveText("Charles Villiers Stanford");
    await expect(page.locator("#lBio")).toContainText("Nacido en Dublín");
    await expect(page.locator("#lListen")).toBeHidden();

    await page.keyboard.press("/");
    const find = page.locator("#find");
    await expect(find).toBeFocused();
    await find.fill("Ina Boyle");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(page.locator("#life")).toBeFocused();
    await expect(page.locator("#lName")).toHaveText("Ina Boyle");
  });
}

test.use({ hasTouch: true });

test("the River finds O’Carolan with curly and straight apostrophes", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("roe-sound", "off"));
  await page.goto("river.html");
  await page.keyboard.press("/");
  const find = page.locator("#find");
  const result = page.getByRole("option", { name: /Carolan/ });
  await find.fill("O’Carolan");
  await expect(result).toBeVisible();
  await find.fill("O'Carolan");
  await expect(result).toBeVisible();
});

test("switching to an unlinked River composer clears the previous recording", async ({ page }) => {
  await page.route("https://open.spotify.com/embed/**", route => route.fulfill({ body: "Spotify player" }));
  await page.addInitScript(() => localStorage.setItem("roe-sound", "off"));
  await page.goto("river.html#focus=johann-sebastian-bach");
  const listen = page.locator("#lListen");
  const player = page.locator("#lPlayer iframe");
  await expect(page.locator("#lName")).toHaveText("Johann Sebastian Bach");
  await listen.click();
  await expect(player).toHaveAttribute("title", /Toccata and Fugue/);

  await page.keyboard.press("/");
  const find = page.locator("#find");
  await find.fill("Stanford");
  await find.press("ArrowDown");
  await find.press("Enter");
  await expect(page.locator("#lName")).toHaveText("Charles Villiers Stanford");
  await expect(listen).toBeHidden();
  await expect(player).toHaveCount(0);
});

test("the Hall lists new Requiems and retains existing listeners", async ({ page }) => {
  await page.goto("hall.html#composer=igor-stravinsky");
  const card = page.locator("#card");
  await expect(card.getByText("Requiem Canticles")).toBeVisible();
  await expect(card.locator('[data-roe-key="stravinsky-firebird"]')).toBeVisible();

  await page.locator("#fComposer").selectOption("wolfgang-amadeus-mozart");
  await expect(card.locator('[data-roe-key="mozart-requiem"]')).toBeVisible();
  await expect(card.locator('[data-roe-key="mozart-magic-flute"]')).toBeVisible();
});
