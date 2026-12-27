// The site's watercolours, as SVG: the washes under her flower drawing. Shapes
// in her colours, which filters turn into paint: ragged edges that dry darker,
// and uneven pools.
//
// Phones never run these filters, which make iPhones stutter: they are painted
// once, as the site is built, into small pictures (pages/painted/).
import theme from '../styles/theme-default.css?raw';

/** Each is painted with its own seed: no two run or pool alike. */
export const FLOWER_PAINTINGS = 5;
export const flowersSrc = (n: number) =>
  `/painted/flowers-${n % FLOWER_PAINTINGS}.webp`;

// An SVG on its own cannot see the page's tokens: their values are read from
// the theme, where they are defined.
export const token = (role: string) => {
  const value = new RegExp(`--role-${role}:\\s*(#[0-9a-f]{6});`).exec(theme);
  if (!value?.[1]) throw new Error(`No plain colour --role-${role} in theme`);
  return value[1];
};
const COLOUR = {
  blush: token('blush'),
  peach: token('powder-peach'),
  lilac: token('powder-lilac'),
  sage: token('sage'),
};
type Tone = keyof typeof COLOUR;

/** Centre, radii, colour, strength and angle, in the drawing's own frame. */
type Dab = [number, number, number, number, Tone, number, number];

// Wide first washes, then the flowers and leaves.
const washes: Dab[] = [
  [128, 100, 46, 34, 'peach', 0.45, -35],
  [98, 138, 40, 26, 'blush', 0.4, -30],
  [176, 58, 40, 26, 'blush', 0.4, -35],
  [60, 152, 40, 16, 'lilac', 0.22, -15],
  [214, 38, 38, 18, 'lilac', 0.2, -20],
];
const petals: Dab[] = [
  [128, 88, 16, 14, 'blush', 0.75, 20],
  [106, 117, 15, 13, 'blush', 0.65, -40],
  [136, 106, 15, 12, 'lilac', 0.3, 35],
  [168, 60, 17, 14, 'blush', 0.7, -15],
  [134, 80, 12, 9, 'lilac', 0.24, 50],
  [80, 140, 15, 12, 'peach', 0.7, -25],
  [104, 142, 14, 10, 'lilac', 0.28, 10],
  [78, 158, 14, 9, 'blush', 0.6, -10],
  [78, 175, 14, 11, 'blush', 0.5, -10],
  [156, 76, 12, 10, 'peach', 0.7, 30],
  [152, 96, 10, 9, 'blush', 0.5, 0],
  [86, 92, 12, 7, 'sage', 0.5, 50],
  [80, 112, 12, 7, 'sage', 0.4, 20],
  [176, 88, 12, 6, 'sage', 0.45, 20],
  [142, 138, 12, 6, 'sage', 0.4, 15],
  [120, 156, 11, 6, 'sage', 0.35, 60],
  [148, 44, 12, 6, 'sage', 0.4, -60],
  [106, 174, 12, 6, 'sage', 0.35, 20],
];
// How far the paint runs, how soft it is, how dark its edges dry and how
// unevenly it pools.
const layers = [
  { dabs: washes, grain: 0.03, run: 50, soft: 5, edge: 0.25, pool: 2 },
  { dabs: petals, grain: 0.06, run: 16, soft: 1.2, edge: 0.6, pool: 2.4 },
];

/** Colour for her drawing, whose shape (300 × 224) it has. */
export function flowersSvg(n: number): string {
  const seed = n + 3;
  const painted = layers.map(
    ({ dabs, grain, run, soft, edge, pool }, i) => `
  <filter id="p${i}" x="0" y="0" width="300" height="224" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="${grain}" numOctaves="4" seed="${seed}" result="paper"/>
    <feDisplacementMap in="SourceGraphic" in2="paper" scale="${run}" xChannelSelector="R" yChannelSelector="G" result="paint"/>
    <feGaussianBlur in="paint" stdDeviation="${soft}" result="wet"/>
    <feGaussianBlur in="paint" stdDeviation="2" result="inside"/>
    <feComposite in="paint" in2="inside" operator="arithmetic" k1="0" k2="${edge}" k3="${-0.85 * edge}" k4="0" result="edge"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.02 0.026" numOctaves="4" seed="${seed + 50}" result="water"/>
    <feColorMatrix in="water" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  ${pool} 0 0 0 ${0.62 - pool / 2}" result="pools"/>
    <feComposite in="wet" in2="pools" operator="in" result="wash"/>
    <feMerge><feMergeNode in="wash"/><feMergeNode in="edge"/></feMerge>
  </filter>
  <g filter="url(#p${i})">${dabs
    .map(
      ([x, y, rx, ry, tone, strength, angle]) =>
        `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${COLOUR[tone]}" fill-opacity="${strength}" transform="rotate(${angle} ${x} ${y})"/>`,
    )
    .join('')}</g>`,
  );
  return `<svg xmlns="http://www.w3.org/2000/svg" width="750" height="560" viewBox="0 0 300 224">${painted.join('')}</svg>`;
}
