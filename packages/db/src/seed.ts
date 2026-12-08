// Sample catalog data for local development. Safe to re-run: existing rows
// (matched by slug / name / code) are left alone.
// Run: pnpm db:seed
import dotenv from "dotenv";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import {
  coupons,
  packageAddons,
  packageFeatures,
  serviceCategories,
  servicePackages,
  serviceSubCategories,
} from "./schema";

dotenv.config({ path: "../../apps/server/.env" });

const { DATABASE_URL } = process.env;
if (!DATABASE_URL) throw new TypeError("DATABASE_URL is not defined");

const client = postgres(DATABASE_URL, { connection: { timezone: "UTC" } });
const db = drizzle({ client });

type Pkg = {
  name: string;
  description: string;
  durationMinutes: number;
  basePrice: string;
  discountPrice?: string;
  isFeatured?: boolean;
  features: string[];
  addons?: [string, string][];
};

type Catalog = {
  name: string;
  slug: string;
  icon: string;
  isFeatured?: boolean;
  subs: { name: string; slug: string; description: string; packages: Pkg[] }[];
}[];

const catalog: Catalog = [
  {
    name: "AC Repair & Service",
    slug: "ac-repair",
    icon: "❄️",
    isFeatured: true,
    subs: [
      {
        name: "AC Service",
        slug: "ac-service",
        description: "Routine servicing for split and window ACs",
        packages: [
          {
            name: "Split AC Foam Jet Service",
            description: "Deep cleaning of indoor and outdoor units",
            durationMinutes: 60,
            basePrice: "699",
            discountPrice: "549",
            isFeatured: true,
            features: ["Foam jet cleaning", "Filter wash", "Drain pipe check", "Cooling check"],
            addons: [["Anti-rust coating", "199"], ["Extra AC unit", "499"]],
          },
          {
            name: "Window AC Service",
            description: "Complete cleaning of window AC",
            durationMinutes: 45,
            basePrice: "499",
            features: ["Filter cleaning", "Coil cleaning", "Cooling check"],
          },
        ],
      },
      {
        name: "AC Repair",
        slug: "ac-repair-fix",
        description: "Diagnosis and repair of AC issues",
        packages: [
          {
            name: "AC Not Cooling Repair",
            description: "Diagnosis and fix for low cooling",
            durationMinutes: 90,
            basePrice: "399",
            features: ["Full diagnosis", "Minor repairs included", "30-day warranty"],
            addons: [["Gas refill (R32)", "2499"]],
          },
        ],
      },
    ],
  },
  {
    name: "Cleaning",
    slug: "cleaning",
    icon: "🧹",
    isFeatured: true,
    subs: [
      {
        name: "Home Deep Cleaning",
        slug: "home-deep-cleaning",
        description: "Top-to-bottom cleaning of your home",
        packages: [
          {
            name: "1 BHK Deep Cleaning",
            description: "Full home deep cleaning for 1 BHK",
            durationMinutes: 240,
            basePrice: "3499",
            discountPrice: "2999",
            isFeatured: true,
            features: ["Floor scrubbing", "Kitchen degreasing", "Bathroom cleaning", "Window & fan cleaning"],
            addons: [["Balcony cleaning", "299"], ["Fridge cleaning", "349"]],
          },
          {
            name: "2 BHK Deep Cleaning",
            description: "Full home deep cleaning for 2 BHK",
            durationMinutes: 360,
            basePrice: "4999",
            discountPrice: "4299",
            features: ["Floor scrubbing", "Kitchen degreasing", "Bathroom cleaning", "Window & fan cleaning"],
          },
        ],
      },
      {
        name: "Bathroom Cleaning",
        slug: "bathroom-cleaning",
        description: "Stain and hard-water removal",
        packages: [
          {
            name: "Bathroom Deep Clean",
            description: "Per bathroom intense cleaning",
            durationMinutes: 60,
            basePrice: "599",
            features: ["Tile & grout scrubbing", "Hard-water stain removal", "Fittings polish"],
          },
        ],
      },
    ],
  },
  {
    name: "Electrician",
    slug: "electrician",
    icon: "💡",
    subs: [
      {
        name: "Switch & Wiring",
        slug: "switch-wiring",
        description: "Switchboards, sockets and wiring",
        packages: [
          {
            name: "Switchboard Repair",
            description: "Repair or replace a switchboard",
            durationMinutes: 30,
            basePrice: "149",
            features: ["Switch replacement", "Loose connection fix"],
          },
          {
            name: "Fan Installation",
            description: "Ceiling fan installation",
            durationMinutes: 45,
            basePrice: "249",
            features: ["Fan mounting", "Wiring connection", "Regulator fitting"],
            addons: [["Fan box fitting", "149"]],
          },
        ],
      },
    ],
  },
  {
    name: "Plumbing",
    slug: "plumbing",
    icon: "🔧",
    subs: [
      {
        name: "Taps & Leakage",
        slug: "taps-leakage",
        description: "Tap, pipe and leakage fixes",
        packages: [
          {
            name: "Tap Repair / Replacement",
            description: "Fix leaking or broken taps",
            durationMinutes: 30,
            basePrice: "149",
            features: ["Washer replacement", "Leak check"],
          },
          {
            name: "Pipe Leakage Fix",
            description: "Fix leaks in exposed pipes",
            durationMinutes: 60,
            basePrice: "299",
            features: ["Leak detection", "Joint sealing", "Pressure check"],
          },
        ],
      },
    ],
  },
  {
    name: "Salon at Home",
    slug: "salon-at-home",
    icon: "💇",
    isFeatured: true,
    subs: [
      {
        name: "Men's Grooming",
        slug: "mens-grooming",
        description: "Haircut, shave and grooming at home",
        packages: [
          {
            name: "Haircut & Beard Styling",
            description: "Haircut with beard trim and styling",
            durationMinutes: 45,
            basePrice: "399",
            discountPrice: "349",
            features: ["Haircut", "Beard trim", "Hair wash"],
            addons: [["Head massage (15 min)", "149"]],
          },
        ],
      },
    ],
  },
];

async function getOrInsert<T extends { id: string }>(
  find: () => Promise<T[]>,
  insert: () => Promise<T[]>
): Promise<{ row: T; created: boolean }> {
  const [existing] = await find();
  if (existing) return { row: existing, created: false };
  const [row] = await insert();
  return { row: row!, created: true };
}

async function main() {
  let created = 0;

  for (const [i, cat] of catalog.entries()) {
    const c = await getOrInsert(
      () => db.select().from(serviceCategories).where(eq(serviceCategories.slug, cat.slug)),
      () =>
        db
          .insert(serviceCategories)
          .values({ name: cat.name, slug: cat.slug, icon: cat.icon, isFeatured: cat.isFeatured ?? false, sortOrder: i })
          .returning()
    );
    if (c.created) created++;

    for (const sub of cat.subs) {
      const s = await getOrInsert(
        () => db.select().from(serviceSubCategories).where(eq(serviceSubCategories.slug, sub.slug)),
        () =>
          db
            .insert(serviceSubCategories)
            .values({ categoryId: c.row.id, name: sub.name, slug: sub.slug, description: sub.description })
            .returning()
      );
      if (s.created) created++;

      for (const pkg of sub.packages) {
        const existing = await db
          .select()
          .from(servicePackages)
          .where(eq(servicePackages.subcategoryId, s.row.id));
        if (existing.some((p) => p.name === pkg.name)) continue;

        const [p] = await db
          .insert(servicePackages)
          .values({
            subcategoryId: s.row.id,
            name: pkg.name,
            description: pkg.description,
            durationMinutes: pkg.durationMinutes,
            basePrice: pkg.basePrice,
            discountPrice: pkg.discountPrice ?? null,
            isFeatured: pkg.isFeatured ?? false,
          })
          .returning();
        created++;

        await db
          .insert(packageFeatures)
          .values(pkg.features.map((title, displayOrder) => ({ packageId: p!.id, title, displayOrder })));
        if (pkg.addons?.length) {
          await db
            .insert(packageAddons)
            .values(pkg.addons.map(([name, price]) => ({ packageId: p!.id, name, price })));
        }
      }
    }
  }

  const now = new Date();
  const inOneYear = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);
  const couponRows = await db
    .insert(coupons)
    .values([
      { code: "WELCOME100", title: "₹100 off on your first booking", discountType: "fixed", discountValue: "100", minimumOrder: "499", startsAt: now, expiresAt: inOneYear },
      { code: "SAVE20", title: "20% off, up to ₹300", discountType: "percentage", discountValue: "20", maxDiscount: "300", minimumOrder: "999", usageLimit: 500, startsAt: now, expiresAt: inOneYear },
    ])
    .onConflictDoNothing()
    .returning();
  created += couponRows.length;

  console.log(created ? `Seed done: ${created} new rows (categories/subcategories/packages/coupons).` : "Seed: everything already present, nothing added.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => client.end());
