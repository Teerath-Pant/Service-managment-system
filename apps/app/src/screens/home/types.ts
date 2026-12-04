import type { Art } from '@/components/ui/cover';
import type { Category } from '@/data/pros';

export type Service = { id: string; name: string; from: Category; price: number; duration: number; art: Art };

export type Promo = {
  id: string;
  eyebrow: string;
  title: string;
  cta: string;
  gradient: readonly [string, string];
  ink: string;
  pill: string;
  pillInk: string;
  art: Art;
};

export type PillKey = 'today' | 'top' | 'budget' | 'offers';
