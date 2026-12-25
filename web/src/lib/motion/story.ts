// The story's blocks are siblings in the portfolio section. Astro renders a
// component's script where the component is first used, so scripts (and the
// ink filter) can sit between blocks.

const BLOCK =
  '[data-panel], [data-story-scene], [data-pair], [data-gallery], [data-steps], [data-reviews]';

/** Whether a full-screen photo is just before or after the block `el`. */
export function pictureBeside(el: Element, side: 'before' | 'after'): boolean {
  const step = (n: Element) =>
    side === 'before' ? n.previousElementSibling : n.nextElementSibling;
  let n = step(el);
  while (n && !n.matches(BLOCK)) n = step(n);
  return Boolean(n?.matches('[data-story-scene]'));
}
