import { test, expect, type Page } from '@playwright/test';

declare global {
  interface Window {
    /** Opacity times every ancestor's; 0 when hidden. */
    opacityOf(el: Element): number;
  }
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.opacityOf = (el) => {
      let o = 1;
      for (let n: Element | null = el; n; n = n.parentElement) {
        const s = getComputedStyle(n);
        if (s.visibility === 'hidden') return 0;
        o *= Number(s.opacity);
      }
      return o;
    };
  });
});

// The portfolio is a scroll story: full-screen photo scenes that fade in as
// the words before them dissolve, settle from a subtle zoom and wash out into
// her colours as the next text section scrolls over them; text sections carry
// her flowers in ink, turned 90° and 180°, growing beside the words; photo
// pairs sit between, and the story ends on a way to book.

/** Scroll so the element's top sits at `at` (0 = viewport top, 1 = bottom). */
async function placeTop(page: Page, selector: string, at: number, nth = 0) {
  await page
    .locator(selector)
    .nth(nth)
    .evaluate((el, at) => {
      const top = el.getBoundingClientRect().top + window.scrollY;
      window.scrollTo(0, top - window.innerHeight * at);
    }, at);
  await page.waitForTimeout(1200);
}

async function sceneState(page: Page, nth = 0) {
  return page
    .locator('[data-story-scene]')
    .nth(nth)
    .evaluate((scene) => {
      const visible = (el: Element) => {
        const s = getComputedStyle(el);
        return s.visibility === 'hidden' ? 0 : Number(s.opacity);
      };
      const layer = scene.querySelector('[data-layer]')!;
      const fade = scene.querySelector('[data-fade]')!;
      const zoom = scene.querySelector('[data-zoom]')!;
      return {
        position: getComputedStyle(layer).position,
        shown: visible(layer) * visible(fade),
        zoom: ((sc) => (sc === 'none' ? 1 : parseFloat(sc)))(
          getComputedStyle(zoom).scale,
        ),
        wash: Number(
          getComputedStyle(scene.querySelector('[data-wash]')!).opacity,
        ),
      };
    });
}

test('a scene fades in full-screen as it scrolls in', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('load');
  await placeTop(page, '[data-story-scene]', 1);
  const before = await sceneState(page);
  expect(before.position).toBe('fixed');
  expect(before.shown).toBeLessThan(0.05);

  await placeTop(page, '[data-story-scene]', 0.35);
  expect((await sceneState(page)).shown).toBeGreaterThan(0.95);
});

test('a photo fades in as the words before it dissolve', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('load');
  // The first scene follows the portfolio's heading section: midway
  // through the words' hand-over to it.
  await placeTop(page, '[data-story-scene]', 0.76);
  const photo = (await sceneState(page)).shown;
  const words = await page
    .locator('[data-panel-text]')
    .first()
    .evaluate((el) => window.opacityOf(el));
  expect(photo).toBeGreaterThan(0.15);
  expect(photo).toBeLessThan(0.85);
  expect(words).toBeGreaterThan(0.05);
  expect(words).toBeLessThan(0.95);
});

test('every screen of the story shows a photo or words', async ({ page }) => {
  test.setTimeout(150_000);
  await page.goto('/');
  await page.waitForLoadState('load');
  const { end, vh } = await page.evaluate(() => ({
    end: document.documentElement.scrollHeight - innerHeight,
    vh: innerHeight,
  }));
  const empty: number[] = [];
  for (let y = 0; y <= end; y += vh / 4) {
    await page.evaluate((y) => window.scrollTo(0, y), y);
    await page.waitForTimeout(700);
    const seen = await page.evaluate(() => {
      // Words and pair photos count across the middle of the screen, not
      // sliding in or out at an edge. A cross-fade counts as full when the
      // photo and the words together make up most of one.
      const inView = (el: Element) => {
        const r = el.getBoundingClientRect();
        return (
          r.bottom > innerHeight * 0.2 &&
          r.top < innerHeight * 0.8 &&
          r.right > innerWidth * 0.2 &&
          r.left < innerWidth * 0.8
        );
      };
      const most = (els: Element[]) =>
        Math.max(0, ...els.map((el) => window.opacityOf(el)));
      const photo = most([
        ...document.querySelectorAll('[data-story-scene] [data-fade]'),
      ]);
      const content = most(
        [
          ...document.querySelectorAll(
            '[data-panel-text], [data-slide] [data-media], [data-gallery-item], [data-gallery-style] h3, [data-photo], [data-title], [data-steps] :is(h2, li, [data-media]), [data-reviews] :is(h2, figure)',
          ),
        ].filter(inView),
      );
      // Half in, a photo that fills the screen is already something to see.
      return photo + content >= 0.6 || photo >= 0.45;
    });
    if (!seen) empty.push(Math.round((y / vh) * 100) / 100);
  }
  expect(empty, 'scroll positions, in screens, with nothing to see').toEqual(
    [],
  );
});

/** Whether anything of what comes next shows in the lower part of the screen. */
function moreBelow(page: Page) {
  return page.evaluate(() => {
    const words = [
      ...document.querySelectorAll(
        'h1, h2, h3, main p, li, blockquote, [data-photo], [data-slide] [data-media], [data-gallery-item], [data-steps] [data-media], [data-closing] a',
      ),
    ].some((el) => {
      if (el.closest('[data-back], [data-gallery-nav], dialog')) return false;
      const r = el.getBoundingClientRect();
      return (
        r.top < innerHeight - 12 &&
        r.bottom > innerHeight * 0.72 &&
        r.right > 8 &&
        r.left < innerWidth - 8 &&
        window.opacityOf(el) >= 0.4
      );
    });
    // A photo on its way in is itself what comes next; once it is there, the
    // words after it have to show.
    const arriving = [...document.querySelectorAll('[data-story-scene]')].some(
      (scene) => {
        const o = window.opacityOf(scene.querySelector('[data-fade]')!);
        return scene.getBoundingClientRect().top > 0 && o > 0.15 && o < 0.6;
      },
    );
    const flowers = () =>
      [0.75, 0.82, 0.9, 0.96].some((down) =>
        Array.from({ length: 13 }, (_, i) => (i + 1) / 14).some((across) =>
          document
            .elementsFromPoint(innerWidth * across, innerHeight * down)
            .some(
              (el) =>
                el.matches('[data-flowers] [data-wipe] img') &&
                window.opacityOf(el.closest('[data-flowers]')!) > 0.3,
            ),
        ),
      );
    return words || arriving || flowers();
  });
}

// A screen that looks finished reads as the end of the page. In parts, so they
// can run side by side.
const PARTS = 3;
for (const short of [false, true])
  for (let part = 0; part < PARTS; part++)
    test(`something of what comes next always shows below${short ? ', with a phone browser’s bars showing' : ''} (${part + 1} of ${PARTS})`, async ({
      page,
    }) => {
      test.setTimeout(90_000);
      if (short) {
        test.skip(page.viewportSize()!.width >= 768, 'phones only');
        await page.setViewportSize({ width: 390, height: 664 });
      }
      const { height } = page.viewportSize()!;
      await page.goto('/');
      await page.waitForLoadState('load');
      await page.waitForTimeout(1500);
      // Up to the closing, where the page does end.
      const steps = await page.evaluate(
        () =>
          (document.documentElement.scrollHeight - innerHeight * 1.25) /
          (innerHeight / 6),
      );
      const ends: number[] = [];
      for (
        let i = Math.floor((steps * part) / PARTS);
        i <= (steps * (part + 1)) / PARTS;
        i++
      ) {
        await page.evaluate((y) => window.scrollTo(0, y), (i * height) / 6);
        await page.waitForTimeout(620);
        if (await moreBelow(page)) continue;
        // The closing's flowers take a moment to draw themselves.
        await page.waitForTimeout(1200);
        if (!(await moreBelow(page)))
          ends.push(Math.round((i / 6) * 100) / 100);
      }
      expect(ends, 'positions, in screens, that look like the end').toEqual([]);
    });

test('full-screen photos keep their focal point in frame', async ({ page }) => {
  await page.goto('/');
  const position = await page
    .locator('[data-story-scene] img')
    .first()
    .evaluate((img) => getComputedStyle(img).objectPosition);
  expect(position).not.toBe('50% 50%');
});

test('scene photos land from a zoom, then push in as they pass', async ({
  page,
}) => {
  await page.goto('/');
  await page.waitForLoadState('load');
  await placeTop(page, '[data-story-scene]', 0.95);
  const entering = (await sceneState(page)).zoom;
  await placeTop(page, '[data-story-scene]', 0.5);
  const held = (await sceneState(page)).zoom;
  // Its bottom a fifth of the way down: leaving, as the next words arrive.
  await page
    .locator('[data-story-scene]')
    .first()
    .evaluate((el) => {
      const bottom = el.getBoundingClientRect().bottom + window.scrollY;
      window.scrollTo(0, bottom - innerHeight * 0.2);
    });
  await page.waitForTimeout(1200);
  const leaving = (await sceneState(page)).zoom;
  expect(entering).toBeGreaterThan(1.15);
  expect(held).toBeLessThan(entering);
  expect(held).toBeGreaterThanOrEqual(1);
  expect(leaving).toBeGreaterThan(held);
});

test('the photo washes into her colour as the next text arrives, then leaves', async ({
  page,
}) => {
  await page.goto('/');
  await page.waitForLoadState('load');
  // The text section after the first scene, most of the way up the screen.
  await placeTop(page, '[data-panel]', 0.2, 1);
  const { wash } = await sceneState(page);
  expect(wash).toBeGreaterThan(0.5);
  // A veil of colour, not a slab: capped, and graded from the words' side.
  expect(wash).toBeLessThanOrEqual(0.7);
  const fill = await page
    .locator('[data-wash]')
    .first()
    .evaluate((el) => getComputedStyle(el).backgroundImage);
  expect(fill).toContain('linear-gradient');
  // Fully over the text: the photo is gone.
  await placeTop(page, '[data-panel]', 0, 1);
  expect((await sceneState(page)).shown).toBeLessThan(0.05);
});

test('text sections sit above the photos', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('load');
  await placeTop(page, '[data-panel]', 0.3, 1);
  const onTop = await page
    .locator('[data-panel]')
    .nth(1)
    .evaluate((panel) => {
      const h = panel.querySelector('h2')!.getBoundingClientRect();
      const hit = document.elementFromPoint(
        h.left + h.width / 2,
        h.top + h.height / 2,
      );
      return Boolean(
        hit && panel.contains(hit) && !hit.closest('[data-flowers]'),
      );
    });
  expect(onTop).toBe(true);
});

test('text sections carry her flowers in ink, turned 90° and 180°', async ({
  page,
}) => {
  await page.goto('/');
  const flowers = await page
    .locator('[data-panel] [data-flowers]')
    .evaluateAll((els) =>
      els.map((el) => {
        const img = el.querySelector('img')!;
        return {
          rotate: getComputedStyle(el).rotate,
          opacity: Number(getComputedStyle(el).opacity),
          mono: img.getAttribute('srcset')!.includes('sat=-100'),
          ink: getComputedStyle(el.querySelector('[data-media]')!).filter,
        };
      }),
    );
  expect(flowers.length).toBeGreaterThanOrEqual(2);
  expect(flowers.map((f) => f.rotate)).toEqual(
    expect.arrayContaining(['90deg', '180deg']),
  );
  for (const f of flowers) {
    expect(f.mono).toBe(true);
    expect(f.ink).toContain('url(');
    expect(f.opacity).toBeGreaterThanOrEqual(0.55);
    expect(f.opacity).toBeLessThanOrEqual(0.65);
  }
});

test('the flowers stay clear of the words', async ({ page }) => {
  await page.goto('/');
  const overlaps = await page.locator('[data-panel]').evaluateAll((panels) =>
    panels.map((panel) => {
      const t = panel
        .querySelector('[data-panel-text]')!
        .getBoundingClientRect();
      const f = panel.querySelector('[data-flowers]')!.getBoundingClientRect();
      const w = Math.max(
        0,
        Math.min(t.right, f.right) - Math.max(t.left, f.left),
      );
      const h = Math.max(
        0,
        Math.min(t.bottom, f.bottom) - Math.max(t.top, f.top),
      );
      return Math.round(((w * h) / (t.width * t.height)) * 100) / 100;
    }),
  );
  expect(overlaps.length).toBeGreaterThan(0);
  for (const o of overlaps) expect(o).toBeLessThan(0.25);
});

test('on short phones and upright tablets too, the flowers stay off the lines of words', async ({
  page,
}) => {
  const { width } = page.viewportSize()!;
  test.skip(width >= 1280, 'phones and tablets only');
  for (const size of width < 768
    ? [
        { width: 390, height: 664 },
        { width: 360, height: 640 },
      ]
    : [
        { width: 820, height: 1180 },
        { width: 768, height: 1024 },
      ]) {
    await page.setViewportSize(size);
    await page.goto('/');
    // Upright sprays beside centred words on tablets are left out: only the
    // empty corners of their boxes reach the words.
    const beside =
      width < 768
        ? '[data-panel]'
        : '[data-panel]:has([data-flowers][data-turn="180"])';
    const panels = page.locator(beside);
    expect(await panels.count()).toBeGreaterThan(1);
    const over = await panels.evaluateAll((panels) =>
      panels.map((panel) => {
        const f = panel
          .querySelector('[data-flowers]')!
          .getBoundingClientRect();
        // Where the words end up, not where they start rising from.
        panel.querySelector<HTMLElement>('[data-panel-text]')!.style.transform =
          'none';
        const lines = [...panel.querySelectorAll('h2, h3, p')].flatMap((el) => {
          const range = document.createRange();
          range.selectNodeContents(el);
          return [...range.getClientRects()];
        });
        return Math.round(
          Math.max(
            0,
            ...lines.map((l) =>
              Math.min(
                Math.min(l.right, f.right) - Math.max(l.left, f.left),
                Math.min(l.bottom, f.bottom) - Math.max(l.top, f.top),
              ),
            ),
          ),
        );
      }),
    );
    // The spray's box has empty corners: a few pixels of it are not ink.
    for (const o of over)
      expect(o, `${size.width}×${size.height}`).toBeLessThanOrEqual(16);
  }
});

test('flowers leave with the words before the next photo', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('load');
  // The heading section hands over to the first photo.
  await placeTop(page, '[data-story-scene]', 0.6);
  const flowers = await page
    .locator('[data-panel] [data-flowers]')
    .first()
    .evaluate((el) => window.opacityOf(el));
  expect(flowers).toBeLessThan(0.05);
});

// Clicking the scrollbar moves a screen at a time: the words' way in and way
// out are then both under way at once.
test('words are gone from a photo after jumping a screen at a time', async ({
  page,
}) => {
  await page.goto('/');
  await page.waitForLoadState('load');
  const { height } = page.viewportSize()!;
  for (const nth of [0, 1]) {
    // To where the photo is in full, from a screen above, twice.
    const top = await page
      .locator('[data-story-scene]')
      .nth(nth)
      .evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    for (const back of [1.7, 0.85, 0]) {
      await page.evaluate(
        (y) => window.scrollTo(0, y),
        top - height * (0.3 + back),
      );
      await page.waitForTimeout(850);
    }
    const words = await page
      .locator('[data-story-scene]')
      .nth(nth)
      .evaluate((scene) => {
        let el = scene.previousElementSibling;
        while (el && !el.matches('[data-panel]'))
          el = el.previousElementSibling;
        return window.opacityOf(el!.querySelector('[data-panel-text]')!);
      });
    expect(words, `photo ${nth + 1}`).toBeLessThan(0.05);
  }
});

test('the flowers grow as their section scrolls through', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('load');
  const flowers = page.locator('[data-panel] [data-flowers]').nth(1);
  // Share of the box's visible part that the sweep has uncovered.
  const uncovered = () =>
    flowers.evaluate((box) => {
      // Visible part: inside the screen and its section (which clips it).
      const r = box.getBoundingClientRect();
      const p = box.closest('[data-panel]')!.getBoundingClientRect();
      const top = Math.max(r.top, p.top, 0);
      const bottom = Math.min(r.bottom, p.bottom, innerHeight);
      const left = Math.max(r.left, p.left, 0);
      const right = Math.min(r.right, p.right, innerWidth);
      if (bottom <= top || right <= left) return 0;
      let hits = 0;
      for (let i = 0.5; i < 6; i++)
        for (let j = 0.5; j < 6; j++) {
          const x = left + ((right - left) * i) / 6;
          const y = top + ((bottom - top) * j) / 6;
          if (
            document
              .elementsFromPoint(x, y)
              .some((el) => el.matches('[data-flowers] [data-wipe] img'))
          )
            hits++;
        }
      return hits / 36;
    });
  await placeTop(page, '[data-panel]', 0.5, 1);
  const early = await uncovered();
  await placeTop(page, '[data-panel]', -0.45, 1);
  const late = await uncovered();
  expect(late - early).toBeGreaterThan(0.2);
  expect(late).toBeGreaterThan(0.8);
});

test('the growing spray has a soft leading edge, without a moving mask', async ({
  page,
}) => {
  await page.goto('/');
  await page.waitForLoadState('load');
  const edges = await page
    .locator('[data-flowers] [data-wipe]')
    .evaluateAll((wins) =>
      wins.map((win) => {
        const feather = win.querySelector<HTMLElement>(
          ':scope > [data-feather]',
        );
        const w = (win as HTMLElement).offsetWidth;
        return {
          // A moving mask re-rasterises every frame.
          mask: getComputedStyle(win).maskImage,
          fill: feather ? getComputedStyle(feather).backgroundImage : 'none',
          // The fade sits on the window's leading (far) end.
          end: feather
            ? Math.abs(feather.offsetLeft + feather.offsetWidth - w)
            : w,
          share: feather ? feather.offsetWidth / w : 0,
        };
      }),
    );
  expect(edges.length).toBeGreaterThan(0);
  for (const e of edges) {
    expect(e.mask).toBe('none');
    expect(e.fill).toContain('linear-gradient');
    expect(e.end).toBeLessThanOrEqual(1);
    expect(e.share).toBeGreaterThan(0.2);
  }
});

test('the last flowers draw themselves as the story ends', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('load');
  await page.evaluate(() =>
    window.scrollTo(0, document.documentElement.scrollHeight),
  );
  await page.waitForTimeout(2800);
  // Share of the closing spray's visible part that is uncovered.
  const uncovered = await page.locator('[data-closing]').evaluate((closing) => {
    const panel = closing.closest('[data-panel]')!;
    const box = panel.querySelector('[data-flowers]')!;
    const r = box.getBoundingClientRect();
    const p = panel.getBoundingClientRect();
    const top = Math.max(r.top, p.top, 0);
    const bottom = Math.min(r.bottom, p.bottom, innerHeight);
    const left = Math.max(r.left, p.left, 0);
    const right = Math.min(r.right, p.right, innerWidth);
    let hits = 0;
    for (let i = 0.5; i < 6; i++)
      for (let j = 0.5; j < 6; j++) {
        const x = left + ((right - left) * i) / 6;
        const y = top + ((bottom - top) * j) / 6;
        if (
          document
            .elementsFromPoint(x, y)
            .some((el) => el.matches('[data-flowers] [data-wipe] img'))
        )
          hits++;
      }
    return hits / 36;
  });
  expect(uncovered).toBeGreaterThan(0.8);
});

/** How far each pair photo sits from its place, in widths; + is right. */
function pairOffsets(page: Page) {
  return page.locator('[data-pair] [data-slide]').evaluateAll((slots) =>
    slots.map((slot) => {
      const place = slot.getBoundingClientRect();
      const photo = slot.querySelector('[data-media]')!.getBoundingClientRect();
      return (photo.left - place.left) / place.width;
    }),
  );
}

test('pair photos slide in with scroll, the first from the right and the second from the left', async ({
  page,
}) => {
  await page.goto('/');
  await page.waitForLoadState('load');
  const slots = '[data-pair] [data-slide]';
  for (const [i, side] of [
    [0, 1],
    [1, -1],
  ] as const) {
    await placeTop(page, slots, 0.95, i);
    const entering = (await pairOffsets(page))[i]! * side;
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await placeTop(page, slots, 0.6, i);
    const partway = (await pairOffsets(page))[i]! * side;
    // Centred on screen.
    await page
      .locator(slots)
      .nth(i)
      .evaluate((el) => {
        const r = el.getBoundingClientRect();
        window.scrollTo(
          0,
          r.top + window.scrollY + r.height / 2 - innerHeight / 2,
        );
      });
    await page.waitForTimeout(1200);
    const centred = (await pairOffsets(page))[i]!;
    expect(entering).toBeGreaterThan(0.5);
    expect(partway).toBeGreaterThan(0.02);
    expect(partway).toBeLessThan(entering);
    expect(Math.abs(centred)).toBeLessThan(0.01);
  }
});

test('pair photos fill the width, stacked on phones and side by side from tablets, in 5px frames', async ({
  page,
}) => {
  await page.goto('/');
  const rects = await page
    .locator('[data-pair] [data-slide]')
    .evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect();
        return { width: r.width, gutters: innerWidth - r.width, ...r.toJSON() };
      }),
    );
  expect(rects).toHaveLength(2);
  if (page.viewportSize()!.width < 768) {
    for (const r of rects) expect(r.gutters).toBeLessThanOrEqual(48);
    expect(rects[1]!.top).toBeGreaterThan(rects[0]!.bottom);
  } else {
    expect(rects[1]!.top).toBe(rects[0]!.top);
    // The first is where reading starts: on the right.
    expect(rects[0]!.left).toBeGreaterThan(rects[1]!.right);
    expect(rects[1]!.left).toBeLessThanOrEqual(64);
  }
  const radii = await page
    .locator('[data-pair] [data-media]')
    .evaluateAll((els) =>
      els.map((el) => {
        const s = getComputedStyle(el);
        return [s.borderStartStartRadius, s.borderEndEndRadius];
      }),
    );
  for (const r of radii) expect(r).toEqual(['5px', '5px']);
});

test('pair slots keep their 4:5 shape before images load', async ({ page }) => {
  await page.route('**/cdn.sanity.io/**', () => {
    // never respond: images stay pending
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const ratios = await page
    .locator('[data-pair] [data-media]')
    .evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect();
        return r.width / r.height;
      }),
    );
  expect(ratios.length).toBeGreaterThan(0);
  for (const r of ratios) expect(Math.abs(r - 4 / 5)).toBeLessThan(0.01);
});

test('a full-screen photo holds the screen on its own for under a screen of scroll', async ({
  page,
}) => {
  await page.goto('/');
  await page.waitForLoadState('load');
  // In tenths of a screen: how long the photo is on screen, and how long with
  // no words over or around it, while nothing but the photo is to be seen.
  let shown = 0;
  let alone = 0;
  for (let at = 1; at > -1.05; at -= 0.1) {
    await page
      .locator('[data-story-scene]')
      .first()
      .evaluate((el, at) => {
        const top = el.getBoundingClientRect().top + window.scrollY;
        window.scrollTo(0, top - window.innerHeight * at);
      }, at);
    await page.waitForTimeout(650);
    const s = await page.evaluate(() => ({
      photo: window.opacityOf(
        document.querySelector('[data-story-scene] [data-fade]')!,
      ),
      words: [...document.querySelectorAll('[data-panel-text]')].some((t) => {
        const r = t.getBoundingClientRect();
        return window.opacityOf(t) > 0.3 && r.bottom > 0 && r.top < innerHeight;
      }),
    }));
    if (s.photo > 0.5) shown++;
    if (s.photo > 0.5 && !s.words) alone++;
  }
  expect(alone / 10).toBeLessThan(1);
  expect(shown / 10).toBeLessThanOrEqual(1.2);
});

test('text sections vary in placement and scale', async ({ page }) => {
  await page.goto('/');
  const panels = await page
    .locator('[data-panel] [data-panel-text]')
    .evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect();
        const h = el.querySelector('h2');
        return {
          placement: `${Math.round(((r.left + r.width / 2) / innerWidth) * 10)}:${getComputedStyle(el).textAlign}`,
          size: h ? parseFloat(getComputedStyle(h).fontSize) : null,
        };
      }),
    );
  expect(new Set(panels.map((p) => p.placement)).size).toBeGreaterThanOrEqual(
    2,
  );
  // One section carries a larger statement line.
  const sizes = panels.flatMap((p) => (p.size ? [p.size] : []));
  expect(Math.max(...sizes) / Math.min(...sizes)).toBeGreaterThan(1.2);
});

test('headings wrap balanced and body text without a lone last word', async ({
  page,
}) => {
  await page.goto('/');
  // Centred body text wraps in even lines too.
  const wraps = await page.locator('[data-panel-text]').evaluateAll((els) =>
    els.map((el) => {
      const p = el.querySelector('p')!;
      return {
        heading: getComputedStyle(el.querySelector('h2, h3')!).textWrapStyle,
        body: getComputedStyle(p).textWrapStyle,
        centred: getComputedStyle(p).textAlign === 'center',
      };
    }),
  );
  expect(wraps.length).toBeGreaterThan(0);
  expect(wraps.some((w) => w.centred)).toBe(true);
  for (const { centred, ...w } of wraps)
    expect(w).toEqual({
      heading: 'balance',
      body: centred ? 'balance' : 'pretty',
    });
});

test('the words read in full ink, and no price is shown', async ({ page }) => {
  await page.goto('/');
  const INK = 'rgb(59, 35, 64)';
  const bodies = await page
    .locator('[data-panel-text] h2 ~ p:not([data-closing] div p)')
    .evaluateAll((els) => els.map((el) => getComputedStyle(el).color));
  expect(bodies.length).toBeGreaterThan(0);
  for (const c of bodies) expect(c).toBe(INK);
  await expect(page.locator('body')).not.toContainText('₪');
});

test('the story ends on a clear way to book', async ({ page }) => {
  await page.goto('/');
  // The last block of the story holds the action.
  const last = await page
    .locator('[data-scene="portfolio"]')
    .evaluate((section) => {
      const blocks = [
        ...section.querySelectorAll(
          ':scope > [data-panel], :scope > [data-story-scene], :scope > [data-pair], :scope > [data-gallery]',
        ),
      ];
      return blocks.at(-1)!.querySelectorAll('[data-closing] > a').length;
    });
  expect(last).toBe(1);
  const action = page.locator('[data-closing] > a');
  expect(await action.getAttribute('href')).toBeTruthy();
  const box = (await action.boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(56);
  expect(box.width).toBeGreaterThanOrEqual(240);
});

test('the closing opens a WhatsApp chat, with her number large to call', async ({
  page,
}) => {
  // Built with playwright.config.ts's fake number and chat link.
  await page.goto('/');
  const chat = page.locator('[data-closing] > a');
  expect(await chat.getAttribute('href')).toMatch(
    /^https:\/\/wa\.me\/972500000000\?text=/,
  );
  await expect(chat).toHaveAttribute('target', '_blank');
  expect(await chat.getAttribute('rel')).toContain('noopener');
  await expect(chat).toContainText('וואטסאפ');
  // Tapping the number opens the dialer, on iOS and Android alike.
  const call = page.locator('[data-closing] [data-phone]');
  await expect(call).toHaveAttribute('href', 'tel:+972500000000');
  await expect(call.locator('bdi[dir="ltr"]')).toHaveText('050-000-0000');
  const size = await call.evaluate((el) =>
    parseFloat(getComputedStyle(el).fontSize),
  );
  expect(size).toBeGreaterThanOrEqual(
    page.viewportSize()!.width >= 768 ? 48 : 30,
  );
  expect((await call.boundingBox())!.height).toBeGreaterThanOrEqual(48);
});

test('the closing spray keeps clear of the actions', async ({ page }) => {
  await page.goto('/');
  const gap = await page.locator('[data-closing]').evaluate((closing) => {
    const f = closing
      .closest('[data-panel]')!
      .querySelector('[data-flowers]')!
      .getBoundingClientRect();
    // Positive when the two boxes are apart along either axis.
    const apart = (a: DOMRect) =>
      Math.max(
        a.left - f.right,
        f.left - a.right,
        a.top - f.bottom,
        f.top - a.bottom,
      );
    return Math.min(
      ...[...closing.querySelectorAll('a')].map((a) =>
        apart(a.getBoundingClientRect()),
      ),
    );
  });
  expect(gap).toBeGreaterThanOrEqual(24);
});

/**
 * Ink the closing's flowers lay near its words and actions once drawn: dark
 * pixels within `margin` of each line of text and each action, one count per
 * box.
 */
async function closingInk(page: Page) {
  await page.goto('/');
  await page.waitForLoadState('load');
  await page.evaluate(() =>
    window.scrollTo(0, document.documentElement.scrollHeight),
  );
  await page.waitForTimeout(2800);
  const margin = page.viewportSize()!.width >= 768 ? 24 : 16;
  // Every line of text and every action as laid out; then they go, so a
  // screenshot shows only what lies around them.
  const boxes = await page.locator('[data-closing]').evaluate((closing, m) => {
    const rects: DOMRect[] = [];
    for (const el of closing.querySelectorAll('h2, p')) {
      const range = document.createRange();
      range.selectNodeContents(el);
      rects.push(...range.getClientRects());
    }
    for (const a of closing.querySelectorAll('a'))
      rects.push(a.getBoundingClientRect());
    closing.closest<HTMLElement>('[data-panel-text]')!.style.visibility =
      'hidden';
    return rects.map((r) => ({
      x: Math.max(r.x - m, 0),
      y: Math.max(r.y - m, 0),
      right: Math.min(r.right + m, innerWidth),
      bottom: Math.min(r.bottom + m, innerHeight),
    }));
  }, margin);
  const shot = (await page.screenshot()).toString('base64');
  return page.evaluate(
    async ({ shot, boxes }) => {
      const img = new Image();
      img.src = `data:image/png;base64,${shot}`;
      await img.decode();
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const g = canvas.getContext('2d')!;
      g.drawImage(img, 0, 0);
      const k = img.width / innerWidth;
      return boxes.map((b) => {
        const d = g.getImageData(
          b.x * k,
          b.y * k,
          (b.right - b.x) * k,
          (b.bottom - b.y) * k,
        );
        let dark = 0;
        for (let i = 0; i < d.data.length; i += 4)
          if (d.data[i] + d.data[i + 1] + d.data[i + 2] < 600) dark++;
        return dark;
      });
    },
    { shot, boxes },
  );
}

// A few specks of scan grain are allowed.
test('the closing flowers keep clear of its words and actions', async ({
  page,
}) => {
  for (const dark of await closingInk(page))
    expect(dark).toBeLessThanOrEqual(8);
});

test('the closing flowers keep clear on a small laptop too', async ({
  page,
}) => {
  test.skip(page.viewportSize()!.width < 1280, 'laptops only');
  await page.setViewportSize({ width: 1280, height: 720 });
  for (const dark of await closingInk(page))
    expect(dark).toBeLessThanOrEqual(8);
});

test('on phones a WhatsApp tile shows between the pair and the closing', async ({
  page,
}) => {
  test.skip(page.viewportSize()!.width >= 768, 'phones only');
  await page.goto('/');
  await page.waitForLoadState('load');
  const tile = page.locator('[data-chat-tile]');
  const shown = () =>
    tile.evaluate((el) => {
      const s = getComputedStyle(el);
      return s.visibility !== 'hidden' && Number(s.opacity) > 0.9;
    });
  expect(await shown()).toBe(false);
  await placeTop(page, '[data-story-scene]', 0);
  expect(await shown()).toBe(false);
  await placeTop(page, '[data-pair] [data-slide]', 0.1, 1);
  expect(await shown()).toBe(false);
  await placeTop(page, '[data-pair] ~ [data-panel]', 0);
  expect(await shown()).toBe(true);
  await page.evaluate(() =>
    window.scrollTo(0, document.documentElement.scrollHeight),
  );
  await page.waitForTimeout(800);
  expect(await shown()).toBe(false);
  const link = tile.locator('a');
  expect(await link.getAttribute('href')).toMatch(
    /^https:\/\/wa\.me\/972500000000/,
  );
  await expect(link).toHaveAttribute('aria-label', /וואטסאפ/);
});

test('on phones the tile never lies over the pair, and arrives after it clear of the words', async ({
  page,
}) => {
  test.skip(page.viewportSize()!.width >= 768, 'phones only');
  await page.goto('/');
  await page.waitForLoadState('load');
  const state = () =>
    page.evaluate(() => {
      const el = document.querySelector('[data-chat-tile]')!;
      const tile = el.querySelector('a')!.getBoundingClientRect();
      const meets = (r: DOMRect) =>
        r.right > tile.left &&
        r.left < tile.right &&
        r.bottom > tile.top &&
        r.top < tile.bottom;
      return {
        shown: getComputedStyle(el).visibility !== 'hidden',
        onPhoto: [...document.querySelectorAll('[data-pair] img')].some((img) =>
          meets(img.getBoundingClientRect()),
        ),
        // Lines of words on screen under it.
        covered: [
          ...document.querySelectorAll('[data-panel-text] :is(h2, h3, p)'),
        ]
          .filter((el) => window.opacityOf(el) >= 0.1)
          .flatMap((el) => {
            const range = document.createRange();
            range.selectNodeContents(el);
            return [...range.getClientRects()];
          })
          .filter(meets).length,
        photo: Math.max(
          ...[
            ...document.querySelectorAll('[data-story-scene] [data-fade]'),
          ].map((f) => window.opacityOf(f)),
        ),
      };
    });
  // Through the pair in small steps, until it has left the screen.
  const over: number[] = [];
  let arrival: Awaited<ReturnType<typeof state>> | undefined;
  for (let at = 1; ; at -= 0.05) {
    const bottom = await page.locator('[data-pair]').evaluate((el, at) => {
      const top = el.getBoundingClientRect().top + window.scrollY;
      window.scrollTo(0, top - window.innerHeight * at);
      return el.getBoundingClientRect().bottom / innerHeight;
    }, at);
    await page.waitForTimeout(300);
    const s = await state();
    if (s.shown && s.onPhoto) over.push(Math.round(at * 100) / 100);
    if (s.shown && !arrival) {
      await page.waitForTimeout(800);
      arrival = await state();
    }
    if (bottom < -0.1) break;
  }
  expect(over, 'pair positions with the tile over a photo').toEqual([]);
  expect(arrival).toBeDefined();
  expect(arrival!.covered).toBe(0);
  expect(arrival!.photo).toBeLessThan(0.05);
});

test('no heading leaves a one- or two-letter word on a line of its own', async ({
  page,
}) => {
  await page.goto('/');
  const headings = await page
    .locator('[data-panel-text] :is(h2, h3)')
    .evaluateAll((els) =>
      els.map((h) => {
        const box = h.getBoundingClientRect();
        // Each word's place, grouped into lines by its top.
        const lines = new Map<number, string[]>();
        let outside = false;
        const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(); n; n = walker.nextNode())
          for (const m of n.textContent!.matchAll(/\S+/g)) {
            const range = document.createRange();
            range.setStart(n, m.index);
            range.setEnd(n, m.index + m[0].length);
            const r = range.getBoundingClientRect();
            if (r.left < box.left - 1 || r.right > box.right + 1)
              outside = true;
            const top = Math.round(r.top);
            lines.set(top, [...(lines.get(top) ?? []), m[0]]);
          }
        return { lines: [...lines.values()].map((l) => l.join(' ')), outside };
      }),
    );
  expect(headings.length).toBeGreaterThan(0);
  for (const { lines, outside } of headings) {
    expect(outside, lines.join(' / ')).toBe(false);
    for (const line of lines)
      expect(line, lines.join(' / ')).not.toMatch(/^\S{1,2}$/);
  }
});

test('no WhatsApp tile on tablets and desktops', async ({ page }) => {
  test.skip(page.viewportSize()!.width < 768, 'tablets and desktops only');
  await page.goto('/');
  await placeTop(page, '[data-panel]', 0.2, 1);
  await expect(page.locator('[data-chat-tile]')).toBeHidden();
});

test('the story reads top to bottom with JavaScript disabled', async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  const layers = await page
    .locator('[data-story-scene] [data-layer]')
    .evaluateAll((els) =>
      els.map((el) => ({
        position: getComputedStyle(el).position,
        opacity: Number(getComputedStyle(el).opacity),
      })),
    );
  expect(layers.length).toBeGreaterThan(0);
  for (const l of layers) {
    expect(l.position).not.toBe('fixed');
    expect(l.opacity).toBe(1);
  }
  // No call to action leaks into the opening, and the closing keeps both.
  await expect(page.locator('[data-chat-tile]')).toBeHidden();
  await expect(page.locator('[data-closing] > a')).toBeVisible();
  await expect(page.locator('[data-closing] [data-phone]')).toBeVisible();
  // The pair's photos in place.
  const photos = await page
    .locator('[data-pair] [data-media]')
    .evaluateAll((els) => els.map((el) => getComputedStyle(el).transform));
  expect(photos.length).toBeGreaterThan(0);
  for (const t of photos) expect(t).toBe('none');
  await context.close();
});

// Phone browsers leave a strip under a fixed layer: iOS Safari cuts it at its
// toolbar and fills the rest with one flat colour. The photos end in the page's
// colour there, so no blank band shows under a hard edge.
test('on phones full-screen photos end in the page colour', async ({
  page,
}) => {
  test.skip(page.viewportSize()!.width >= 768, 'phones only');
  await page.goto('/');
  await page.waitForLoadState('load');
  // The photo itself, without the section that rises over it.
  await page.addStyleTag({
    content: '[data-panel], [data-pair] { visibility: hidden !important; }',
  });
  for (let i = 0; i < 2; i++) {
    // Held in full, and again under its wash.
    for (const at of [0.35, 0.1]) {
      await placeTop(page, '[data-story-scene]', at, i);
      const { height } = page.viewportSize()!;
      const shot = (
        await page.screenshot({
          clip: { x: 100, y: height - 2, width: 200, height: 2 },
        })
      ).toString('base64');
      const furthest = await page.evaluate(async (shot) => {
        const img = new Image();
        img.src = `data:image/png;base64,${shot}`;
        await img.decode();
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const g = canvas.getContext('2d')!;
        g.drawImage(img, 0, 0);
        const { data } = g.getImageData(0, 0, img.width, img.height);
        const surface = getComputedStyle(document.body)
          .backgroundColor.match(/\d+/g)!
          .map(Number);
        let most = 0;
        for (let p = 0; p < data.length; p += 4)
          for (let c = 0; c < 3; c++)
            most = Math.max(most, Math.abs(data[p + c]! - surface[c]!));
        return most;
      }, shot);
      expect(furthest, `photo ${i + 1} at ${at}`).toBeLessThanOrEqual(6);
    }
  }
});

// iOS Safari paints a flat strip along the bottom of the screen for any fixed
// or sticky layer that touches that edge, and can leave it on over the photos
// that follow. Chromium does not, so this checks the cause.
test('on phones no fixed or sticky layer touches the bottom edge', async ({
  page,
}) => {
  test.skip(page.viewportSize()!.width >= 768, 'phones only');
  await page.goto('/');
  await page.waitForLoadState('load');
  const touching = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('body *')]
        .filter((el) => {
          const s = getComputedStyle(el);
          if (s.position !== 'fixed' && s.position !== 'sticky') return false;
          if (!el.checkVisibility()) return false;
          const r = el.getBoundingClientRect();
          return r.top < innerHeight && Math.abs(r.bottom - innerHeight) < 8;
        })
        .map((el) => el.className),
    );
  expect(await touching(), 'opening').toEqual([]);
  for (const selector of ['[data-story-scene]', '[data-gallery]']) {
    await placeTop(page, selector, 0);
    expect(await touching(), selector).toEqual([]);
  }
});

test('a photo is off the page before and after its scene', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('load');
  const layer = page.locator('[data-story-scene] [data-layer]').first();
  const display = () => layer.evaluate((el) => getComputedStyle(el).display);
  expect(await display()).toBe('none');
  await placeTop(page, '[data-story-scene]', 0);
  expect(await display()).toBe('block');
  await placeTop(page, '[data-pair]', 0);
  expect(await display()).toBe('none');
});

test('no horizontal overflow after resize', async ({ page }) => {
  await page.goto('/');
  for (const size of [
    { width: 390, height: 844 },
    { width: 844, height: 390 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(size);
    await page.waitForTimeout(400);
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth,
    );
    expect(overflow, `overflow at ${size.width}×${size.height}`).toBe(false);
  }
});
