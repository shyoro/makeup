// Things that come in once, as they scroll into view. The script only says
// when: each component's CSS holds the waiting state and the transition, on
// transform and opacity, so the browser moves them on the GPU without a script
// running on every frame, and reduced motion is honoured in one place.
//
// The transition belongs on the arrived state (`:not([data-wait])`) only, or
// taking the waiting state would itself be animated.
//
// The waiting state is set here, never in markup, so no-JS shows everything.

interface Options {
  /** How far past the bottom edge (minus is inside it) to start, as a margin. */
  margin?: string;
  /** Between things that come into view together, in milliseconds. */
  stagger?: number;
}

export function arrive(
  els: Iterable<HTMLElement>,
  { margin = '-5%', stagger = 0 }: Options = {},
): void {
  const seen = new IntersectionObserver(
    (entries) => {
      entries
        .filter((e) => e.isIntersecting)
        .forEach(({ target }, i) => {
          const el = target as HTMLElement;
          seen.unobserve(el);
          if (stagger) el.style.transitionDelay = `${i * stagger}ms`;
          el.removeAttribute('data-wait');
        });
    },
    { rootMargin: `0px 0px ${margin} 0px` },
  );
  // A page reloaded part-way down on a slow connection is seen before this
  // runs: what is on screen by then stays, rather than going to come in again.
  const painted =
    performance.getEntriesByName('first-contentful-paint').length > 0;
  const onScreen = (el: HTMLElement) => {
    const { top, bottom } = el.getBoundingClientRect();
    return bottom > 0 && top < innerHeight;
  };
  // Measured before any of them moves.
  const waiting = [...els].filter((el) => !(painted && onScreen(el)));
  for (const el of waiting) {
    el.setAttribute('data-wait', '');
    seen.observe(el);
  }
}
