// Reviews by brides: the section's, in the order they appear (the first is set
// large), and the ones on the back of the opening's photos.
//
// To add a real one: { quote, author } with no `sample` (plus a _key in the
// section's list), and only words a bride wrote and agreed to have here. On a
// photo, only by the bride in it, and up to 60 characters. Everything marked
// `sample` is placeholder copy under an invented name: it shows while
// developing and is left out of the live site, where a photo without a review
// turns over to a line about its look instead (mock-page.ts). Delete the samples once the real ones are in. Replaced
// by the GROQ query along with mock-page.ts.
import type { MontagePhoto, Review } from './types';

const reviews: Review[] = [
  {
    _key: 'patient',
    quote:
      'שירי הייתה סבלנית, קשובה ומצחיקה, ועברה איתי על הכול עד שהייתי שלמה עם הבחירה.',
    author: 'נועה',
    sample: true,
  },
  {
    _key: 'lasted',
    quote:
      'האיפור החזיק מעמד בחופה, בדמעות ובכל הריקודים. בסוף הערב עוד שאלו אותי מי איפרה אותי.',
    author: 'יעל',
    sample: true,
  },
  {
    _key: 'natural',
    quote:
      'ביקשתי משהו טבעי ופחדתי שיהיה כבד מדי. קיבלתי בדיוק את מה שדמיינתי, והעור שלי נראה מואר בכל תמונה.',
    author: 'תמר',
    sample: true,
  },
  {
    _key: 'family',
    quote:
      'גם אמא שלי והאחיות שלי התאהבו בה. היא הביאה איתה שקט ושמחה, ושמה לב לכל דבר קטן.',
    author: 'מיכל',
    sample: true,
  },
];

const showSamples =
  import.meta.env.DEV || import.meta.env.PUBLIC_SAMPLE_REVIEWS === '1';

const mayShow = (r: { sample?: boolean }) => showSamples || !r.sample;

/** What may show on this build: a build for the live site has no samples. */
export const mockReviews = reviews.filter(mayShow);

// By the photo's place in the montage (mock-page.ts).
const onPhotos: MontagePhoto['review'][] = [
  {
    quote: 'עברה שנה, ואני עדיין מחייכת כשאני רואה את התמונות.',
    author: 'רוני',
    sample: true,
  },
  {
    quote: 'רציתי עיניים חזקות בלי להרגיש מחופשת. יצא בול.',
    author: 'רותם',
    sample: true,
  },
  {
    quote: 'הכול היה מוכן בזמן, ואפילו נשאר זמן לקפה.',
    author: 'הדר',
    sample: true,
  },
  {
    quote: 'הצמה נשארה במקום גם אחרי שעתיים של ריקודים.',
    author: 'מאיה',
    sample: true,
  },
  {
    quote: 'צחקנו כל הבוקר, ושכחתי שאני אמורה להילחץ.',
    author: 'דנה',
    sample: true,
  },
  {
    quote: 'האיפור נראה מעולה גם באור יום וגם בתמונות.',
    author: 'ענבר',
    sample: true,
  },
  {
    quote: 'ביקשתי משהו פשוט ונקי, וקיבלתי בדיוק את זה.',
    author: 'אביגיל',
    sample: true,
  },
  {
    quote: 'הסרט בשיער היה רעיון של שירי. הכי אהבתי.',
    author: 'עדי',
    sample: true,
  },
];

export const photoReview = (place: number): MontagePhoto['review'] => {
  const review = onPhotos[place];
  return review && mayShow(review) ? review : undefined;
};
