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

test('the first review is set larger than the rest', async ({ page }) => {
  await page.goto('/');
  const sizes = await page
    .locator('[data-review] blockquote')
    .evaluateAll((els) =>
      els.map((el) => parseFloat(getComputedStyle(el).fontSize)),
    );
  expect(sizes.length).toBeGreaterThan(1);
  for (const s of sizes.slice(1)) expect(sizes[0]! / s).toBeGreaterThan(1.2);
});

test('the steps are a numbered list of three', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-steps] ol > li h3')).toHaveText([
    'מתחילות להכיר',
    'בונות את המראה שלך',
    'מתרגשות',
  ]);
});
