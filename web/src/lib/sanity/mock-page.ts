// Mock content, replaced later by a typed GROQ query returning the same Page
// shape. Images are real Sanity assets uploaded by scripts/seed-media.mjs.
import { telHref } from '../phone';
import { mockGallery } from './mock-gallery';
import { photo } from './mock-photo';
import type { Action, Page, PaintedArt } from './types';

// Her number and WhatsApp link never enter the repo (parent spec §3.1): they
// come from .env for now, from Sanity's siteSettings later. The closing's
// action is a WhatsApp chat when she has one, else a call, else the booking
// placeholder.
const phone: string | undefined =
  import.meta.env.PUBLIC_CONTACT_PHONE || undefined;
const whatsapp: string | undefined =
  import.meta.env.PUBLIC_CONTACT_WHATSAPP || undefined;
const firstMessage = 'היי שירי, אשמח לבדוק אם התאריך שלי פנוי';
const contact: Action = whatsapp
  ? {
      label: 'לבדיקת תאריך בוואטסאפ',
      href: `${whatsapp}?text=${encodeURIComponent(firstMessage)}`,
      kind: 'whatsapp',
    }
  : {
      label: 'לבדיקת תאריך פנוי',
      href: phone ? telHref(phone) : '#booking',
    };

// Her painting (the main spray), as two aligned transparent layers. The IDs
// are Sanity's content hashes of the prepared files; they resolve once the
// files are uploaded with scripts/seed-media.mjs.
const art = {
  line: {
    _type: 'image',
    asset: {
      _ref: 'image-db096159a2154d1d2a8560dbc42dc2d81bc31367-2000x1493-png',
    },
  },
  color: {
    _type: 'image',
    asset: {
      _ref: 'image-27b2596cd848435ffd3f0f91adf354c62c627354-2000x1493-png',
    },
  },
} satisfies PaintedArt;

export const mockPage: Page = {
  sections: [
    {
      _type: 'hero',
      _key: 'hero',
      name: 'שירי מועלם',
      subtitle: 'איפור כלות וערב',
      scrollCue: 'גללי',
      art,
    },
    {
      _type: 'portfolio',
      _key: 'portfolio',
      title: 'רגעים של יופי',
      intro:
        'כל כלה מקבלת מראה שנבנה רק בשבילה, מהפגישה הראשונה ועד הבוקר של החתונה.',
      flowers: art.line,
      blocks: [
        {
          _type: 'scene',
          _key: 'bride',
          media: photo(
            'image-d19f80c6bbefa6d99facc9034b5fefc7c8427092-1075x1280-jpg',
            'כלה בחלוק סאטן עונדת עגיל לפני החופה',
            [0.46, 0.05],
          ),
        },
        {
          _type: 'text',
          _key: 'morning',
          title: 'הבוקר שלך, בקצב שלך',
          body: 'את מתיישבת, ואני דואגת לכל השאר. שקט, ריח של פרחים ומראה שמרגיש כמוך, רק ביום הכי יפה שלך.',
        },
        {
          _type: 'pair',
          _key: 'details',
          items: [
            photo(
              'image-f4e09c99bd3332242a87b7eacb46b6bf8e46f2fe-720x1280-jpg',
              'כלה צוחקת בזמן האיפור בחצר',
              [0.47, 0.27],
            ),
            photo(
              'image-c6f2051e5b92b3b72365b892f7ea985c49469c17-769x960-jpg',
              'תקריב של כלה בזמן איפור השפתיים',
              [0.45, 0.42],
            ),
          ],
        },
        {
          _type: 'text',
          _key: 'lasting',
          title: 'איפור שמחזיק עד הריקוד האחרון',
          body: 'חומרים עדינים לעור, עבודת יד ותשומת לב לכל פרט, כדי שתיראי נפלא בכל תמונה, גם בסוף הערב.',
          statement: true,
        },
        {
          _type: 'scene',
          _key: 'portrait',
          media: photo(
            'image-1b5ca4c517c9211915b0acd8990608149caa9d49-960x1280-jpg',
            'כלה מחייכת בשמש עם קשת פרחים בשיער',
            [0.6, 0],
          ),
        },
        mockGallery,
        {
          _type: 'closing',
          _key: 'closing',
          title: 'נשמח להיות חלק מהיום שלך',
          body: 'חתונה, חינה או ערב מיוחד: ספרי לי על התאריך ועל השמלה, ונבנה יחד את המראה שלך.',
          // Until the booking section (Cal.com, parent spec §3) is built.
          action: contact,
          phone,
        },
      ],
    },
  ],
};
