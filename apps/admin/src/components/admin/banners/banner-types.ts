import { z } from "zod";

export const bannerKindSchema = z.enum(["offer", "advertisement"]);
export type BannerKind = z.infer<typeof bannerKindSchema>;

export const bannerItemSchema = z.object({
  id: z.string(),
  kind: bannerKindSchema,
  label: z.string(),
  title: z.string(),
  description: z.string(),
  priceText: z.string(),
  ctaText: z.string(),
  ctaLink: z.string(),
  image: z.string().nullable(),
  sortOrder: z.number(),
  isActive: z.boolean(),
  createdAt: z.string(),
});

export type BannerItem = z.infer<typeof bannerItemSchema>;

const STORAGE_KEY = "ps_admin_banners_v1";

export function loadStoredBanners(): BannerItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null || raw === "") {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    const result = z.array(bannerItemSchema).safeParse(parsed);
    return result.success ? result.data : [];
  } catch {
    return [];
  }
}

export function saveStoredBanners(items: BannerItem[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}
