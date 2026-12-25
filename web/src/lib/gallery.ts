// How a style's photos fill the gallery's grid: two columns on phones, four
// from tablets.
import type { MediaImage } from './sanity/types';

/** Landscape photos take two cells side by side; portraits take one. */
export const isWide = (item: MediaImage): boolean =>
  item.aspectRatio === 'editorial' || item.aspectRatio === 'hero';

/**
 * Which photos lead: shown two cells wide and two high, among the small ones.
 *
 * Each photo made a lead adds three cells, so making (cells mod 4) of them
 * leads always brings the total to full rows of four; the small ones left are
 * then even in number, which fills the phones' two columns too. Leads are the
 * 1st, 4th and 7th portraits, so each has small photos to sit beside.
 */
export function leadPhotos(items: MediaImage[]): Set<MediaImage> {
  const portraits = items.filter((item) => !isWide(item));
  const cells = items.length + (items.length - portraits.length);
  return new Set(
    [portraits[0], portraits[3], portraits[6]]
      .slice(0, cells % 4)
      .filter((item) => item !== undefined),
  );
}
