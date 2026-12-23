// Catalog from the backend: category > sub-category > package (packages/rpc-contract/src/service-*.ts).
import { useEffect, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { RPCClientOutputs } from '@/lib/shared/rpc-types';
import { AirVent, Bug, Hammer, PaintRoller, Scissors, Sparkles, Wrench, Zap, Flower2 } from 'lucide-react-native';

import type { Art } from '@/components/shared/ui/cover';
import { tiles } from '@/constants/colors';
import { API_URL } from '@/lib/shared/auth-client';
import { rpc } from '@/lib/shared/rpc';

export type Category = RPCClientOutputs['services']['categories']['get'];
export type SubCategory = RPCClientOutputs['services']['subCategories']['get'];
export type Package = RPCClientOutputs['services']['packages']['get'];

// ponytail: the list APIs page at 100 and don't filter inactive rows; add server-side filters when the catalog grows.
const ALL = { page: 1, pageSize: 100 };
const active = <T extends { isActive: boolean }>(list: T[] | undefined) => (list ?? []).filter((x) => x.isActive);

export const useCategories = () => {
  const q = useQuery(rpc.services.categories.list.queryOptions({ input: ALL }));
  return { ...q, data: active(q.data?.items) };
};

export const useSubCategories = (categoryId: string | null) => {
  const q = useQuery({
    ...rpc.services.subCategories.list.queryOptions({ input: { ...ALL, category: { id: categoryId ?? '' } } }),
    enabled: !!categoryId,
  });
  return { ...q, data: active(q.data?.items) };
};

/** Every sub-category (all categories), for search. */
export const useAllSubCategories = () => {
  const q = useQuery(rpc.services.subCategories.list.queryOptions({ input: ALL }));
  return { ...q, data: active(q.data?.items) };
};

/** Categories the admin features on home, each with its packages (same call as the web home page). */
export const useHomeFeatured = () => {
  const q = useQuery(rpc.services.categories.homeFeatured.queryOptions());
  return { ...q, data: active(q.data).map((c) => ({ ...c, packages: active(c.packages) })).filter((c) => c.packages.length) };
};

export const useCategory = (id: string) => useQuery(rpc.services.categories.get.queryOptions({ input: { id } }));
/** Packages of one sub-category, every package (for search), or only the featured ones. */
export const usePackages = (filter: { subCategoryId?: string; featured?: boolean } = {}) => {
  const q = useQuery(
    rpc.services.packages.list.queryOptions({
      input: { ...ALL, subCategory: filter.subCategoryId ? { id: filter.subCategoryId } : undefined, isFeatured: filter.featured },
    }),
  );
  return { ...q, data: active(q.data?.items) };
};

/**
 * Search over the catalog, done by the server: it matches a package's name and text and its
 * sub-category's and category's names, and every typed word must start a word there
 * ("ac" finds "AC", not "surface"). The field shows each letter at once; the request waits
 * for a short pause in typing, and the last results stay on screen while the next ones load.
 * Categories whose name matches are picked from the list already on the phone.
 */
export const useSearch = (query: string) => {
  const categories = useCategories();
  const typed = query.trim();
  const [term, setTerm] = useState(typed);
  useEffect(() => {
    const id = setTimeout(() => setTerm(typed), typed ? 250 : 0);
    return () => clearTimeout(id);
  }, [typed]);

  const found = useQuery({
    ...rpc.services.packages.list.queryOptions({ input: { page: 1, pageSize: 40, search: term } }),
    enabled: !!term,
    placeholderData: keepPreviousData,
  });
  const words = term.toLowerCase().split(/\s+/).filter(Boolean);
  const hit = (text: string) => {
    const tokens = text.toLowerCase().split(/[^a-z0-9]+/);
    return words.every((w) => tokens.some((t) => t.startsWith(w)));
  };
  const results = term ? active(found.data?.items) : [];
  // Categories whose name matches, shown above the services as a shortcut.
  const matchedCategories = words.length ? categories.data.filter((c) => hit(c.name)) : [];
  // Pending while the pause has not ended or the answer is on its way.
  return { term, results, matchedCategories, isPending: !!typed && (typed !== term || found.isFetching) };
};

export const usePackage = (id: string) => useQuery(rpc.services.packages.get.queryOptions({ input: { id } }));

/** A package's add-ons; one query key, so the product page and the cart share the cache. */
export const addonsOptions = (id: string) => rpc.services.packages.addons.list.queryOptions({ input: { ...ALL, package: { id } } });

export const usePackageExtras = (id: string) => {
  const features = useQuery(rpc.services.packages.features.list.queryOptions({ input: { ...ALL, package: { id } } }));
  const addons = useQuery(addonsOptions(id));
  return {
    features: [...(features.data?.items ?? [])].sort((a, b) => a.displayOrder - b.displayOrder),
    addons: active(addons.data?.items),
  };
};

/** Prices come as decimal strings; `mrp` is the struck-out price when there is a discount. */
export function priceOf(p: Pick<Package, 'basePrice' | 'discountPrice'>) {
  const base = Number(p.basePrice);
  const deal = p.discountPrice === null ? null : Number(p.discountPrice);
  return deal !== null && deal < base ? { price: deal, mrp: base } : { price: base, mrp: undefined };
}

/** A package in the shape the cards and the cart use. */
export function toService(p: Package, from = '') {
  return { id: p.id, name: p.name, from, duration: p.durationMinutes, art: artFor(p.name, p.image), ...priceOf(p) };
}

/**
 * Image URLs are saved with the server's own host (often localhost), which a phone can't reach.
 * ponytail: swaps only a localhost origin for API_URL's; serve images from a public CDN in production.
 */
export function imageUri(url: string | null | undefined) {
  if (!url) return undefined;
  return url.replace(/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/, new URL(API_URL).origin);
}

// Icon tile shown while there is no photo, picked from words in the name.
const FALLBACKS: [RegExp, Art][] = [
  [/clean|wash|sofa|bath|kitchen/i, { icon: Sparkles, ...tiles.cleaning }],
  [/salon|beauty|spa|facial|wax/i, { icon: Flower2, ...tiles.salon }],
  [/hair|groom|barber|men/i, { icon: Scissors, ...tiles.grooming }],
  [/\bac\b|air|cool|appliance|purifier/i, { icon: AirVent, ...tiles.ac }],
  [/plumb|tap|leak|water/i, { icon: Wrench, ...tiles.plumbing }],
  [/electric|wiring|fan|light/i, { icon: Zap, ...tiles.electrician }],
  [/carpent|wood|furniture|door/i, { icon: Hammer, ...tiles.carpenter }],
  [/paint|wall/i, { icon: PaintRoller, ...tiles.painting }],
  [/pest|termite|bug/i, { icon: Bug, ...tiles.pest }],
];

export function artFor(name: string, image?: string | null): Art {
  const base = FALLBACKS.find(([re]) => re.test(name))?.[1] ?? { icon: Sparkles, ...tiles.cleaning };
  const uri = imageUri(image);
  return uri ? { ...base, image: { uri } } : base;
}
