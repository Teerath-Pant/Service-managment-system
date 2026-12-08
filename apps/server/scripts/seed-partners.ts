// Sample partners for local development: login, approved profile, services
// (category > subcategory > package, with the partner's own rate in
// custom_price), weekly availability and service location.
// Needs the catalog first (pnpm db:seed). Safe to re-run.
// Run: pnpm -F server seed:partners
import { auth, signupContext } from "@repo/auth";
import { db } from "@repo/db";
import {
  partnerAvailability,
  partnerLocations,
  partnerProfiles,
  partnerServices,
  servicePackages,
  users,
} from "@repo/db/schema";
import type { DayOfWeek } from "@repo/shared/enums";
import { eq, inArray } from "drizzle-orm";

const PASSWORD = "Partner@12345";

const partners = [
  {
    email: "partner.ac@example.com",
    fullName: "Ravi Kumar",
    phone: "9876500001",
    bio: "AC and electrical technician, 6 years experience.",
    experienceYears: 6,
    location: { latitude: "28.9845000", longitude: "79.3942000", serviceRadiusKm: 15 }, // Rudrapur, ~1 km N
    // package name -> partner's rate (custom_price, ₹)
    services: {
      "Split AC Foam Jet Service": "599",
      "Window AC Service": "449",
      "AC Not Cooling Repair": "449",
      "Switchboard Repair": "199",
      "Fan Installation": "299",
    },
  },
  {
    email: "partner.clean@example.com",
    fullName: "Sunita Sharma",
    phone: "9876500002",
    bio: "Home cleaning and plumbing professional.",
    experienceYears: 4,
    location: { latitude: "28.9755000", longitude: "79.4147000", serviceRadiusKm: 10 }, // Rudrapur, ~2 km E
    services: {
      "1 BHK Deep Cleaning": "2899",
      "2 BHK Deep Cleaning": "3999",
      "Bathroom Deep Clean": "549",
      "Tap Repair / Replacement": "179",
      "Pipe Leakage Fix": "349",
    },
  },
  {
    email: "partner.homeclean@example.com",
    fullName: "Pooja Verma",
    phone: "9876500003",
    bio: "Deep cleaning specialist for homes and bathrooms.",
    experienceYears: 5,
    location: { latitude: "28.9485000", longitude: "79.3942000", serviceRadiusKm: 20 }, // Rudrapur, ~3 km S
    services: {
      "1 BHK Deep Cleaning": "2699",
      "2 BHK Deep Cleaning": "3799",
      "Bathroom Deep Clean": "499",
    },
  },
  {
    email: "partner.electric@example.com",
    fullName: "Imran Ali",
    phone: "9876500004",
    bio: "Electrician and AC technician.",
    experienceYears: 8,
    location: { latitude: "28.9755000", longitude: "79.3532000", serviceRadiusKm: 20 }, // Rudrapur, ~4 km W
    services: {
      "Switchboard Repair": "179",
      "Fan Installation": "229",
      "AC Not Cooling Repair": "379",
      "Split AC Foam Jet Service": "529",
    },
  },
  {
    email: "partner.multi@example.com",
    fullName: "Deepak Joshi",
    phone: "9876500005",
    bio: "Plumbing, bathroom cleaning and men's grooming at home.",
    experienceYears: 3,
    location: { latitude: "29.0041000", longitude: "79.4268000", serviceRadiusKm: 20 }, // Rudrapur, ~4.5 km NE
    services: {
      "Tap Repair / Replacement": "159",
      "Pipe Leakage Fix": "279",
      "Bathroom Deep Clean": "579",
      "Haircut & Beard Styling": "329",
    },
  },
];

const workDays: DayOfWeek[] = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

async function ensurePartner(p: (typeof partners)[number]): Promise<string> {
  let user = await db.query.users.findFirst({ where: { email: p.email } });

  if (!user) {
    // Same path as PartnerProfileService.register: no customer profile.
    const res = await signupContext.run({ kind: "partner" }, async () =>
      auth.api.signUpEmail({ body: { name: p.fullName, email: p.email, password: PASSWORD } })
    );
    user = await db.query.users.findFirst({ where: { id: res.user.id } });
  }
  if (!user) throw new Error(`Could not create user ${p.email}`);

  await db.update(users).set({ role: "partner", emailVerified: true }).where(eq(users.id, user.id));

  let profile = await db.query.partnerProfiles.findFirst({ where: { userId: user.id } });
  if (!profile) {
    [profile] = await db
      .insert(partnerProfiles)
      .values({
        userId: user.id,
        fullName: p.fullName,
        phone: p.phone,
        bio: p.bio,
        experienceYears: p.experienceYears,
        approvalStatus: "approved",
        onlineStatus: true,
      })
      .returning();
  }
  return profile!.id;
}

async function main() {
  const allNames = partners.flatMap((p) => Object.keys(p.services));
  const pkgs = await db
    .select({ id: servicePackages.id, name: servicePackages.name })
    .from(servicePackages)
    .where(inArray(servicePackages.name, allNames));
  const pkgByName = new Map(pkgs.map((x) => [x.name, x.id]));
  const missing = allNames.filter((n) => !pkgByName.has(n));
  if (missing.length) {
    throw new Error(`Packages missing, run "pnpm db:seed" first: ${missing.join(", ")}`);
  }

  for (const p of partners) {
    const partnerId = await ensurePartner(p);

    await db
      .insert(partnerServices)
      .values(
        Object.entries(p.services).map(([name, customPrice]) => ({
          partnerId,
          packageId: pkgByName.get(name)!,
          customPrice,
        }))
      )
      .onConflictDoNothing();

    await db
      .insert(partnerAvailability)
      .values(workDays.map((dayOfWeek) => ({ partnerId, dayOfWeek, startTime: "09:00", endTime: "19:00" })))
      .onConflictDoNothing();

    await db.insert(partnerLocations).values({ partnerId, ...p.location }).onConflictDoNothing();

    console.log(`${p.fullName}  login=${p.email}  partner_id=${partnerId}`);
  }
  console.log(`Partner password (all): ${PASSWORD}`);
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
