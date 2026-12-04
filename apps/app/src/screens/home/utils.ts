import type { Category, Mode, Pro } from '@/data/pros';

import type { PillKey } from './types';

/** Add `v` if missing, remove it if present. */
export function toggle<T>(list: T[], v: T) {
  return list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
}

type Filters = { category: Category | null; term: string; pills: PillKey[]; mode: Mode };

export function filterPros(pros: Pro[], { category, term, pills, mode }: Filters) {
  return pros.filter(
    (p) =>
      (category === null || p.categories.includes(category)) &&
      (term === '' || `${p.name} ${p.blurb} ${p.categories.join(' ')}`.toLowerCase().includes(term)) &&
      (!pills.includes('today') || (mode === 'scheduled' ? p.today : p.arrive <= 60)) &&
      (!pills.includes('top') || p.rating >= 4.5) &&
      (!pills.includes('budget') || p.from < 500) &&
      (!pills.includes('offers') || !!p.offer),
  );
}

/** Schedule features the best rated; Instant features whoever can arrive first. */
export function featuredPros(pros: Pro[], mode: Mode, limit = 5) {
  return [...pros].sort((a, b) => (mode === 'scheduled' ? b.rating - a.rating : a.arrive - b.arrive)).slice(0, limit);
}
