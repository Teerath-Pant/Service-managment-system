import { PHOTOS } from '@/data/photos';

type Photo = (typeof PHOTOS)[keyof typeof PHOTOS];

/**
 * One onboarding page: three photos laid out its own way, two short facts and the copy.
 * fan: three cards fanned like a hand of cards. bento: a tall photo beside two small ones. tag: a wide photo with a
 * card of the facts on it.
 */
export type Slide = {
  id: string;
  layout: 'fan' | 'bento' | 'tag';
  title: string;
  body: string;
  photos: [Photo, Photo, Photo];
  facts: [string, string];
};

export const SLIDES: Slide[] = [
  {
    id: 'experts',
    layout: 'fan',
    title: 'Trusted experts\nat your doorstep',
    body: 'Cleaners, beauticians, electricians and more. Every professional is verified and trained.',
    photos: [PHOTOS.fullhome, PHOTOS.facial, PHOTOS.haircut],
    facts: ['4.8 average rating', 'Background checked'],
  },
  {
    id: 'instant',
    layout: 'bento',
    title: 'Book now or\npick a slot',
    body: 'Get a professional at your door in as little as 15 minutes, or schedule one for when it suits you.',
    photos: [PHOTOS.light, PHOTOS.switch, PHOTOS.fan],
    facts: ['At your door in 15 min', 'Slots from 8 AM'],
  },
  {
    id: 'prices',
    layout: 'tag',
    title: 'Fixed prices,\nno surprises',
    body: 'See the full price before you book. No hidden charges, ever.',
    photos: [PHOTOS.tap, PHOTOS.kitchen, PHOTOS.bathroom],
    facts: ['Upfront pricing', 'No hidden charges'],
  },
];
