// Builds the mock's photos; goes away with the mock.
import type { AspectName, MediaImage } from './types';

/** `focus` is the photo's focal point as fractions of its width and height,
 *  as Sanity's hotspot will give it. */
export function photo(
  ref: string,
  alt: string,
  [x, y]: [number, number],
  aspectRatio: AspectName = 'portrait',
  caption?: string,
): MediaImage {
  return {
    kind: 'image',
    alt,
    caption,
    aspectRatio,
    image: {
      _type: 'image',
      asset: { _ref: ref },
      hotspot: { x, y, width: 0.3, height: 0.3 },
    },
  };
}
