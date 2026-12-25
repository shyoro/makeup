import { test, expect } from '@playwright/test';

// The page is assembled from an ordered sections[] array (parent spec §8):
// order comes from data, and the opening sells nothing.

test('sections render in data order', async ({ page }) => {
  await page.goto('/');
  const scenes = await page
    .locator('[data-scene]')
    .evaluateAll((els) => els.map((el) => el.getAttribute('data-scene')));
  expect(scenes).toEqual(['hero', 'portfolio']);
});

test('hero heading is the first h1 and is the artist name', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('h1').first()).toHaveText('שירי מועלם');
});

test('the page title carries her name', async ({ page }) => {
  await page.goto('/');
  expect(await page.title()).toMatch(/^שירי מועלם · /);
});

test('the browser tab carries her blossom at every size', async ({
  page,
  request,
}) => {
  await page.goto('/');
  const icon = await page.locator('link[rel="icon"]').getAttribute('href');
  const file = await (await request.get(icon!)).body();
  // An icon file, and how many pictures it holds.
  expect([file.readUInt16LE(2), file.readUInt16LE(4)]).toEqual([1, 3]);
  // The browser can draw it.
  const width = await page.evaluate(async (src) => {
    const image = new Image();
    image.src = src;
    await image.decode();
    return image.naturalWidth;
  }, icon!);
  expect(width).toBeGreaterThan(0);
});

test('no call to action in the opening', async ({ page }) => {
  await page.goto('/');
  await expect(
    // The montage's buttons only turn its photos over.
    page.locator(
      '[data-scene="hero"] a, [data-scene="hero"] button:not([data-turn-over])',
    ),
  ).toHaveCount(0);
});

test('on a slow reload part-way down, what is on screen stays', async ({
  page,
}) => {
  await page.goto('/');
  await page.waitForLoadState('load');
  await page
    .locator('[data-words]')
    .nth(1)
    .evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(1500);
  await page.route('**/*.js', async (route) => {
    await new Promise((done) => setTimeout(done, 600));
    await route.continue();
  });
  await page.reload();
  const gone = await page.evaluate(async () => {
    const t0 = performance.now();
    let gone = 0;
    while (performance.now() - t0 < 800) {
      await new Promise(requestAnimationFrame);
      for (const el of document.querySelectorAll('[data-wait]')) {
        const r = el.getBoundingClientRect();
        if (r.top < innerHeight * 0.8 && r.bottom > innerHeight * 0.2) gone++;
      }
    }
    return gone;
  });
  expect(gone).toBe(0);
});
