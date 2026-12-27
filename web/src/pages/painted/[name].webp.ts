// Paints the watercolours (lib/paint.ts) into pictures while the site is built.
import type { APIRoute, GetStaticPaths } from 'astro';
import sharp from 'sharp';
import { FLOWER_PAINTINGS, flowersSvg } from '../../lib/paint';

export const getStaticPaths = (() =>
  Array.from({ length: FLOWER_PAINTINGS }, (_, n) => ({
    params: { name: `flowers-${n}` },
    props: { svg: flowersSvg(n) },
  }))) satisfies GetStaticPaths;

export const GET: APIRoute<{ svg: string }> = async ({ props }) => {
  const picture = await sharp(new TextEncoder().encode(props.svg))
    .webp({ quality: 60, alphaQuality: 60, effort: 6 })
    .toBuffer();
  return new Response(new Uint8Array(picture), {
    headers: { 'Content-Type': 'image/webp' },
  });
};
