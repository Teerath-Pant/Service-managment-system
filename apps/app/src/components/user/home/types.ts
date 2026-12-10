import type { Art } from '@/components/shared/ui/cover';

/** A package as a card shows it. `from` is the line under the name. */
export type Service = { id: string; name: string; from: string; price: number; mrp?: number; duration: number; art: Art };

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
