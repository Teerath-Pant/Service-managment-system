// Sample catalogue shared by every screen. Replace with API responses; `image` takes a require() or { uri }.
import {
  AirVent,
  Armchair,
  Bath,
  Bed,
  Brush,
  Bug,
  BugOff,
  CookingPot,
  DoorOpen,
  Droplet,
  Droplets,
  Fan,
  Flower2,
  Hammer,
  Hand,
  House,
  Lightbulb,
  PaintRoller,
  Paintbrush,
  Plug,
  Scissors,
  ShowerHead,
  Snowflake,
  Sparkles,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react-native';

import type { ImageSourcePropType } from 'react-native';

import type { Art } from '@/components/ui/cover';
import { tiles } from '@/constants/colors';
import { PHOTOS } from '@/data/photos';

/** Schedule a slot, or get someone at the door now. */
export type Mode = 'scheduled' | 'instant';

export type Category =
  | 'Cleaning'
  | 'Salon for women'
  | 'Men’s grooming'
  | 'AC repair'
  | 'Plumbing'
  | 'Electrician'
  | 'Carpenter'
  | 'Painting'
  | 'Pest control';

/** One bookable job a professional offers. `mrp` is the price before the offer. */
export type ProService = { id: string; name: string; price: number; mrp?: number; duration: number; icon: LucideIcon; image?: ImageSourcePropType };

export type Pro = {
  id: string;
  name: string;
  categories: Category[];
  blurb: string;
  about: string;
  rating: number;
  /** Jobs done, as shown. */
  jobs: string;
  /** Starting price in rupees. */
  from: number;
  /** Typical visit length in minutes. */
  duration: number;
  /** Next free slot when scheduling. */
  slot: string;
  today: boolean;
  /** Minutes to the door when booking instantly. */
  arrive: number;
  /** Extra fee in rupees when booking instantly. */
  instantFee: number;
  km: number;
  verified: boolean;
  offer?: string;
  art: Art;
  services: ProService[];
  /** Slots from `SLOTS` that are already taken. */
  booked: string[];
};

export const ART: Record<Category, Art> = {
  Cleaning: { icon: Sparkles, ...tiles.cleaning, image: PHOTOS.fullhome },
  'Salon for women': { icon: Flower2, ...tiles.salon, image: PHOTOS.facial },
  'Men’s grooming': { icon: Scissors, ...tiles.grooming, image: PHOTOS.haircut },
  'AC repair': { icon: AirVent, ...tiles.ac, image: PHOTOS.jet },
  Plumbing: { icon: Wrench, ...tiles.plumbing, image: PHOTOS.tap },
  Electrician: { icon: Zap, ...tiles.electrician, image: PHOTOS.light },
  Carpenter: { icon: Hammer, ...tiles.carpenter, image: PHOTOS.repair },
  Painting: { icon: PaintRoller, ...tiles.painting, image: PHOTOS.room },
  'Pest control': { icon: Bug, ...tiles.pest, image: PHOTOS.cockroach },
};

export const CATEGORIES = Object.keys(ART) as Category[];

/** Daily time slots a professional can be booked for. */
export const SLOTS = ['9 AM', '11 AM', '1 PM', '3 PM', '5 PM', '7 PM'];

export const PROS: Pro[] = [
  {
    id: 'sparkle', name: 'Sparkle Home Cleaning', categories: ['Cleaning'], blurb: 'Full home · Kitchen · Bathroom deep clean',
    about: 'Trained teams with their own machines and eco-safe chemicals. They move furniture, scrub grout and leave every surface dry and spotless, then walk you through the result before they leave.',
    rating: 4.8, jobs: '12k', from: 499, duration: 120, slot: 'Today, 4 PM', today: true, arrive: 25, instantFee: 49, km: 1.2, verified: true, offer: '20% off', art: ART.Cleaning,
    services: [
      { id: 'bathroom', name: 'Bathroom deep clean', price: 499, mrp: 599, duration: 60, icon: Bath, image: PHOTOS.bathroom },
      { id: 'kitchen', name: 'Kitchen deep clean', price: 799, mrp: 999, duration: 90, icon: CookingPot, image: PHOTOS.kitchen },
      { id: 'fullhome', name: 'Full home cleaning', price: 2499, mrp: 3099, duration: 240, icon: House, image: PHOTOS.fullhome },
    ],
    booked: ['1 PM'],
  },
  {
    id: 'glow', name: 'Glow Studio at Home', categories: ['Salon for women'], blurb: 'Waxing · Facials · Threading · Manicure',
    about: 'Certified beauticians who bring single-use kits, fresh towels and salon-grade products. Every visit starts with a quick skin check so the treatment suits you.',
    rating: 4.9, jobs: '8.4k', from: 699, duration: 60, slot: 'Today, 6 PM', today: true, arrive: 40, instantFee: 79, km: 2.0, verified: true, offer: '₹100 off', art: ART['Salon for women'],
    services: [
      { id: 'facial', name: 'Glow facial', price: 699, mrp: 799, duration: 60, icon: Sparkles, image: PHOTOS.facial },
      { id: 'waxing', name: 'Arms & legs waxing', price: 899, mrp: 999, duration: 50, icon: Flower2, image: PHOTOS.waxing },
      { id: 'mani', name: 'Manicure & pedicure', price: 999, mrp: 1099, duration: 75, icon: Hand, image: PHOTOS.mani },
    ],
    booked: ['11 AM', '5 PM'],
  },
  {
    id: 'coolair', name: 'CoolAir Experts', categories: ['AC repair'], blurb: 'AC service · Gas refill · Installation',
    about: 'Split and window AC specialists. Jet-pump cleaning, a full cooling check and a written report after every visit.',
    rating: 4.7, jobs: '6.1k', from: 549, duration: 75, slot: 'Tomorrow, 10 AM', today: false, arrive: 45, instantFee: 99, km: 3.1, verified: true, art: ART['AC repair'],
    services: [
      { id: 'jet', name: 'AC jet service', price: 549, duration: 45, icon: AirVent, image: PHOTOS.jet },
      { id: 'gas', name: 'Gas refill', price: 2499, duration: 90, icon: Snowflake, image: PHOTOS.gas },
      { id: 'install', name: 'AC installation', price: 1499, duration: 120, icon: Wrench, image: PHOTOS.install },
    ],
    booked: ['9 AM'],
  },
  {
    id: 'fixit', name: 'FixIt Plumbing', categories: ['Plumbing'], blurb: 'Tap & leak repair · Blockage · Fittings',
    about: 'Leaks, blockages and new fittings fixed on the first visit. Spare parts at printed MRP, with a bill for every part.',
    rating: 4.6, jobs: '4.3k', from: 199, duration: 45, slot: 'Today, 2 PM', today: true, arrive: 20, instantFee: 49, km: 0.8, verified: true, offer: 'Free visit', art: ART.Plumbing,
    services: [
      { id: 'tap', name: 'Tap & leak repair', price: 199, duration: 30, icon: Droplet, image: PHOTOS.tap },
      { id: 'drain', name: 'Drain blockage', price: 349, duration: 45, icon: ShowerHead, image: PHOTOS.drain },
      { id: 'fitting', name: 'Bathroom fitting', price: 499, duration: 60, icon: Bath, image: PHOTOS.fitting },
    ],
    booked: [],
  },
  {
    id: 'brightwire', name: 'BrightWire Electricals', categories: ['Electrician'], blurb: 'Switches · Fans · Wiring · Inverter',
    about: 'Licensed electricians for everyday fixes, from a dead switch to a whole room of new lights.',
    rating: 4.5, jobs: '5.7k', from: 149, duration: 30, slot: 'Today, 3 PM', today: true, arrive: 15, instantFee: 39, km: 0.6, verified: false, art: ART.Electrician,
    services: [
      { id: 'switch', name: 'Switch & socket repair', price: 149, duration: 30, icon: Plug, image: PHOTOS.switch },
      { id: 'fan', name: 'Fan installation', price: 199, duration: 30, icon: Fan, image: PHOTOS.fan },
      { id: 'light', name: 'Light fitting', price: 249, duration: 45, icon: Lightbulb, image: PHOTOS.light },
    ],
    booked: ['3 PM', '5 PM'],
  },
  {
    id: 'trimbar', name: 'Trim Bar for Men', categories: ['Men’s grooming'], blurb: 'Haircut · Beard styling · Massage',
    about: 'Barbers with salon experience who bring their own cape, sanitised tools and a clean-up kit.',
    rating: 4.7, jobs: '3.9k', from: 299, duration: 45, slot: 'Today, 7 PM', today: true, arrive: 30, instantFee: 49, km: 1.5, verified: true, offer: '15% off', art: ART['Men’s grooming'],
    services: [
      { id: 'haircut', name: 'Haircut', price: 299, mrp: 349, duration: 30, icon: Scissors, image: PHOTOS.haircut },
      { id: 'beard', name: 'Haircut & beard', price: 449, mrp: 529, duration: 45, icon: Brush, image: PHOTOS.beard },
      { id: 'massage', name: 'Head massage', price: 399, mrp: 469, duration: 30, icon: Hand, image: PHOTOS.massage },
    ],
    booked: ['7 PM'],
  },
  {
    id: 'woodcraft', name: 'WoodCraft Carpenters', categories: ['Carpenter'], blurb: 'Furniture repair · Door & lock · Assembly',
    about: 'Carpenters for repairs, hinges, locks and flat-pack assembly. They bring the drill; you keep the spare screws.',
    rating: 4.4, jobs: '2.2k', from: 249, duration: 60, slot: 'Tomorrow, 11 AM', today: false, arrive: 50, instantFee: 59, km: 2.6, verified: false, art: ART.Carpenter,
    services: [
      { id: 'repair', name: 'Furniture repair', price: 249, duration: 60, icon: Hammer, image: PHOTOS.repair },
      { id: 'door', name: 'Door & lock fix', price: 299, duration: 45, icon: DoorOpen, image: PHOTOS.door },
      { id: 'assembly', name: 'Furniture assembly', price: 499, duration: 90, icon: Armchair, image: PHOTOS.assembly },
    ],
    booked: ['9 AM', '11 AM'],
  },
  {
    id: 'colorcoat', name: 'ColorCoat Painters', categories: ['Painting'], blurb: 'Wall painting · Waterproofing · Texture',
    about: 'Painters who cover your furniture, tape every edge and clean up before they leave. Colour consultation included.',
    rating: 4.6, jobs: '1.4k', from: 1999, duration: 480, slot: 'Sat, 9 AM', today: false, arrive: 90, instantFee: 0, km: 4.0, verified: true, offer: '10% off', art: ART.Painting,
    services: [
      { id: 'room', name: 'One room painting', price: 1999, mrp: 2199, duration: 480, icon: PaintRoller, image: PHOTOS.room },
      { id: 'water', name: 'Waterproofing', price: 2999, mrp: 3299, duration: 360, icon: Droplets, image: PHOTOS.water },
      { id: 'texture', name: 'Texture wall', price: 3499, mrp: 3899, duration: 480, icon: Paintbrush, image: PHOTOS.texture },
    ],
    booked: ['1 PM', '3 PM', '5 PM'],
  },
  {
    id: 'safenest', name: 'SafeNest Pest Control', categories: ['Pest control', 'Cleaning'], blurb: 'Cockroach · Termite · Bed bugs',
    about: 'Odourless treatments that are safe around children and pets, with a free follow-up visit within 30 days.',
    rating: 4.5, jobs: '2.8k', from: 899, duration: 90, slot: 'Tomorrow, 9 AM', today: false, arrive: 60, instantFee: 99, km: 3.4, verified: true, art: ART['Pest control'],
    services: [
      { id: 'cockroach', name: 'Cockroach control', price: 899, duration: 90, icon: Bug, image: PHOTOS.cockroach },
      { id: 'termite', name: 'Termite treatment', price: 1999, duration: 180, icon: BugOff, image: PHOTOS.termite },
      { id: 'bedbug', name: 'Bed bug treatment', price: 1499, duration: 120, icon: Bed, image: PHOTOS.bedbug },
    ],
    booked: [],
  },
];
