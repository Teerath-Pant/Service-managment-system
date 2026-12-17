// // Dummy data for local development: the service catalog, coupons, and
// // ready-to-use accounts (admin, customers, approved partners in Rudrapur).
// // Safe to re-run: existing rows (matched by slug / name / code / email) are
// // left alone.
// // After a DB reset: pnpm db:migrate, then pnpm db:seed
// //
// // Logins (password for all: Password@123)
// //   admin     admin@premiumserve.test
// //   customer  rahul@premiumserve.test, priya@premiumserve.test
// //   partner   amit.partner@premiumserve.test, suresh.partner@premiumserve.test,
// //             neha.partner@premiumserve.test
// import { randomBytes, scrypt } from "node:crypto";

// import dotenv from "dotenv";
// import { eq, inArray } from "drizzle-orm";
// import { drizzle } from "drizzle-orm/postgres-js";
// import postgres from "postgres";

// import { seedCatalog } from "./catalog-seed";
// import {
//   accounts,
//   addresses,
//   coupons,
//   customerProfiles,
//   partnerAvailability,
//   partnerLocations,
//   partnerProfiles,
//   partnerServices,
//   servicePackages,
//   users,
// } from "./schema";

// dotenv.config({ path: "../../apps/server/.env" });

// const { DATABASE_URL } = process.env;
// if (!DATABASE_URL) throw new TypeError("DATABASE_URL is not defined");

// const client = postgres(DATABASE_URL, { connection: { timezone: "UTC" } });
// const db = drizzle({ client });

// type Pkg = {
//   name: string;
//   description: string;
//   durationMinutes: number;
//   basePrice: string;
//   discountPrice?: string;
//   isFeatured?: boolean;
//   features: string[];
//   addons?: [string, string][];
// };

// type Catalog = {
//   name: string;
//   slug: string;
//   icon: string;
//   isFeatured?: boolean;
//   subs: { name: string; slug: string; description: string; packages: Pkg[] }[];
// }[];

// const catalog: Catalog = [
//   {
//     name: "AC Repair & Service",
//     slug: "ac-repair",
//     icon: "❄️",
//     isFeatured: true,
//     subs: [
//       {
//         name: "AC Service",
//         slug: "ac-service",
//         description: "Routine servicing for split and window ACs",
//         packages: [
//           {
//             name: "Split AC Foam Jet Service",
//             description: "Deep cleaning of indoor and outdoor units",
//             durationMinutes: 60,
//             basePrice: "699",
//             discountPrice: "549",
//             isFeatured: true,
//             features: ["Foam jet cleaning", "Filter wash", "Drain pipe check", "Cooling check"],
//             addons: [["Anti-rust coating", "199"], ["Extra AC unit", "499"]],
//           },
//           {
//             name: "Window AC Service",
//             description: "Complete cleaning of window AC",
//             durationMinutes: 45,
//             basePrice: "499",
//             features: ["Filter cleaning", "Coil cleaning", "Cooling check"],
//           },
//         ],
//       },
//       {
//         name: "AC Repair",
//         slug: "ac-repair-fix",
//         description: "Diagnosis and repair of AC issues",
//         packages: [
//           {
//             name: "AC Not Cooling Repair",
//             description: "Diagnosis and fix for low cooling",
//             durationMinutes: 90,
//             basePrice: "399",
//             features: ["Full diagnosis", "Minor repairs included", "30-day warranty"],
//             addons: [["Gas refill (R32)", "2499"]],
//           },
//         ],
//       },
//     ],
//   },
//   {
//     name: "Cleaning",
//     slug: "cleaning",
//     icon: "🧹",
//     isFeatured: true,
//     subs: [
//       {
//         name: "Home Deep Cleaning",
//         slug: "home-deep-cleaning",
//         description: "Top-to-bottom cleaning of your home",
//         packages: [
//           {
//             name: "1 BHK Deep Cleaning",
//             description: "Full home deep cleaning for 1 BHK",
//             durationMinutes: 240,
//             basePrice: "3499",
//             discountPrice: "2999",
//             isFeatured: true,
//             features: ["Floor scrubbing", "Kitchen degreasing", "Bathroom cleaning", "Window & fan cleaning"],
//             addons: [["Balcony cleaning", "299"], ["Fridge cleaning", "349"]],
//           },
//           {
//             name: "2 BHK Deep Cleaning",
//             description: "Full home deep cleaning for 2 BHK",
//             durationMinutes: 360,
//             basePrice: "4999",
//             discountPrice: "4299",
//             features: ["Floor scrubbing", "Kitchen degreasing", "Bathroom cleaning", "Window & fan cleaning"],
//           },
//         ],
//       },
//       {
//         name: "Bathroom Cleaning",
//         slug: "bathroom-cleaning",
//         description: "Stain and hard-water removal",
//         packages: [
//           {
//             name: "Bathroom Deep Clean",
//             description: "Per bathroom intense cleaning",
//             durationMinutes: 60,
//             basePrice: "599",
//             features: ["Tile & grout scrubbing", "Hard-water stain removal", "Fittings polish"],
//           },
//         ],
//       },
//     ],
//   },
//   {
//     name: "Electrician",
//     slug: "electrician",
//     icon: "💡",
//     subs: [
//       {
//         name: "Switch & Wiring",
//         slug: "switch-wiring",
//         description: "Switchboards, sockets and wiring",
//         packages: [
//           {
//             name: "Switchboard Repair",
//             description: "Repair or replace a switchboard",
//             durationMinutes: 30,
//             basePrice: "149",
//             features: ["Switch replacement", "Loose connection fix"],
//           },
//           {
//             name: "Fan Installation",
//             description: "Ceiling fan installation",
//             durationMinutes: 45,
//             basePrice: "249",
//             features: ["Fan mounting", "Wiring connection", "Regulator fitting"],
//             addons: [["Fan box fitting", "149"]],
//           },
//         ],
//       },
//     ],
//   },
//   {
//     name: "Plumbing",
//     slug: "plumbing",
//     icon: "🔧",
//     subs: [
//       {
//         name: "Taps & Leakage",
//         slug: "taps-leakage",
//         description: "Tap, pipe and leakage fixes",
//         packages: [
//           {
//             name: "Tap Repair / Replacement",
//             description: "Fix leaking or broken taps",
//             durationMinutes: 30,
//             basePrice: "149",
//             features: ["Washer replacement", "Leak check"],
//           },
//           {
//             name: "Pipe Leakage Fix",
//             description: "Fix leaks in exposed pipes",
//             durationMinutes: 60,
//             basePrice: "299",
//             features: ["Leak detection", "Joint sealing", "Pressure check"],
//           },
//         ],
//       },
//     ],
//   },
//   {
//     name: "Salon at Home",
//     slug: "salon-at-home",
//     icon: "💇",
//     isFeatured: true,
//     subs: [
//       {
//         name: "Men's Grooming",
//         slug: "mens-grooming",
//         description: "Haircut, shave and grooming at home",
//         packages: [
//           {
//             name: "Haircut & Beard Styling",
//             description: "Haircut with beard trim and styling",
//             durationMinutes: 45,
//             basePrice: "399",
//             discountPrice: "349",
//             features: ["Haircut", "Beard trim", "Hair wash"],
//             addons: [["Head massage (15 min)", "149"]],
//           },
//         ],
//       },
//     ],
//   },
// ];

// // More categories. Only the category and sub-category names follow what other
// // local service sites list; durations, prices and text are our own
// // placeholders. Each sub-category gets one package named after it.
// const extraCategories: {
//   name: string;
//   slug: string;
//   icon: string;
//   minutes: number;
//   price: number;
//   subs: string[];
// }[] = [
//   { name: "Home Cleaning", slug: "home-cleaning", icon: "🏠", minutes: 240, price: 2499, subs: ["Furnished Apartment", "Unfurnished Apartment", "Furnished Villa", "Unfurnished Villa"] },
//   { name: "Sofa & Carpet", slug: "sofa-carpet", icon: "🛋️", minutes: 90, price: 799, subs: ["Sofa Cleaning", "Carpet Cleaning", "Bed Cleaning", "Chairs Cleaning"] },
//   { name: "Kitchen Cleaning", slug: "kitchen-cleaning", icon: "🍳", minutes: 120, price: 1299, subs: ["Deep Kitchen Cleaning", "Regular Kitchen Cleaning", "Appliance Cleaning"] },
//   { name: "Painting", slug: "painting", icon: "🎨", minutes: 480, price: 4999, subs: ["Full Home Painting", "1 Room & Ceiling", "Waterproofing & Putty", "Textures & Accents", "Wood & Metal Polish"] },
//   { name: "Carpenter", slug: "carpenter", icon: "🪚", minutes: 60, price: 349, subs: ["Furniture Repair", "Drill & Hang", "Door & Lock Fitting"] },
//   { name: "Home Maid", slug: "home-maid", icon: "🧹", minutes: 60, price: 249, subs: ["Sweep & Mop", "Dishwashing & Kitchen", "Dusting & Folding", "Full House Help"] },
//   { name: "Pest Control", slug: "pest-control", icon: "🐜", minutes: 90, price: 999, subs: ["Cockroach & Ant", "Complete Home Pest", "Termite Control"] },
//   { name: "Solar Panel Cleaning", slug: "solar-panel-cleaning", icon: "☀️", minutes: 90, price: 899, subs: ["Home Rooftop Solar", "Villa & Commercial", "Solar AMC Plans"] },
//   { name: "Laundry Service", slug: "laundry-service", icon: "🧺", minutes: 60, price: 299, subs: ["Wash & Fold", "Wash & Steam Iron", "Curtains & Shoes"] },
//   { name: "Car Cleaning", slug: "car-cleaning", icon: "🚗", minutes: 60, price: 499, subs: ["Exterior Foam Wash", "Inside-Out Spa", "Monthly Wash Plans"] },
//   { name: "Commercial Cleaning", slug: "commercial-cleaning", icon: "🏢", minutes: 240, price: 3999, subs: ["Office & Workstations", "Showroom & Retail", "Clinic, Salon & Pantry", "Monthly Office AMC"] },
// ];

// const slugOf = (text: string) =>
//   text
//     .toLowerCase()
//     .replace(/&/g, "and")
//     .replace(/[^a-z0-9]+/g, "-")
//     .replace(/^-|-$/g, "");

// for (const cat of extraCategories) {
//   catalog.push({
//     name: cat.name,
//     slug: cat.slug,
//     icon: cat.icon,
//     subs: cat.subs.map((sub) => ({
//       name: sub,
//       slug: `${cat.slug}-${slugOf(sub)}`,
//       description: `${sub} by a verified professional`,
//       packages: [
//         {
//           name: sub,
//           description: `${sub} at your doorstep`,
//           durationMinutes: cat.minutes,
//           basePrice: String(cat.price),
//           features: ["Verified professional", "Tools and equipment included", "Clean-up after the service"],
//         },
//       ],
//     })),
//   });
// }

// const PASSWORD = "Password@123";

// // Same hash as better-auth's email/password login (@better-auth/utils/password,
// // node build): scrypt N=16384 r=16 p=1, 64-byte key, stored as "salt:key" in hex.
// function hashPassword(password: string): Promise<string> {
//   const salt = randomBytes(16).toString("hex");
//   return new Promise((resolve, reject) => {
//     scrypt(password.normalize("NFKC"), salt, 64, { N: 16384, r: 16, p: 1, maxmem: 128 * 16384 * 16 * 2 }, (err, key) => {
//       if (err) reject(err);
//       else resolve(`${salt}:${key.toString("hex")}`);
//     });
//   });
// }

// // Rudrapur, inside the service area (packages/shared/src/service-area.ts).
// const RUDRAPUR = { city: "Rudrapur", state: "Uttarakhand", country: "India", postalCode: "263153" };

// const customers = [
//   { name: "Rahul Sharma", email: "rahul@premiumserve.test", phone: "9876500001", line1: "12, Awas Vikas Colony", lat: "28.9781", lng: "79.4012" },
//   { name: "Priya Verma", email: "priya@premiumserve.test", phone: "9876500002", line1: "45, Transit Camp", lat: "28.9702", lng: "79.3885" },
// ];

// const partners = [
//   { name: "Amit Kumar", email: "amit.partner@premiumserve.test", phone: "9876500101", years: 6, bio: "AC and electrical expert", lat: "28.9800", lng: "79.3950" },
//   { name: "Suresh Singh", email: "suresh.partner@premiumserve.test", phone: "9876500102", years: 4, bio: "Plumbing and home cleaning", lat: "28.9720", lng: "79.4050" },
//   { name: "Neha Joshi", email: "neha.partner@premiumserve.test", phone: "9876500103", years: 3, bio: "Home care and upholstery specialist", lat: "28.9690", lng: "79.3900" },
// ];

// const WORK_DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday"] as const;

// /**
//  * Lists every package with the seeded partners at random: each partner gets
//  * about 60% of them, and a package nobody got goes to one random partner, so
//  * none is left unserved. Safe to re-run: existing links are kept, only
//  * missing ones are added.
//  */
// async function seedPartnerServices() {
//   const partnerRows = await db
//     .select({ id: partnerProfiles.id })
//     .from(partnerProfiles)
//     .innerJoin(users, eq(users.id, partnerProfiles.userId))
//     .where(inArray(users.email, partners.map((p) => p.email)));
//   if (partnerRows.length === 0) return 0;

//   const packageRows = await db.select({ id: servicePackages.id }).from(servicePackages);
//   const existing = await db
//     .select({ partnerId: partnerServices.partnerId, packageId: partnerServices.packageId })
//     .from(partnerServices);
//   const linked = new Set(existing.map((e) => `${e.partnerId}:${e.packageId}`));
//   const covered = new Set(existing.map((e) => e.packageId));

//   const rows: { partnerId: string; packageId: string }[] = [];
//   for (const pkg of packageRows) {
//     const chosen = partnerRows.filter(() => Math.random() < 0.6);
//     if (chosen.length === 0 && !covered.has(pkg.id)) {
//       chosen.push(partnerRows[Math.floor(Math.random() * partnerRows.length)]!);
//     }
//     for (const partner of chosen) {
//       if (!linked.has(`${partner.id}:${pkg.id}`)) rows.push({ partnerId: partner.id, packageId: pkg.id });
//     }
//   }
//   for (let i = 0; i < rows.length; i += 500) {
//     await db.insert(partnerServices).values(rows.slice(i, i + 500));
//   }
//   return rows.length;
// }

// /** A user with an email/password login (as better-auth stores it); null if the email is taken. */
// async function insertLoginUser(u: { name: string; email: string; phone: string; role: "customer" | "partner" | "admin" }, passwordHash: string) {
//   const [taken] = await db.select({ id: users.id }).from(users).where(eq(users.email, u.email));
//   if (taken) return null;
//   const [user] = await db
//     .insert(users)
//     .values({ name: u.name, email: u.email, phone: u.phone, role: u.role, emailVerified: true })
//     .returning();
//   await db.insert(accounts).values({ userId: user!.id, accountId: user!.id, providerId: "credential", password: passwordHash });
//   return user!;
// }

// async function seedAccounts() {
//   const passwordHash = await hashPassword(PASSWORD);
//   let created = 0;

//   if (await insertLoginUser({ name: "Admin", email: "admin@premiumserve.test", phone: "9876500000", role: "admin" }, passwordHash)) created++;

//   for (const c of customers) {
//     const user = await insertLoginUser({ ...c, role: "customer" }, passwordHash);
//     if (!user) continue;
//     const [address] = await db
//       .insert(addresses)
//       .values({ userId: user.id, label: "Home", fullName: c.name, phone: c.phone, addressLine1: c.line1, ...RUDRAPUR, latitude: c.lat, longitude: c.lng, isDefault: true })
//       .returning();
//     await db.insert(customerProfiles).values({ userId: user.id, defaultAddressId: address!.id });
//     created++;
//   }

//   for (const p of partners) {
//     const user = await insertLoginUser({ name: p.name, email: p.email, phone: p.phone, role: "partner" }, passwordHash);
//     if (!user) continue;
//     const [profile] = await db
//       .insert(partnerProfiles)
//       .values({ userId: user.id, fullName: p.name, phone: p.phone, bio: p.bio, experienceYears: p.years, approvalStatus: "approved", onlineStatus: true })
//       .returning();
//     const partnerId = profile!.id;
//     await db.insert(partnerLocations).values({ partnerId, latitude: p.lat, longitude: p.lng, serviceRadiusKm: 15 });
//     await db.insert(partnerAvailability).values(WORK_DAYS.map((dayOfWeek) => ({ partnerId, dayOfWeek, startTime: "09:00", endTime: "19:00" })));

//     created++;
//   }

//   return created;
// }

// async function main() {
//   const { totalCreated } = await seedCatalog(db);
//   let created = totalCreated;

//   const now = new Date();
//   const inOneYear = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);
//   const couponRows = await db
//     .insert(coupons)
//     .values([
//       { code: "WELCOME100", title: "₹100 off on your first booking", discountType: "fixed", discountValue: "100", minimumOrder: "499", startsAt: now, expiresAt: inOneYear },
//       { code: "SAVE20", title: "20% off, up to ₹300", discountType: "percentage", discountValue: "20", maxDiscount: "300", minimumOrder: "999", usageLimit: 500, startsAt: now, expiresAt: inOneYear },
//     ])
//     .onConflictDoNothing()
//     .returning();
//   created += couponRows.length;

//   // After the catalog, so partners can list its packages.
//   const accountsCreated = await seedAccounts();
//   const serviceLinks = await seedPartnerServices();
//   if (serviceLinks) console.log(`Linked ${serviceLinks} package(s) to partners.`);

//   console.log(
//     created || accountsCreated
//       ? `Seed done: ${created} catalog/coupon rows, ${accountsCreated} accounts. Password for all accounts: ${PASSWORD}`
//       : "Seed: everything already present, nothing added."
//   );
// }

// main()
//   .catch((e) => {
//     console.error(e);
//     process.exitCode = 1;
//   })
//   .finally(() => client.end());


// Dummy data for local development: the service catalog, coupons, and
// ready-to-use accounts (admin, customers, approved partners in Rudrapur).
// Safe to re-run: existing rows (matched by slug / name / code / email) are
// left alone.
// After a DB reset: pnpm db:migrate, then pnpm db:seed
//
// Logins (password for all: Password@123)
//   admin     admin@premiumserve.test
//   customer  rahul@premiumserve.test, priya@premiumserve.test
//   partner   amit.partner@premiumserve.test, suresh.partner@premiumserve.test,
//             neha.partner@premiumserve.test
import { randomBytes, scrypt } from "node:crypto";

import dotenv from "dotenv";
import { eq, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import { seedCatalog } from "./catalog-seed";
import {
  accounts,
  addresses,
  coupons,
  customerProfiles,
  franchiseAreas,
  franchiseMembers,
  franchises,
  partnerAvailability,
  partnerLocations,
  partnerProfiles,
  partnerServices,
  servicePackages,
  users,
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

// More categories. Only the category and sub-category names follow what other
// local service sites list; durations, prices and text are our own
// placeholders. Each sub-category gets one package named after it.
const extraCategories: {
  name: string;
  slug: string;
  icon: string;
  minutes: number;
  price: number;
  subs: string[];
}[] = [
  { name: "Home Cleaning", slug: "home-cleaning", icon: "🏠", minutes: 240, price: 2499, subs: ["Furnished Apartment", "Unfurnished Apartment", "Furnished Villa", "Unfurnished Villa"] },
  { name: "Sofa & Carpet", slug: "sofa-carpet", icon: "🛋️", minutes: 90, price: 799, subs: ["Sofa Cleaning", "Carpet Cleaning", "Bed Cleaning", "Chairs Cleaning"] },
  { name: "Kitchen Cleaning", slug: "kitchen-cleaning", icon: "🍳", minutes: 120, price: 1299, subs: ["Deep Kitchen Cleaning", "Regular Kitchen Cleaning", "Appliance Cleaning"] },
  { name: "Painting", slug: "painting", icon: "🎨", minutes: 480, price: 4999, subs: ["Full Home Painting", "1 Room & Ceiling", "Waterproofing & Putty", "Textures & Accents", "Wood & Metal Polish"] },
  { name: "Carpenter", slug: "carpenter", icon: "🪚", minutes: 60, price: 349, subs: ["Furniture Repair", "Drill & Hang", "Door & Lock Fitting"] },
  { name: "Home Maid", slug: "home-maid", icon: "🧹", minutes: 60, price: 249, subs: ["Sweep & Mop", "Dishwashing & Kitchen", "Dusting & Folding", "Full House Help"] },
  { name: "Pest Control", slug: "pest-control", icon: "🐜", minutes: 90, price: 999, subs: ["Cockroach & Ant", "Complete Home Pest", "Termite Control"] },
  { name: "Solar Panel Cleaning", slug: "solar-panel-cleaning", icon: "☀️", minutes: 90, price: 899, subs: ["Home Rooftop Solar", "Villa & Commercial", "Solar AMC Plans"] },
  { name: "Laundry Service", slug: "laundry-service", icon: "🧺", minutes: 60, price: 299, subs: ["Wash & Fold", "Wash & Steam Iron", "Curtains & Shoes"] },
  { name: "Car Cleaning", slug: "car-cleaning", icon: "🚗", minutes: 60, price: 499, subs: ["Exterior Foam Wash", "Inside-Out Spa", "Monthly Wash Plans"] },
  { name: "Commercial Cleaning", slug: "commercial-cleaning", icon: "🏢", minutes: 240, price: 3999, subs: ["Office & Workstations", "Showroom & Retail", "Clinic, Salon & Pantry", "Monthly Office AMC"] },
];

const slugOf = (text: string) =>
  text
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

for (const cat of extraCategories) {
  catalog.push({
    name: cat.name,
    slug: cat.slug,
    icon: cat.icon,
    subs: cat.subs.map((sub) => ({
      name: sub,
      slug: `${cat.slug}-${slugOf(sub)}`,
      description: `${sub} by a verified professional`,
      packages: [
        {
          name: sub,
          description: `${sub} at your doorstep`,
          durationMinutes: cat.minutes,
          basePrice: String(cat.price),
          features: ["Verified professional", "Tools and equipment included", "Clean-up after the service"],
        },
      ],
    })),
  });
}

const PASSWORD = "Password@123";

// Same hash as better-auth's email/password login (@better-auth/utils/password,
// node build): scrypt N=16384 r=16 p=1, 64-byte key, stored as "salt:key" in hex.
function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  return new Promise((resolve, reject) => {
    scrypt(password.normalize("NFKC"), salt, 64, { N: 16384, r: 16, p: 1, maxmem: 128 * 16384 * 16 * 2 }, (err, key) => {
      if (err) reject(err);
      else resolve(`${salt}:${key.toString("hex")}`);
    });
  });
}

// Rudrapur, inside the service area (packages/shared/src/service-area.ts).
const RUDRAPUR = { city: "Rudrapur", state: "Uttarakhand", country: "India", postalCode: "263153" };

const customers = [
  { name: "Rahul Sharma", email: "rahul@premiumserve.test", phone: "9876500001", line1: "12, Awas Vikas Colony", lat: "28.9781", lng: "79.4012" },
  { name: "Priya Verma", email: "priya@premiumserve.test", phone: "9876500002", line1: "45, Transit Camp", lat: "28.9702", lng: "79.3885" },
];

const partners = [
  { name: "Amit Kumar", email: "amit.partner@premiumserve.test", phone: "9876500101", years: 6, bio: "AC and electrical expert", lat: "28.9800", lng: "79.3950" },
  { name: "Suresh Singh", email: "suresh.partner@premiumserve.test", phone: "9876500102", years: 4, bio: "Plumbing and home cleaning", lat: "28.9720", lng: "79.4050" },
  { name: "Neha Joshi", email: "neha.partner@premiumserve.test", phone: "9876500103", years: 3, bio: "Home care and upholstery specialist", lat: "28.9690", lng: "79.3900" },
];

const WORK_DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday"] as const;

/**
 * Lists every package with the seeded partners at random: each partner gets
 * about 60% of them, and a package nobody got goes to one random partner, so
 * none is left unserved. Safe to re-run: existing links are kept, only
 * missing ones are added.
 */
async function seedPartnerServices() {
  const partnerRows = await db
    .select({ id: partnerProfiles.id })
    .from(partnerProfiles)
    .innerJoin(users, eq(users.id, partnerProfiles.userId))
    .where(inArray(users.email, partners.map((p) => p.email)));
  if (partnerRows.length === 0) return 0;

  const packageRows = await db.select({ id: servicePackages.id }).from(servicePackages);
  const existing = await db
    .select({ partnerId: partnerServices.partnerId, packageId: partnerServices.packageId })
    .from(partnerServices);
  const linked = new Set(existing.map((e) => `${e.partnerId}:${e.packageId}`));
  const covered = new Set(existing.map((e) => e.packageId));

  const rows: { partnerId: string; packageId: string }[] = [];
  for (const pkg of packageRows) {
    const chosen = partnerRows.filter(() => Math.random() < 0.6);
    if (chosen.length === 0 && !covered.has(pkg.id)) {
      chosen.push(partnerRows[Math.floor(Math.random() * partnerRows.length)]!);
    }
    for (const partner of chosen) {
      if (!linked.has(`${partner.id}:${pkg.id}`)) rows.push({ partnerId: partner.id, packageId: pkg.id });
    }
  }
  for (let i = 0; i < rows.length; i += 500) {
    await db.insert(partnerServices).values(rows.slice(i, i + 500));
  }
  return rows.length;
}

/** A user with an email/password login (as better-auth stores it); null if the email is taken. */
async function insertLoginUser(u: { name: string; email: string; phone: string; role: "customer" | "partner" | "admin" | "franchise" | "staff" }, passwordHash: string) {
  const [taken] = await db.select({ id: users.id }).from(users).where(eq(users.email, u.email));
  if (taken) return null;
  const [user] = await db
    .insert(users)
    .values({ name: u.name, email: u.email, phone: u.phone, role: u.role, emailVerified: true })
    .returning();
  await db.insert(accounts).values({ userId: user!.id, accountId: user!.id, providerId: "credential", password: passwordHash });
  return user!;
}

/** Rudrapur franchise + its pincode. Returns the franchise id; re-run safe. */
async function seedFranchise() {
  const email = "rudrapur@premiumserve.test";
  const [existing] = await db
    .select({ id: franchises.id })
    .from(franchises)
    .where(eq(franchises.contactEmail, email));

  const franchiseId =
    existing?.id ??
    (
      await db
        .insert(franchises)
        .values({
          name: "Rudrapur",
          city: RUDRAPUR.city,
          state: RUDRAPUR.state,
          contactPhone: "9876500200",
          contactEmail: email,
          // Our royalty on the franchise earning; the partner share is the platform default.
          commissionPercentage: "20",
        })
        .returning({ id: franchises.id })
    )[0]!.id;

  await db
    .insert(franchiseAreas)
    .values({ franchiseId, postalCode: RUDRAPUR.postalCode })
    .onConflictDoNothing();

  return franchiseId;
}

async function seedAccounts() {
  const passwordHash = await hashPassword(PASSWORD);
  const franchiseId = await seedFranchise();
  let created = 0;

  if (await insertLoginUser({ name: "Admin", email: "admin@premiumserve.test", phone: "9876500000", role: "admin" }, passwordHash)) created++;

  const owner = await insertLoginUser({ name: "Franchise Owner", email: "franchise@premiumserve.test", phone: "9876500300", role: "franchise" }, passwordHash);
  if (owner) {
    await db.insert(franchiseMembers).values({ userId: owner.id, franchiseId, fullName: owner.name, phone: "9876500300", designation: "Owner" });
    created++;
  }

  const staff = await insertLoginUser({ name: "Staff Member", email: "staff@premiumserve.test", phone: "9876500400", role: "staff" }, passwordHash);
  if (staff) {
    await db.insert(franchiseMembers).values({
      userId: staff.id,
      franchiseId,
      fullName: staff.name,
      phone: "9876500400",
      designation: "Staff",
      permissions: ["manage_bookings", "manage_services", "manage_partners", "manage_customers", "manage_support", "verify_partners", "manage_coupons", "manage_banners", "view_reports", "manage_franchise_services"],
    });
    created++;
  }

  for (const c of customers) {
    const user = await insertLoginUser({ ...c, role: "customer" }, passwordHash);
    if (!user) continue;
    const [address] = await db
      .insert(addresses)
      .values({ userId: user.id, label: "Home", fullName: c.name, phone: c.phone, addressLine1: c.line1, ...RUDRAPUR, latitude: c.lat, longitude: c.lng, isDefault: true })
      .returning();
    await db.insert(customerProfiles).values({ userId: user.id, defaultAddressId: address!.id });
    created++;
  }

  for (const p of partners) {
    const user = await insertLoginUser({ name: p.name, email: p.email, phone: p.phone, role: "partner" }, passwordHash);
    if (!user) continue;
    const [profile] = await db
      .insert(partnerProfiles)
      .values({ userId: user.id, franchiseId, fullName: p.name, phone: p.phone, bio: p.bio, experienceYears: p.years, approvalStatus: "approved", onlineStatus: true })
      .returning();
    const partnerId = profile!.id;
    await db.insert(partnerLocations).values({ partnerId, latitude: p.lat, longitude: p.lng, serviceRadiusKm: 15 });
    await db.insert(partnerAvailability).values(WORK_DAYS.map((dayOfWeek) => ({ partnerId, dayOfWeek, startTime: "09:00", endTime: "19:00" })));

    created++;
  }

  return created;
}

async function main() {
  const { totalCreated } = await seedCatalog(db);
  let created = totalCreated;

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

  // After the catalog, so partners can list its packages.
  const accountsCreated = await seedAccounts();
  const serviceLinks = await seedPartnerServices();
  if (serviceLinks) console.log(`Linked ${serviceLinks} package(s) to partners.`);

  console.log(
    created || accountsCreated
      ? `Seed done: ${created} catalog/coupon rows, ${accountsCreated} accounts. Password for all accounts: ${PASSWORD}`
      : "Seed: everything already present, nothing added."
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => client.end());