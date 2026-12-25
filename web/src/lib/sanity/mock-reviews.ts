// Reviews by brides: the section's, in the order they appear, and the ones on the back of the opening's photos.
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
    _key: 'found',
    quote:
      'הייתי ממש מרוצה מהשירות. התקשיתי למצוא מאפרת וכבר התחלתי להרגיש קצת מוצפת ולחוצה, ואז מצאתי את שירי. היה כיף גדול בחברתה, ומהר מאוד מצאתי בדיוק את מה שחיפשתי.',
    author: 'נועה',
    sample: true,
  },
  {
    _key: 'shekel',
    quote:
      'ממליצה בחום, מההתחלה ועד הסוף. מאז שהחלטתי ללכת עם שירי לא התחרטתי לשנייה. התקשורת הייתה פשוטה, ודיברנו על הכול מראש. ביום עצמו שירי גרמה לי להרגיש מיוחדת, הקשיבה בדיוק למה שרציתי והרגיעה את כולם. אני כל כך מרוצה מהתוצאה. שווה כל שקל.',
    author: 'יעל',
    sample: true,
  },
  {
    _key: 'patient',
    quote:
      'הגעתי לשירי בלי לדעת מה אני רוצה, רק עם כמה תמונות בטלפון. היא הסתכלה, שאלה שאלות והסבירה הכול בסבלנות. בבוקר החתונה הרגשתי שאני בידיים טובות, וכשראיתי את עצמי במראה פשוט חייכתי.',
    author: 'תמר',
    sample: true,
  },
  {
    _key: 'myself',
    quote:
      'פחדתי שלא אזהה את עצמי עם איפור כלה, כי ביום־יום אני כמעט לא מתאפרת. שירי הבינה אותי מהמילה הראשונה. קיבלתי מראה עדין וזוהר, החברות שלי התלהבו, ובעלי אמר שאני נראית כמו עצמי, רק ביום הכי יפה שלי.',
    author: 'מיכל',
    sample: true,
  },
  {
    _key: 'trust',
    quote:
      'מהשיחה הראשונה הרגשתי שיש לי על מי לסמוך. שירי ענתה על כל שאלה, גם על הקטנות, והגיעה רגועה ועם חיוך. גם אמא שלי והאחיות שלי התאהבו בה. האיפור נשאר יפה עד סוף הערב, ואני ממליצה עליה לכל כלה.',
    author: 'נטע',
    sample: true,
  },
  {
    _key: 'morning',
    quote:
      'הבוקר של החתונה היה אחד החלקים הכי יפים של היום. שירי יצרה אווירה נעימה, צחקנו, שמענו מוזיקה, והלחץ פשוט נעלם. היא שמה לב לכל פרט ולא ויתרה עד שהייתי מאושרת מהתוצאה. לא הייתי משנה כלום.',
    author: 'ליהי',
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
