// Mock content, replaced later by a typed GROQ query returning the same Page
// shape. Images are real Sanity assets uploaded by scripts/seed-media.mjs.
import { telHref } from '../phone';
import { mockGallery } from './mock-gallery';
import { photo } from './mock-photo';
import { mockReviews, photoReview } from './mock-reviews';
import type { Action, MontagePhoto, Page, SanityImageRef } from './types';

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

// Her ink drawing of a spray, a transparent cut-out. The ID is Sanity's content
// hash of the prepared file (scripts/seed-media.mjs).
const flowers: SanityImageRef = {
  _type: 'image',
  asset: {
    _ref: 'image-db096159a2154d1d2a8560dbc42dc2d81bc31367-2000x1493-png',
  },
};

// What the opening's photos show, in their order there.
const looks: MontagePhoto['look'][] = [
  { text: 'גלים ארוכים, עור קורן ושפתיים בוורוד רך.', style: 'טבעי וזוהר' },
  { text: 'צמת כתר, ועיניים שהן כל הסיפור.', style: 'עיניים מעושנות' },
  { text: 'קאלות לבנות, בושם וטבעות.', style: 'הבוקר של החתונה' },
  { text: 'קוקו נמוך וגלי, עם צמה וסיכת פנינים.', style: 'שיער' },
  { text: 'קוקו גלי, עור זוהר וחיוך גדול.', style: 'טבעי וזוהר' },
  { text: 'מצח אל מצח, עם זר ורדים בגוני אפרסק.', style: 'יחד' },
  { text: 'אסוף נמוך ורך, עם קצוות שנופלים חופשי.', style: 'שיער' },
  { text: 'קוקו בלונדיני גלי, עם סרט לבן.', style: 'שיער' },
];

export const mockPage: Page = {
  sections: [
    {
      _type: 'hero',
      _key: 'hero',
      name: 'שירי מועלם',
      subtitle: 'איפור כלות וערב',
      lead: 'יום החתונה מתחיל הרבה לפני החופה. הוא מתחיל בכיסא מול המראה, בנשימה עמוקה ובמישהי שרואה אותך. אני כאן כדי שכל רגע ביום הזה יהיה שלך.',
      photos: [
        photo(
          'image-37c2b5495b797967284a581f1616c98c1c0122eb-960x1280-jpg',
          'כלה עם איפור טבעי וגלים ארוכים בהירים',
          [0.5, 0.24],
        ),
        photo(
          'image-46e8bb7f5899725309dfde56605a4331a59bf162-640x640-jpg',
          'כלה עם צמת כתר ועיניים מודגשות נשענת על ידיה',
          [0.5, 0.45],
          'avatar',
        ),
        photo(
          'image-43b69c644479438f628a54032182a9ac1e945a6b-736x1103-jpg',
          'זר קאלות, בושם וטבעות על שולחן לבן',
          [0.5, 0.55],
          'avatar',
        ),
        photo(
          'image-302c3899a3156f48e00bea9be4585217085f0b91-863x1280-jpg',
          'קוקו נמוך וגלי עם צמה וסיכת פנינים',
          [0.42, 0.4],
        ),
        photo(
          'image-c0319e5c8f32f169fa5fb8f326d14c53665b289a-960x1280-jpg',
          'כלה עם קוקו גלי מחייכת בשמלת סאטן',
          [0.5, 0.22],
          'avatar',
        ),
        photo(
          'image-7a09bab517a3127150c43d4d396dc2040423efb2-852x1280-jpg',
          'חתן וכלה מצח אל מצח עם זר ורדים',
          [0.47, 0.35],
        ),
        photo(
          'image-900957e548595169089a8eb504963cc9b631ebc3-960x1280-jpg',
          'שיער כהה באסוף נמוך, מבט מאחור',
          [0.4, 0.28],
        ),
        photo(
          'image-2ce37aadf66769895b8b047a41c9c9fd298cf913-960x1280-jpg',
          'קוקו בלונדיני גלי עם סרט לבן',
          [0.4, 0.4],
          'avatar',
        ),
      ].map((media, i) => ({
        media,
        look: looks[i]!,
        review: photoReview(i),
      })),
    },
    {
      _type: 'portfolio',
      _key: 'portfolio',
      title: 'רגעים של יופי',
      intro: [
        'כל כלה מגיעה עם סיפור אחר, והמראה שלה נבנה רק בשבילה.',
        'אני אוהבת להקשיב לפני שאני פותחת את תיק האיפור: מה גורם לך להרגיש יפה, מה את אוהבת בפנים שלך, ואיך את רוצה להיזכר ביום הזה. משם הכול מתחיל.',
      ],
      flowers,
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
          body: [
            'את מתיישבת, ואני דואגת לכל השאר. שקט, ריח של פרחים, ומראה שהוא כולו את.',
            'זה הזמן שלך לצחוק עם מי שאוהבים אותך, ולתת לבוקר להתארך קצת. וכשתקומי מהכיסא, תפגשי במראה את עצמך, זוהרת.',
          ],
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
          body: [
            'חומרים עדינים לעור ותשומת לב לכל פרט, כדי שתיראי נפלא בכל תמונה, גם בסוף הערב.',
            'דמעות של אושר וחיבוקים חזקים: תני לעצמך להתרגש מהכול, בלי לחשוב על האיפור.',
          ],
          statement: true,
        },
        {
          _type: 'scene',
          _key: 'portrait',
          media: photo(
            'image-8785e4aeb0f0099ed0c3b7afd2f0b6a3acad9f6f-960x1280-jpg',
            'כלה עם גלים כהים בחלוק סאטן לילך',
            [0.36, 0.12],
          ),
        },
        mockGallery,
        {
          _type: 'steps',
          _key: 'steps',
          title: 'מההודעה הראשונה ועד החופה',
          media: photo(
            'image-a6c016a9d134f4da8304713f71af851c4275cef4-1024x1280-jpg',
            'כלה בחלוק סאטן ליד ערכת איפור פתוחה וצבעונים צהובים',
            [0.5, 0.5],
          ),
          steps: [
            {
              title: 'מתחילות להכיר',
              body: 'את כותבת לי ומספרת על היום, על השמלה ועל מה שאת אוהבת. אין שאלה קטנה מדי.',
            },
            {
              title: 'בונות את המראה שלך',
              body: 'מסתכלות יחד על תמונות, חושבות על גוונים ועל הדגשים, ומדייקות עד שאת שלמה עם התוצאה.',
            },
            {
              title: 'מתרגשות',
              body: 'בבוקר החתונה נשאר לך רק לשבת וליהנות. אני כבר יודעת בדיוק מה את צריכה.',
            },
          ],
        },
        {
          _type: 'reviews',
          _key: 'reviews',
          title: 'מה כלות מספרות',
          items: mockReviews,
        },
        {
          _type: 'closing',
          _key: 'closing',
          title: 'אשמח להיות חלק מהיום שלך',
          body: [
            'חתונה, חינה או ערב מיוחד: ספרי לי מתי ואיפה, ונתחיל משם.',
            'גם אם את עוד לא בטוחה מה בדיוק את רוצה, זה מקום מצוין להתחיל בו.',
          ],
          // Until the booking section (Cal.com, parent spec §3) is built.
          action: contact,
          phone,
        },
      ],
    },
  ],
};
