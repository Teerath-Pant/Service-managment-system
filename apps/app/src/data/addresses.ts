// Sample saved addresses. Replace with the user's addresses from the API.
import type { ImageSourcePropType } from 'react-native';
import { Briefcase, Heart, House, type LucideIcon } from 'lucide-react-native';

import { PHOTOS } from './photos';

export type Address = { id: string; label: string; street: string; detail: string; icon: LucideIcon; image?: ImageSourcePropType };

export const ADDRESSES: Address[] = [
  { id: 'home', label: 'Home', street: '12 Lotus Residency', detail: 'Flat 4B · Indiranagar, Bengaluru', icon: House, image: PHOTOS.placeHome },
  { id: 'work', label: 'Work', street: 'Tower B, Tech Park', detail: 'Floor 9 · Whitefield, Bengaluru', icon: Briefcase, image: PHOTOS.placeWork },
  { id: 'parents', label: 'Parents’ place', street: '7 Rose Villa', detail: 'Ring the top bell · Koramangala', icon: Heart, image: PHOTOS.placeFamily },
];
