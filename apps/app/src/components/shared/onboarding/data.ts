import { BadgeCheck, CalendarClock, IndianRupee, ShieldCheck, Sparkles, Star, Timer, Wallet, Zap, type LucideIcon } from 'lucide-react-native';

import type { Art } from '@/components/shared/ui/cover';
import { tiles } from '@/constants/colors';
import { PHOTOS } from '@/data/photos';

export type Chip = { icon: LucideIcon; label: string };
export type Slide = { id: string; title: string; body: string; art: Art; chips: [Chip, Chip] };

export const SLIDES: Slide[] = [
  {
    id: 'experts',
    title: 'Trusted experts\nat your doorstep',
    body: 'Cleaners, beauticians, electricians and more. Every professional is verified and trained.',
    art: { icon: Sparkles, ...tiles.cleaning, image: PHOTOS.fullhome },
    chips: [
      { icon: Star, label: '4.8 average rating' },
      { icon: ShieldCheck, label: 'Background checked' },
    ],
  },
  {
    id: 'instant',
    title: 'Book now or\npick a slot',
    body: 'Get a professional at your door in as little as 15 minutes, or schedule one for when it suits you.',
    art: { icon: Zap, ...tiles.electrician, image: PHOTOS.light },
    chips: [
      { icon: Timer, label: 'At your door in 15 min' },
      { icon: CalendarClock, label: 'Slots from 8 AM' },
    ],
  },
  {
    id: 'prices',
    title: 'Fixed prices,\nno surprises',
    body: 'See the price before you book, and pay only after the job is done.',
    art: { icon: BadgeCheck, ...tiles.plumbing, image: PHOTOS.tap },
    chips: [
      { icon: IndianRupee, label: 'Upfront pricing' },
      { icon: Wallet, label: 'Pay after service' },
    ],
  },
];
