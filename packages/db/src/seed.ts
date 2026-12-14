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
  partnerAvailability,
  partnerLocations,
  partnerProfiles,
  partnerServices,
  serviceCategories,
  servicePackages,
  serviceSubCategories,
  users,
} from "./schema";

dotenv.config({ path: "../../apps/server/.env" });

const { DATABASE_URL } = process.env;
if (!DATABASE_URL) throw new TypeError("DATABASE_URL is not defined");

const client = postgres(DATABASE_URL, { connection: { timezone: "UTC" } });
const db = drizzle({ client });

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

// `categories`: slugs of the categories whose packages the partner offers.
const partners = [
  { name: "Amit Kumar", email: "amit.partner@premiumserve.test", phone: "9876500101", years: 6, bio: "AC and electrical expert", lat: "28.9800", lng: "79.3950", categories: ["ac-appliance-care", "electrician-plumbing-carpentry"] },
  { name: "Suresh Singh", email: "suresh.partner@premiumserve.test", phone: "9876500102", years: 4, bio: "Plumbing and home cleaning", lat: "28.9720", lng: "79.4050", categories: ["electrician-plumbing-carpentry", "home-deep-cleaning", "bathroom-sanitization"] },
  { name: "Neha Joshi", email: "neha.partner@premiumserve.test", phone: "9876500103", years: 3, bio: "Home care and upholstery specialist", lat: "28.9690", lng: "79.3900", categories: ["quick-home-help", "sofa-upholstery-care", "daily-home-helper"] },
];

const WORK_DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday"] as const;

/** A user with an email/password login (as better-auth stores it); null if the email is taken. */
async function insertLoginUser(u: { name: string; email: string; phone: string; role: "customer" | "partner" | "admin" }, passwordHash: string) {
  const [taken] = await db.select({ id: users.id }).from(users).where(eq(users.email, u.email));
  if (taken) return null;
  const [user] = await db
    .insert(users)
    .values({ name: u.name, email: u.email, phone: u.phone, role: u.role, emailVerified: true })
    .returning();
  await db.insert(accounts).values({ userId: user!.id, accountId: user!.id, providerId: "credential", password: passwordHash });
  return user!;
}

async function seedAccounts() {
  const passwordHash = await hashPassword(PASSWORD);
  let created = 0;

  if (await insertLoginUser({ name: "Admin", email: "admin@premiumserve.test", phone: "9876500000", role: "admin" }, passwordHash)) created++;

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
      .values({ userId: user.id, fullName: p.name, phone: p.phone, bio: p.bio, experienceYears: p.years, approvalStatus: "approved", onlineStatus: true })
      .returning();
    const partnerId = profile!.id;
    await db.insert(partnerLocations).values({ partnerId, latitude: p.lat, longitude: p.lng, serviceRadiusKm: 15 });
    await db.insert(partnerAvailability).values(WORK_DAYS.map((dayOfWeek) => ({ partnerId, dayOfWeek, startTime: "09:00", endTime: "19:00" })));

    const offered = await db
      .select({ id: servicePackages.id })
      .from(servicePackages)
      .innerJoin(serviceSubCategories, eq(serviceSubCategories.id, servicePackages.subcategoryId))
      .innerJoin(serviceCategories, eq(serviceCategories.id, serviceSubCategories.categoryId))
      .where(inArray(serviceCategories.slug, p.categories));
    if (offered.length) {
      await db.insert(partnerServices).values(offered.map((pkg) => ({ partnerId, packageId: pkg.id })));
    }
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
