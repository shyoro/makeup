// Mock gallery content: her photos, by style. Replaced by the GROQ query along
// with mock-page.ts. She can rename, reorder and move photos between styles;
// the grid lays itself out from the data (lib/gallery.ts).
import { photo } from './mock-photo';
import type { StoryGallery } from './types';

export const mockGallery: StoryGallery = {
  _type: 'gallery',
  _key: 'gallery',
  title: 'לכל כלה סגנון משלה',
  body: 'מראה טבעי וזוהר, עיניים מעושנות או משהו רך ורומנטי. בחרי תמונה כדי לראות אותה מקרוב.',
  styles: [
    {
      _key: 'natural',
      name: 'טבעי וזוהר',
      description: 'עור קורן, סומק עדין ושפתיים בגוון רך.',
      items: [
        photo(
          'image-37c2b5495b797967284a581f1616c98c1c0122eb-960x1280-jpg',
          'כלה עם איפור טבעי וגלים ארוכים בהירים',
          [0.5, 0.24],
        ),
        photo(
          'image-c0319e5c8f32f169fa5fb8f326d14c53665b289a-960x1280-jpg',
          'כלה עם קוקו גלי מחייכת בשמלת סאטן',
          [0.5, 0.22],
        ),
        photo(
          'image-d35cf0e216413b21bfc074df06c6dafb37b698bf-960x1280-jpg',
          'כלה עם גלים ארוכים ושפתיים ורודות',
          [0.56, 0.26],
        ),
        photo(
          'image-c8ca370b053f45496ab129ce3c04b83daea77442-640x960-jpg',
          'כלה עם איפור רך ושיער אסוף בזמן ההכנות',
          [0.54, 0.33],
        ),
        photo(
          'image-569198a3dd5eefcbe6990950354be96c7a6b01fd-960x1280-jpg',
          'כלה מחייכת בחלוק לבן עם תלתלים ארוכים',
          [0.65, 0.25],
        ),
        photo(
          'image-d19f80c6bbefa6d99facc9034b5fefc7c8427092-1075x1280-jpg',
          'כלה בחלוק סאטן עונדת עגיל',
          [0.46, 0.22],
        ),
        photo(
          'image-1b5ca4c517c9211915b0acd8990608149caa9d49-960x1280-jpg',
          'כלה מחייכת בשמש עם קשת פרחים בשיער',
          [0.6, 0.2],
        ),
        photo(
          'image-0c44582660f45469a230d3f07619dda8bdc31ac8-1280x853-jpg',
          'אותה כלה לפני האיפור ואחריו',
          [0.5, 0.15],
          'editorial',
          'לפני ואחרי',
        ),
      ],
    },
    {
      _key: 'smoky',
      name: 'עיניים מעושנות',
      description: 'מבט עמוק ושפתיים בגוון טבעי.',
      items: [
        photo(
          'image-5c87ed5e252b0af6f9ef02892159a679e1f3095b-853x1280-jpg',
          'כלה בלונדינית בתחרה עם עיניים מעושנות ושיער אסוף',
          [0.57, 0.42],
        ),
        photo(
          'image-46e8bb7f5899725309dfde56605a4331a59bf162-640x640-jpg',
          'כלה עם צמת כתר, עיניים מעושנות ועגילי פנינה',
          [0.45, 0.4],
        ),
        photo(
          'image-8785e4aeb0f0099ed0c3b7afd2f0b6a3acad9f6f-960x1280-jpg',
          'כלה עם גלים כהים ועיניים מודגשות בגווני חום',
          [0.4, 0.3],
        ),
        photo(
          'image-0a51c81e7f34c80bea43b79c49087cfec77e4a3e-960x658-jpg',
          'כלה עם עיניים מעושנות שוכבת על ספת עור',
          [0.5, 0.35],
          'editorial',
        ),
      ],
    },
    {
      _key: 'romantic',
      name: 'רך ורומנטי',
      description: 'גוונים ורדרדים, תחרה ושיער פזור.',
      items: [
        photo(
          'image-3676e51808d72e65f00c15e0a5374eb2e66b7391-640x960-jpg',
          'כלה בשמלת תחרה על רקע חבילות קש',
          [0.64, 0.26],
        ),
        photo(
          'image-c6f2051e5b92b3b72365b892f7ea985c49469c17-769x960-jpg',
          'תקריב של כלה בזמן איפור השפתיים',
          [0.45, 0.45],
        ),
        photo(
          'image-2b8e57bcc890757cffdd4fdfca4d9f6613eaa969-640x960-jpg',
          'כלה בשמלת תחרה נשענת על דלת זכוכית',
          [0.38, 0.3],
        ),
        photo(
          'image-44e3e720ed29e5a4d1d56e5d5ab874ced471ea82-640x960-jpg',
          'דיוקן כלה בשחור לבן מבעד לחלון',
          [0.48, 0.33],
        ),
        photo(
          'image-cd21999724f022949a8a75026048dfaa877d6fe4-768x1024-jpg',
          'כלה יושבת על ספסל לבן וסוגרת את הנעל',
          [0.54, 0.35],
        ),
      ],
    },
    {
      _key: 'hair',
      name: 'שיער',
      description: 'קוקו גלי, צמות ואסופים, עם סיכה או סרט לסיום.',
      items: [
        photo(
          'image-302c3899a3156f48e00bea9be4585217085f0b91-863x1280-jpg',
          'קוקו נמוך וגלי עם צמה וסיכת פנינים',
          [0.42, 0.4],
        ),
        photo(
          'image-2ce37aadf66769895b8b047a41c9c9fd298cf913-960x1280-jpg',
          'קוקו בלונדיני גלי עם סרט לבן',
          [0.4, 0.45],
        ),
        photo(
          'image-900957e548595169089a8eb504963cc9b631ebc3-960x1280-jpg',
          'שיער כהה באסוף נמוך, מבט מאחור',
          [0.4, 0.28],
        ),
        photo(
          'image-a6c016a9d134f4da8304713f71af851c4275cef4-1024x1280-jpg',
          'שיער ארוך וגלי חצי אסוף עם סיכת פרחים',
          [0.49, 0.5],
        ),
        photo(
          'image-c7d2dd9dce0558c6ddc4cdefb87618e67fa9f43b-852x1280-jpg',
          'כלה עם פקעת גבוהה וסיכה, ליד שולחן ביליארד',
          [0.36, 0.16],
        ),
      ],
    },
    {
      _key: 'morning',
      name: 'הבוקר של החתונה',
      description: 'רגעי ההכנות, והפרטים שמחכים לצידך.',
      items: [
        photo(
          'image-f4e09c99bd3332242a87b7eacb46b6bf8e46f2fe-720x1280-jpg',
          'כלה צוחקת בזמן האיפור בחצר',
          [0.47, 0.27],
        ),
        photo(
          'image-bf50e7631bdc77797c4a4270e6950c7f55b6e022-1063x1063-jpg',
          'צללית של כלה מתיזה בושם מול נוף העיר',
          [0.65, 0.4],
        ),
        photo(
          'image-c7179055d558f1a6558b7ffa987c2a6cc0cd5375-960x1280-jpg',
          'כלה מחייכת בזמן מריחת סומק ליד החלון',
          [0.5, 0.3],
        ),
        photo(
          'image-ab2f4d4b12a9fb8da713d932d6a6e4a01560f931-853x1280-jpg',
          'נעלי כלה על שולחן, והכלה ליד החלון מאחור',
          [0.5, 0.45],
        ),
        photo(
          'image-fc94b8c96fc95eeea42bf5584ce34b6d62d0b2ae-952x1280-jpg',
          'יד בשרוול מנצנץ מחזיקה נעלי כלה',
          [0.4, 0.55],
        ),
        photo(
          'image-43b69c644479438f628a54032182a9ac1e945a6b-736x1103-jpg',
          'זר קאלות, בושם וטבעות על שולחן לבן',
          [0.5, 0.5],
        ),
        photo(
          'image-a1e23d6ae2d680f306487d0915ea1620b42a23e0-700x933-jpg',
          'זר ורדים ונעליים לפני שמלת כלה תלויה',
          [0.5, 0.6],
        ),
        photo(
          'image-073f40bdb98fd40f8c99f4bde7ebaa60ee73835d-720x1280-jpg',
          'נעלי פנינים, תכשיטים וזר סחלבים',
          [0.5, 0.45],
        ),
        photo(
          'image-544c0185a4a4f119099a264b542a7b65f2045dd0-800x1199-jpg',
          'שמלת כלה תלויה מעל נעליים וזר לבן',
          [0.5, 0.6],
        ),
        photo(
          'image-4281b365bded477282de9c4ba2b4f070e4f67f16-960x640-jpg',
          'שמלת כלה תלויה מול חלון',
          [0.35, 0.45],
          'editorial',
        ),
      ],
    },
    {
      _key: 'together',
      name: 'יחד',
      description: 'זוגות, ביום שלהם.',
      items: [
        photo(
          'image-7a09bab517a3127150c43d4d396dc2040423efb2-852x1280-jpg',
          'חתן וכלה מצח אל מצח עם זר ורדים',
          [0.47, 0.35],
        ),
        photo(
          'image-13109b6cc5f0c535cc3a61d80fdd325dd225c17a-953x953-jpg',
          'חתן וכלה מתנשקים ליד שולחן ביליארד',
          [0.6, 0.3],
        ),
        photo(
          'image-8f67c9567a7afe5645cc8014f85eabc1f9d0cd72-720x1280-jpg',
          'חתן וכלה עם הינומה מחייכים למצלמה',
          [0.5, 0.27],
        ),
        photo(
          'image-92f9fbad612dd0eeb2bfa1f9ad64c32d2ab05690-960x640-jpg',
          'כלה מחבקת את החתן מאחור בשדה ירוק',
          [0.5, 0.4],
          'editorial',
        ),
        photo(
          'image-73caa2e22720b965994a4544a99b12d37c405643-960x640-jpg',
          'חתן וכלה הולכים יד ביד על גשר',
          [0.45, 0.45],
          'editorial',
        ),
        photo(
          'image-6acc0e510518ab574ec2d2fdfb608b37ddc7af6b-1280x853-jpg',
          'חתן וכלה צוחקים בשביל בטבע',
          [0.55, 0.45],
          'editorial',
        ),
      ],
    },
  ],
};
