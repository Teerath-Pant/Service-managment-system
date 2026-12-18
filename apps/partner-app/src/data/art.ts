// Local tiles for the auth screens' hero art (no server data there).
import { AirVent, Flower2, Hammer, PaintRoller, Sparkles, Wrench } from 'lucide-react-native';

import type { Art } from '@/components/shared/ui/cover';
import { tiles } from '@/constants/colors';
import { PHOTOS } from '@/data/photos';

export const ART = {
  Cleaning: { icon: Sparkles, ...tiles.cleaning, image: PHOTOS.fullhome },
  'Salon for women': { icon: Flower2, ...tiles.salon, image: PHOTOS.facial },
  'AC repair': { icon: AirVent, ...tiles.ac, image: PHOTOS.jet },
  Plumbing: { icon: Wrench, ...tiles.plumbing, image: PHOTOS.tap },
  Carpenter: { icon: Hammer, ...tiles.carpenter, image: PHOTOS.repair },
  Painting: { icon: PaintRoller, ...tiles.painting, image: PHOTOS.room },
} satisfies Record<string, Art>;
