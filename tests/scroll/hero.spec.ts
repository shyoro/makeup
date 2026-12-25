import { test, expect } from '@playwright/test';

// The opening is her name and a few warm lines, then a montage of her photos,
// each a card that turns over to what the bride says.

test('the opening is a montage of her photos, without the painting', async ({
  page,
}) => {
  await page.goto('/');
  const hero = page.locator('[data-scene="hero"]');
  expect(
    await hero.locator('[data-photo]:visible').count(),
  ).toBeGreaterThanOrEqual(6);
  for (const alt of await hero
    .locator('img')
    .evaluateAll((els) => els.map((el) => el.getAttribute('alt'))))
    expect(alt?.trim()).toBeTruthy();
  await expect(hero.locator('[data-wipe], [data-flowers]')).toHaveCount(0);
});

test('every montage photo has one of the locked shapes', async ({ page }) => {
  await page.goto('/');
  // Before anything turns over, no words lie on the photos.
  for (const back of await page.locator('[data-back]').all())
    await expect(back).toBeHidden();
  const ratios = await page
    .locator('[data-photo]:visible [data-media]')
    .evaluateAll((els) =>
      els.map((el) => {
        const {
          offsetWidth: w,
          offsetHeight: h,
          parentElement,
        } = el as HTMLElement & { parentElement: HTMLElement };
        // It fills its slot, so neighbours sit where the layout puts them.
        return { ratio: w / h, spare: parentElement.offsetHeight - h };
      }),
    );
  for (const { ratio, spare } of ratios) {
    expect(Math.min(Math.abs(ratio - 4 / 5), Math.abs(ratio - 1))).toBeLessThan(
      0.02,
    );
    expect(Math.abs(spare)).toBeLessThanOrEqual(2);
  }
});

test('nothing in the montage lies over a face', async ({ page }) => {
  const sizes = [page.viewportSize()!];
  if (sizes[0]!.width < 768) sizes.push({ width: 320, height: 640 });
  for (const size of sizes) {
    await page.setViewportSize(size);
    await page.goto('/');
    await page.waitForLoadState('load');
    await page.waitForTimeout(1800);
    const { covered, outside } = await page.evaluate(() => {
      const pieces = [...document.querySelectorAll('[data-photo]')].filter(
        (el) => el.checkVisibility(),
      );
      const covered: string[] = [];
      for (const photo of pieces) {
        const img = photo.querySelector('img')!;
        const r = img.getBoundingClientRect();
        // The CDN crops around the focal point; what is left of it is close to
        // the point itself. A face reaches some way around it.
        const [fx, fy] = getComputedStyle(img)
          .objectPosition.split(' ')
          .map((v) => parseFloat(v) / 100) as [number, number];
        const x = r.left + r.width * fx;
        const y = r.top + r.height * fy;
        const reach = r.width * 0.15;
        for (const other of pieces) {
          if (other === photo) continue;
          const o = other.getBoundingClientRect();
          const later = Boolean(
            photo.compareDocumentPosition(other) &
            Node.DOCUMENT_POSITION_FOLLOWING,
          );
          if (
            later &&
            o.left < x + reach &&
            o.right > x - reach &&
            o.top < y + reach &&
            o.bottom > y - reach
          )
            covered.push(img.alt);
        }
      }
      return {
        covered,
        outside: pieces.filter((el) => {
          const r = el.getBoundingClientRect();
          return r.left < 0 || r.right > innerWidth;
        }).length,
      };
    });
    expect(covered, `${size.width} wide`).toEqual([]);
    expect(outside).toBe(0);
  }
});

test('a face shows on the first screen, phone toolbars and all', async ({
  page,
}) => {
  const size = page.viewportSize()!;
  if (size.width < 768) await page.setViewportSize({ width: 390, height: 664 });
  await page.goto('/');
  const lead = await page.locator('[data-photo="1"]').boundingBox();
  expect(lead!.y + lead!.height * 0.5).toBeLessThan(
    page.viewportSize()!.height,
  );
});

test('a photo turns over to a quote and a name, one at a time', async ({
  page,
}) => {
  const sizes = [page.viewportSize()!];
  if (sizes[0]!.width < 768)
    sizes.push({ width: 320, height: 640 }, { width: 430, height: 932 });
  if (sizes[0]!.width > 1280) sizes.push({ width: 1280, height: 800 });
  for (const size of sizes) {
    await page.setViewportSize(size);
    await page.goto('/');
    await page.waitForLoadState('load');
    await page.waitForTimeout(1300);
    const buttons = page.locator('[data-turn-over]:visible');
    const count = await buttons.count();
    expect(count).toBe(await page.locator('[data-photo]:visible').count());
    const said = new Set<string>();
    for (let i = 0; i < count; i++) {
      const card = page.locator('[data-photo]:visible').nth(i);
      await buttons.nth(i).focus();
      await page.keyboard.press('Enter');
      await page.waitForTimeout(750);
      await expect(page.locator('[data-turned]')).toHaveCount(1);
      await expect(buttons.nth(i)).toHaveAttribute('aria-expanded', 'true');
      const back = await card.locator('[data-back] figure').evaluate((el) => {
        const r = el.getBoundingClientRect();
        const x = r.left + r.width / 2;
        const y = r.top + r.height / 2;
        const slot = el.closest('[data-photo]')!;
        const words = el.querySelector('blockquote')!.getBoundingClientRect();
        const name = el.querySelector('figcaption')!.getBoundingClientRect();
        return {
          text: el.textContent.replace(/\s+/g, ' ').trim(),
          name: el.querySelector('figcaption')!.textContent.trim(),
          size: parseFloat(
            getComputedStyle(el.querySelector('blockquote')!).fontSize,
          ),
          inside:
            words.top >= r.top &&
            name.bottom <= r.bottom &&
            words.left >= r.left &&
            words.right <= r.right,
          onPage: r.left >= 0 && r.right <= innerWidth,
          onTop:
            document.elementFromPoint(x, y)?.closest('[data-photo]') === slot,
        };
      });
      const at = `card ${i + 1}, ${size.width} wide`;
      expect(back.inside, at).toBe(true);
      expect(back.onPage, at).toBe(true);
      expect(back.onTop, at).toBe(true);
      expect(back.size, at).toBeGreaterThanOrEqual(14);
      expect(back.name, at).toMatch(/^[א-ת ]+$/);
      said.add(back.text);
    }
    expect(said.size).toBe(count);
  }
});

test('a tap turns a photo over, a second one or Escape turns it back', async ({
  page,
}) => {
  await page.goto('/');
  await page.waitForTimeout(1300);
  const back = page.locator('[data-photo="1"] [data-back]');
  const box = (await page.locator('[data-photo="1"]').boundingBox())!;
  const tap = () => page.mouse.click(box.x + box.width / 2, box.y + 60);
  await tap();
  await expect(back).toBeVisible();
  await tap();
  await expect(back).toBeHidden();
  await tap();
  await expect(back).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(back).toBeHidden();
});

for (const [name, options] of [
  ['reduced motion', { reducedMotion: 'reduce' }],
  ['JavaScript disabled', { javaScriptEnabled: false }],
] as const)
  test(`the whole montage shows with ${name}`, async ({ browser }) => {
    const context = await browser.newContext(options);
    const page = await context.newPage();
    await page.goto('/');
    await page.waitForTimeout(1800);
    const opacities = await page
      .locator('[data-photo]')
      .evaluateAll((els) => els.map((el) => getComputedStyle(el).opacity));
    expect(opacities.length).toBeGreaterThan(0);
    for (const o of opacities) expect(o).toBe('1');
    await context.close();
  });

test('the first photo is fetched first, and a card is only in 3D while it turns', async ({
  page,
}) => {
  await page.goto('/');
  await page.waitForTimeout(1300);
  await expect(page.locator('img[fetchpriority="high"]')).toHaveCount(1);
  await expect(page.locator('[data-photo="1"] img')).toHaveAttribute(
    'fetchpriority',
    'high',
  );
  await expect(page.locator('[data-live]')).toHaveCount(0);
  const button = page.locator('[data-photo="1"] [data-turn-over]');
  await button.click();
  await expect(page.locator('[data-live]')).toHaveCount(1);
  await button.click();
  await expect(page.locator('[data-live]')).toHaveCount(0);
});

test('quick taps never show the back of a card mirrored', async ({ page }) => {
  await page.goto('/');
  await page.waitForTimeout(1300);
  // Open, close, open, close: while it is still turning, it stays in 3D.
  const flat = await page.evaluate(async () => {
    const card = document.querySelector('[data-photo="1"]')!;
    const button = card.querySelector<HTMLElement>('[data-turn-over]')!;
    const turning = card.querySelector('[data-card]')!;
    const t0 = performance.now();
    const clicks = [0, 150, 300, 800];
    let bad = 0;
    while (performance.now() - t0 < 1900) {
      if (performance.now() - t0 >= (clicks[0] ?? Infinity)) {
        clicks.shift();
        button.click();
      }
      await new Promise(requestAnimationFrame);
      const { rotate } = getComputedStyle(turning);
      const angle = rotate === 'none' ? 0 : parseFloat(rotate.replace('y', ''));
      if (angle > 2 && !card.hasAttribute('data-live')) bad++;
    }
    return bad;
  });
  expect(flat).toBe(0);
  await expect(page.locator('[data-live]')).toHaveCount(0);
});
