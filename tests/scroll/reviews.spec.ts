import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';

// Reviews in a section of their own; the opening's are in hero.spec.ts. The
// test build shows the placeholder ones (playwright.config.ts); they must never
// reach the live site.

test('the section says its reviews are placeholders, each under a name', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('[data-sample-note]')).toBeVisible();
  const names = await page
    .locator('[data-review] figcaption')
    .evaluateAll((els) => els.map((el) => el.textContent.trim()));
  expect(names.length).toBeGreaterThanOrEqual(4);
  for (const name of names) expect(name).toMatch(/^[א-ת ]+$/);
  expect(new Set(names).size).toBe(names.length);
});

test('a deploy builds without placeholder reviews', () => {
  const { scripts } = JSON.parse(readFileSync('package.json', 'utf8')) as {
    scripts: Record<string, string>;
  };
  // Set to nothing, which also beats a value left in .env.
  expect(scripts.deploy).toMatch(/^PUBLIC_SAMPLE_REVIEWS= npm run build/);
});

test('reviews come after the steps and before the way to book', async ({
  page,
}) => {
  await page.goto('/');
  const order = await page
    .locator('[data-gallery], [data-steps], [data-reviews], [data-closing]')
    .evaluateAll((els) =>
      els.map((el) => Object.keys((el as HTMLElement).dataset)[0]),
    );
  expect(order).toEqual(['gallery', 'steps', 'reviews', 'closing']);
});

test('each review is a plain card with soft corners, between quotation marks', async ({
  page,
}) => {
  await page.goto('/');
  const cards = await page.locator('[data-review]').evaluateAll((els) =>
    els.map((el) => {
      const box = el.getBoundingClientRect();
      const quote = el.querySelector('blockquote')!.getBoundingClientRect();
      const [open, close] = ['open', 'close'].map((which) =>
        el.querySelector(`[data-quote-mark=${which}]`)!.getBoundingClientRect(),
      ) as [DOMRect, DOMRect];
      return {
        fill: getComputedStyle(el).backgroundColor,
        picture: getComputedStyle(el).backgroundImage,
        corner: parseFloat(getComputedStyle(el).borderStartStartRadius),
        width: box.width,
        inside: quote.left >= box.left && quote.right <= box.right,
        // Opening at the right, as Hebrew reads; closing at the left.
        around:
          open.bottom <= quote.top &&
          close.top >= quote.bottom &&
          open.left > close.right,
        size: open.width / parseFloat(getComputedStyle(el).fontSize),
      };
    }),
  );
  expect(cards.length).toBeGreaterThanOrEqual(6);
  // One plain colour for all of them.
  expect(new Set(cards.map((c) => c.fill)).size).toBe(1);
  for (const c of cards) {
    expect(c.inside).toBe(true);
    expect(c.around).toBe(true);
    expect(c.picture).toBe('none');
    expect(c.corner).toBeGreaterThanOrEqual(12);
    expect(c.size).toBeGreaterThanOrEqual(3);
  }
});

test('the cards never overlap, and sit unevenly side by side', async ({
  page,
}) => {
  await page.goto('/');
  const boxes = await page
    .locator('[data-review]')
    .evaluateAll((els) =>
      els.map((el) => el.getBoundingClientRect().toJSON() as DOMRect),
    );
  for (const [i, a] of boxes.entries())
    for (const b of boxes.slice(i + 1))
      expect(
        a.right <= b.left ||
          b.right <= a.left ||
          a.bottom <= b.top ||
          b.bottom <= a.top,
      ).toBe(true);
  if (page.viewportSize()!.width >= 768)
    expect(boxes[0]!.top).not.toBe(boxes[1]!.top);
});

test('the steps are a numbered list of three', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-steps] ol > li h3')).toHaveText([
    'מתחילות להכיר',
    'בונות את המראה שלך',
    'מתרגשות',
  ]);
});
