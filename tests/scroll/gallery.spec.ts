import { test, expect, type Page } from '@playwright/test';

// The gallery: all her photos in a grid, by style, under a bar of style names;
// every photo opens a full-screen carousel that runs through all of them.

const STYLES = 6;
const PHOTOS = 38;

const at = (page: Page) =>
  page.locator('[data-carousel-at]').textContent().then(Number);

/** The index of the slide filling the carousel, measured on screen. */
const onScreen = (page: Page) =>
  page.evaluate(() => {
    const track = document
      .querySelector('[data-carousel-track]')!
      .getBoundingClientRect();
    return [...document.querySelectorAll('[data-carousel-slide]')].findIndex(
      (s) => Math.abs(s.getBoundingClientRect().left - track.left) < 2,
    );
  });

async function open(page: Page, index: number) {
  await page.locator(`[data-open="${index}"]`).click();
  await expect(page.locator('[data-carousel]')).toBeVisible();
  await expect.poll(() => onScreen(page)).toBe(index);
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('load');
});

test('every style has a name, a description and photos, each photo once', async ({
  page,
}) => {
  const styles = page.locator('[data-gallery-style]');
  await expect(styles).toHaveCount(STYLES);
  for (const style of await styles.all()) {
    expect(
      (await style.locator('h3').textContent())?.trim(),
      'name',
    ).toBeTruthy();
    expect(
      (await style.locator('h3 + p').textContent())?.trim(),
      'description',
    ).toBeTruthy();
    expect(await style.locator('[data-open]').count()).toBeGreaterThan(0);
  }
  const refs = await page
    .locator('[data-gallery-item] img')
    .evaluateAll((els) =>
      els.map((el) => new URL((el as HTMLImageElement).src).pathname),
    );
  expect(refs).toHaveLength(PHOTOS);
  expect(new Set(refs).size).toBe(PHOTOS);
  const alts = await page
    .locator('[data-gallery-item] img')
    .evaluateAll((els) => els.map((el) => el.getAttribute('alt')));
  for (const alt of alts) expect(alt).toMatch(/[א-ת]/);
});

test('each grid is full: no holes, level rows, a lead photo', async ({
  page,
}) => {
  const grids = await page.locator('[data-gallery-grid]').evaluateAll((els) =>
    els.map((grid) => {
      const s = getComputedStyle(grid);
      const gap = parseFloat(s.columnGap);
      const cols = s.gridTemplateColumns.split(' ').length;
      const rows = s.gridTemplateRows.split(' ').map(parseFloat);
      const box = grid.getBoundingClientRect();
      const cell = (box.width - (cols - 1) * gap) / cols;
      const items = [...grid.querySelectorAll('[data-gallery-item]')].map(
        (el) => {
          const r = el.querySelector('img')!.getBoundingClientRect();
          return (
            Math.round((r.width + gap) / (cell + gap)) *
            Math.round((r.height + gap) / (rows[0]! + gap))
          );
        },
      );
      return {
        cells: cols * rows.length,
        filled: items.reduce((a, b) => a + b, 0),
        ratio: cell / rows[0]!,
        rows,
        leads: grid.querySelectorAll('[data-gallery-item="lead"]').length,
      };
    }),
  );
  expect(grids).toHaveLength(STYLES);
  for (const g of grids) {
    expect(g.filled).toBe(g.cells);
    expect(Math.abs(g.ratio - 4 / 5)).toBeLessThan(0.01);
    for (const row of g.rows)
      expect(Math.abs(row - g.rows[0]!)).toBeLessThan(1);
    expect(g.leads).toBeGreaterThan(0);
  }
});

test('photos come up as they scroll in', async ({ page }) => {
  const item = page.locator('[data-gallery-item]').first();
  const opacity = () =>
    item.evaluate((el) => Number(getComputedStyle(el).opacity));
  expect(await opacity()).toBe(0);
  await item.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await expect.poll(opacity).toBe(1);
});

test('the bar jumps to a style, clear of its name, and marks it', async ({
  page,
}) => {
  await page
    .locator('[data-gallery]')
    .evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
  const nav = page.locator('[data-gallery-nav]');
  for (const i of [3, STYLES - 1, 0]) {
    const link = nav.locator('a').nth(i);
    await link.click();
    const name = page.locator('[data-gallery-style] h3').nth(i);
    await expect(link).toHaveAttribute('aria-current', 'true');
    await expect(nav.locator('[aria-current]')).toHaveCount(1);
    // Smooth scrolling comes to rest with the name just under the bar.
    await expect
      .poll(async () => {
        const bar = (await nav.boundingBox())!;
        const top = (await name.boundingBox())!.y;
        return top >= bar.y + bar.height && top < bar.y + bar.height + 100;
      })
      .toBe(true);
    // The marked name is in view in the bar, on phones too.
    await expect
      .poll(async () => {
        const b = (await link.boundingBox())!;
        return b.x >= 0 && b.x + b.width <= page.viewportSize()!.width;
      })
      .toBe(true);
  }
});

test('a photo opens full-screen, whole, under its style', async ({ page }) => {
  await open(page, 12);
  expect(await at(page)).toBe(13);
  const name = await page
    .locator('[data-gallery-style]', { has: page.locator('[data-open="12"]') })
    .locator('h3')
    .textContent();
  await expect(page.locator('[data-carousel-style]')).toHaveText(name!.trim());
  const box = (await page.locator('[data-carousel]').boundingBox())!;
  expect(box).toMatchObject({ x: 0, y: 0, ...page.viewportSize()! });
  const img = page.locator('[data-carousel-slide] img').nth(12);
  expect(await img.evaluate((el) => getComputedStyle(el).objectFit)).toBe(
    'contain',
  );
  // The same photo as the one tapped.
  const path = (src: string | null) => new URL(src!).pathname;
  expect(path(await img.getAttribute('src'))).toBe(
    path(await page.locator('[data-open="12"] img').getAttribute('src')),
  );
  // The page behind stays put.
  const y = await page.evaluate(() => scrollY);
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => scrollY)).toBe(y);
});

test('buttons move one photo a tap, also when tapped quickly', async ({
  page,
}) => {
  await open(page, 6);
  const next = page.locator('[data-carousel-go="1"]');
  await next.click();
  await expect.poll(() => onScreen(page)).toBe(7);
  await next.click();
  await next.click();
  await next.click();
  await expect.poll(() => onScreen(page)).toBe(10);
  expect(await at(page)).toBe(11);
  await page.locator('[data-carousel-go="-1"]').click();
  await expect.poll(() => onScreen(page)).toBe(9);
});

test('swiping is the row scrolling: the count and style follow', async ({
  page,
}) => {
  await open(page, 7);
  const before = await page.locator('[data-carousel-style]').textContent();
  // The next photo is to the left, as reading goes.
  await page.locator('[data-carousel-track]').evaluate((el) => {
    el.dispatchEvent(new PointerEvent('pointerdown'));
    el.scrollTo({ left: el.scrollLeft - el.clientWidth, behavior: 'smooth' });
  });
  await expect.poll(() => at(page)).toBe(9);
  expect(await page.locator('[data-carousel-style]').textContent()).not.toBe(
    before,
  );
});

test('it stops at the first and last photo', async ({ page }) => {
  const previous = page.locator('[data-carousel-go="-1"]');
  const next = page.locator('[data-carousel-go="1"]');
  await open(page, 0);
  await expect(previous).toHaveAttribute('aria-disabled', 'true');
  await expect(next).toHaveAttribute('aria-disabled', 'false');
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(400);
  expect(await onScreen(page)).toBe(0);
  await page.locator('[data-carousel-close]').click();
  await open(page, PHOTOS - 1);
  await expect(next).toHaveAttribute('aria-disabled', 'true');
});

test('the keyboard moves, closes and goes back to the photo', async ({
  page,
}) => {
  await page.locator('[data-open="2"]').focus();
  await page.keyboard.press('Enter');
  await expect.poll(() => onScreen(page)).toBe(2);
  const y = await page.evaluate(() => scrollY);
  await page.keyboard.press('ArrowLeft');
  await expect.poll(() => onScreen(page)).toBe(3);
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => onScreen(page)).toBe(2);
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-carousel]')).toBeHidden();
  await expect(page.locator('[data-open="2"]')).toBeFocused();
  // Where she was, give or take the photo settling as it scrolled in.
  expect(Math.abs((await page.evaluate(() => scrollY)) - y)).toBeLessThan(25);
  // The page scrolls again.
  await expect
    .poll(() =>
      page.evaluate(() => getComputedStyle(document.documentElement).overflow),
    )
    .not.toBe('hidden');
});

test('turning the phone keeps the same photo', async ({ page }) => {
  await open(page, 20);
  const { width, height } = page.viewportSize()!;
  await page.setViewportSize({ width: height, height: width });
  await page.waitForTimeout(500);
  expect(await onScreen(page)).toBe(20);
  expect(await at(page)).toBe(21);
});

test('controls are big enough to tap', async ({ page }) => {
  for (const a of await page.locator('[data-gallery-nav] a').all())
    expect((await a.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await open(page, 0);
  for (const b of await page.locator('[data-carousel] button').all()) {
    const box = (await b.boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
  }
});

// iOS Safari scrolls the page behind a dialog whatever the overflow, and zooms
// on two quick taps; only touch-action stops both.
test('the carousel allows sideways drags only', async ({ page }) => {
  await open(page, 0);
  for (const part of ['[data-carousel]', '[data-carousel-track]'])
    expect(
      await page
        .locator(part)
        .evaluate((el) => getComputedStyle(el).touchAction),
    ).toBe('pan-x pinch-zoom');
});

test('Tab goes on from the last photo to the ways to book', async ({
  page,
}) => {
  await page.locator(`[data-open="${PHOTOS - 1}"]`).focus();
  await page.keyboard.press('Tab');
  await expect(page.locator('[data-closing] > a')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('[data-closing] [data-phone]')).toBeFocused();
});

test.describe('on sharp screens', () => {
  test.use({ deviceScaleFactor: 3 });

  test('carousel photos are as large as fits, whole', async ({ page }) => {
    // A square, a tall and a wide one, all smaller than a sharp screen asks for.
    for (const index of [0, 9, 11]) {
      await open(page, index);
      const slide = page.locator('[data-carousel-slide]').nth(index);
      const { box, room } = await slide.evaluate((el) => {
        const media = el.querySelector('[data-media]')!;
        const img = el.querySelector('img')!.getBoundingClientRect();
        const r = media.getBoundingClientRect();
        return {
          box: { width: img.width, height: img.height },
          room: { width: r.width, height: r.height },
        };
      });
      expect(box.width).toBeLessThanOrEqual(room.width + 1);
      expect(box.height).toBeLessThanOrEqual(room.height + 1);
      expect(
        Math.min(
          Math.abs(box.width - room.width),
          Math.abs(box.height - room.height),
        ),
      ).toBeLessThan(1.5);
      await page.locator('[data-carousel-close]').click();
    }
  });
});
