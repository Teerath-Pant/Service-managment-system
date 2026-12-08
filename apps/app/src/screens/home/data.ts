// Home offer cards. The catalog itself comes from the backend (@/lib/catalog).
// ponytail: static banners; the backend has no promotions API yet.
import { APP_NAME } from '@/constants/app';
import { promos } from '@/constants/colors';
import { PHOTOS } from '@/data/photos';
import { ART } from '@/data/pros';

import type { Promo } from './types';

export const PROMOS: Promo[] = [
  { id: 'welcome', eyebrow: 'Welcome offer', title: 'Flat ₹150 off your\nfirst booking', cta: 'Use HOME150', ...promos.welcome, art: { ...ART.Cleaning, image: PHOTOS.kitchen } },
  { id: 'plus', eyebrow: `${APP_NAME} Plus`, title: '10% off every\nbooking, no visit fee', cta: 'Try 30 days', ...promos.plus, art: ART.Plumbing },
  { id: 'summer', eyebrow: 'Summer ready', title: 'AC service\nfrom ₹499', cta: 'Book now', ...promos.summer, art: ART['AC repair'] },
];
