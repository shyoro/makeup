// The browser tab's icon: one blossom in her blush, with a lilac centre. Drawn
// into a picture while the site is built, so its colours follow the theme.
import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { token } from '../lib/paint';

const SIZES = [16, 32, 48];
const petal =
  'M32 33C22 27 19 15 25 8.5C28 5.5 30.5 6.5 32 9C33.5 6.5 36 5.5 39 8.5C45 15 42 27 32 33Z';
const petals = [0, 72, 144, 216, 288]
  .map((turn) => `<path d="${petal}" transform="rotate(${turn} 32 33)"/>`)
  .join('');
const blossom = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="4 3.5 56 56">
  <g fill="${token('blush')}">${petals}</g>
  <circle cx="32" cy="33" r="5.5" fill="${token('powder-lilac')}"/>
</svg>`;

/** An .ico is a 6-byte header, 16 bytes about each picture, then the PNGs. */
const ico = (pictures: { size: number; png: Uint8Array }[]) => {
  const start = 6 + 16 * pictures.length;
  const total = pictures.reduce((sum, { png }) => sum + png.length, start);
  const file = new Uint8Array(total);
  const view = new DataView(file.buffer);
  view.setUint16(2, 1, true); // an icon
  view.setUint16(4, pictures.length, true);

  let offset = start;
  pictures.forEach(({ size, png }, n) => {
    const entry = 6 + 16 * n;
    view.setUint8(entry, size);
    view.setUint8(entry + 1, size);
    view.setUint16(entry + 4, 1, true); // colour planes
    view.setUint16(entry + 6, 32, true); // bits per pixel
    view.setUint32(entry + 8, png.length, true);
    view.setUint32(entry + 12, offset, true);
    file.set(png, offset);
    offset += png.length;
  });
  return file;
};

export const GET: APIRoute = async () => {
  const drawing = new TextEncoder().encode(blossom);
  const pictures = await Promise.all(
    SIZES.map(async (size) => ({
      size,
      png: await sharp(drawing, { density: 300 })
        .resize(size, size)
        .png()
        .toBuffer(),
    })),
  );
  return new Response(ico(pictures), {
    headers: { 'Content-Type': 'image/x-icon' },
  });
};
