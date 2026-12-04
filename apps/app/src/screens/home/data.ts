// Home-only sample data. Professionals and categories live in @/data/pros.
import { APP_NAME } from '@/constants/app';
import { promos } from '@/constants/colors';
import { PHOTOS } from '@/data/photos';
import { ART } from '@/data/pros';

import type { PillKey, Promo, Service } from './types';

/** Popular services: one tap adds them to the cart. */
export const SERVICES: Service[] = [
  { id: 'bathroom', name: 'Bathroom deep clean', from: 'Cleaning', price: 449, duration: 60, art: { ...ART.Cleaning, image: PHOTOS.bathroom } },
  { id: 'acservice', name: 'AC jet service', from: 'AC repair', price: 599, duration: 45, art: { ...ART['AC repair'], image: PHOTOS.jet } },
  { id: 'facial', name: 'Glow facial', from: 'Salon for women', price: 899, duration: 60, art: { ...ART['Salon for women'], image: PHOTOS.facial } },
  { id: 'fan', name: 'Fan installation', from: 'Electrician', price: 149, duration: 30, art: { ...ART.Electrician, image: PHOTOS.fan } },
  { id: 'haircut', name: 'Haircut & beard', from: 'Men’s grooming', price: 349, duration: 45, art: { ...ART['Men’s grooming'], image: PHOTOS.beard } },
];

export const PROMOS: Promo[] = [
  { id: 'welcome', eyebrow: 'Welcome offer', title: 'Flat ₹150 off your\nfirst booking', cta: 'Use HOME150', ...promos.welcome, art: { ...ART.Cleaning, image: PHOTOS.kitchen } },
  { id: 'plus', eyebrow: `${APP_NAME} Plus`, title: '10% off every\nbooking, no visit fee', cta: 'Try 30 days', ...promos.plus, art: ART.Plumbing },
  { id: 'summer', eyebrow: 'Summer ready', title: 'AC service\nfrom ₹499', cta: 'Book now', ...promos.summer, art: ART['AC repair'] },
];

export const PILLS: { key: PillKey; label: string }[] = [
  { key: 'today', label: 'Available today' },
  { key: 'top', label: 'Rating 4.5+' },
  { key: 'budget', label: 'Under ₹500' },
  { key: 'offers', label: 'Offers' },
];
