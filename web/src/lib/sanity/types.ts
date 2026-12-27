// Content shapes mirrored from the future Sanity schema (parent spec §7, §8).
// The mock page in mock-page.ts and, later, the GROQ query both produce these.

export interface SanityImageRef {
  _type: 'image';
  asset: { _ref: string };
  hotspot?: { x: number; y: number; width: number; height: number };
}

/** Names of the locked aspect ratios in theme-contract.css. */
export type AspectName = 'hero' | 'portrait' | 'editorial' | 'avatar';

export interface MediaImage {
  kind: 'image';
  alt: string;
  /** Shown with the photo, when it needs a word: before and after, say. */
  caption?: string;
  aspectRatio: AspectName;
  image: SanityImageRef;
}

/** What a bride wrote, in her words. */
/** A picture of the site's own, not from Sanity: a watercolour painted by the
 *  build (lib/paint.ts). */
export interface LocalImage {
  kind: 'local';
  src: string;
  alt: string;
  aspectRatio: AspectName;
}

export interface Review {
  _key: string;
  /** One paragraph. */
  quote: string;
  author: string;
  /** Placeholder copy, not a real bride's words: left out of the live site
   *  (mock-reviews.ts). */
  sample?: boolean;
}

/** A photo in the opening: a card that turns over to a few words. */
export interface MontagePhoto {
  media: MediaImage;
  /** What is in the photo, and the gallery style it belongs to; up to 60
   *  characters. On the back until there is a review. */
  look: { text: string; style: string };
  /** By the bride in this very photo; up to 60 characters. */
  review?: Omit<Review, '_key'>;
}

export interface HeroSection {
  _type: 'hero';
  _key: string;
  name: string;
  subtitle: string;
  /** A few warm lines under her name. */
  lead?: string;
  /** Her photos, in the montage's slot order (see Hero.astro). */
  photos: MontagePhoto[];
}

/** A full-screen photo the story passes through. */
export interface StoryScene {
  _type: 'scene';
  _key: string;
  media: MediaImage;
}

/** A text section that scrolls over the photos. */
export interface StoryText {
  _type: 'text';
  _key: string;
  title: string;
  /** Paragraphs, in order; the same in every block below. */
  body: string[];
  /** Set it larger and centred, as the story's statement line. */
  statement?: boolean;
}

/** Two photos side by side. */
export interface StoryPair {
  _type: 'pair';
  _key: string;
  items: [MediaImage, MediaImage];
}

/** One makeup style in the gallery, with its photos in order. */
export interface GalleryStyle {
  /** Also names the style's link target on the page, so Latin letters. */
  _key: string;
  name: string;
  description: string;
  items: MediaImage[];
}

/** Her photos in a grid, by style; each opens in a full-screen carousel. */
export interface StoryGallery {
  _type: 'gallery';
  _key: string;
  title: string;
  body: string[];
  styles: GalleryStyle[];
}

/** How it goes, step by step, beside a photo. */
export interface StorySteps {
  _type: 'steps';
  _key: string;
  title: string;
  media: MediaImage;
  steps: { title: string; body: string }[];
}

/** What brides say; the first one is set large. */
export interface StoryReviews {
  _type: 'reviews';
  _key: string;
  title: string;
  items: Review[];
}

/** A link to act on; where it points comes from Sanity, never the code. */
export interface Action {
  label: string;
  href: string;
  /** A WhatsApp chat: shown with its mark, opened in the app or a new tab. */
  kind?: 'whatsapp';
}

/** The last words of the story, with the one clear action. */
export interface StoryClosing {
  _type: 'closing';
  _key: string;
  title: string;
  body: string[];
  action: Action;
  /** Her number, shown under the action; from siteSettings (parent spec §5). */
  phone?: string;
}

export type StoryBlock =
  | StoryScene
  | StoryText
  | StoryPair
  | StoryGallery
  | StorySteps
  | StoryReviews
  | StoryClosing;

export interface PortfolioSection {
  _type: 'portfolio';
  _key: string;
  title: string;
  intro?: string[];
  /** Her ink drawing, shown in black and white behind the text sections. */
  flowers?: SanityImageRef;
  /** In reading order; she can reorder, add and remove them. */
  blocks: StoryBlock[];
}

export type PageSection = HeroSection | PortfolioSection;

export interface Page {
  sections: PageSection[];
}
