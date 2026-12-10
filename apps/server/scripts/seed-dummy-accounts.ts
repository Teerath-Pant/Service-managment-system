// Dummy accounts for local testing: 3 customers, 3 approved partners, and 1 admin.
// Safe to re-run: existing emails are updated/ensured without failing.
// Run from apps/server: pnpm --filter server seed:dummy
import { auth, signupContext } from "@repo/auth";
import { db } from "@repo/db";
import {
  customerProfiles,
  partnerAvailability,
  partnerProfiles,
  partnerServices,
  servicePackages,
  users,
} from "@repo/db/schema";
import type { DayOfWeek } from "@repo/shared/enums";
import { eq, sql } from "drizzle-orm";

const USER_PASSWORD = "User@12345";
const PARTNER_PASSWORD = "Partner@12345";
const ADMIN_PASSWORD = "Admin@12345";

const dummyUsers = [
  {
    name: "Aarav Sharma",
    email: "user1@example.com",
    phone: "9876543201",
  },
  {
    name: "Priya Patel",
    email: "user2@example.com",
    phone: "9876543202",
  },
  {
    name: "Rohan Verma",
    email: "user3@example.com",
    phone: "9876543203",
  },
];

const dummyPartners = [
  {
    fullName: "Vikram Singh",
    email: "partner1@example.com",
    phone: "9876500101",
    bio: "Home cleaning and appliance maintenance specialist.",
    experienceYears: 5,
    location: {
      latitude: "28.9845000",
      longitude: "79.3942000",
    },
  },
  {
    fullName: "Sunita Devi",
    email: "partner2@example.com",
    phone: "9876500102",
    bio: "Deep cleaning and sanitation expert.",
    experienceYears: 4,
    location: {
      latitude: "28.9755000",
      longitude: "79.4147000",
    },
  },
  {
    fullName: "Imran Khan",
    email: "partner3@example.com",
    phone: "9876500103",
    bio: "Electrical, AC, and general home services technician.",
    experienceYears: 7,
    location: {
      latitude: "28.9680000",
      longitude: "79.3890000",
    },
  },
];

const dummyAdmin = {
  name: "Super Admin",
  email: "admin@example.com",
  phone: "9876500000",
};

const workDays: DayOfWeek[] = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
];

async function ensureCustomer(u: (typeof dummyUsers)[number]) {
  let user = await db.query.users.findFirst({ where: { email: u.email } });
  if (!user) {
    const res = await auth.api.signUpEmail({
      body: { name: u.name, email: u.email, password: USER_PASSWORD },
    });
    user = await db.query.users.findFirst({ where: { id: res.user.id } });
  }
  if (!user) throw new Error(`Could not create user ${u.email}`);

  await db
    .update(users)
    .set({
      role: "customer",
      emailVerified: true,
      isActive: true,
      phone: u.phone,
    })
    .where(eq(users.id, user.id));

  const profile = await db.query.customerProfiles.findFirst({
    where: { userId: user.id },
  });
  if (!profile) {
    await db.insert(customerProfiles).values({ userId: user.id });
  }

  return user.id;
}

async function ensurePartner(
  p: (typeof dummyPartners)[number],
  packageIds: string[]
) {
  let user = await db.query.users.findFirst({ where: { email: p.email } });
  if (!user) {
    const res = await signupContext.run({ kind: "partner" }, async () =>
      auth.api.signUpEmail({
        body: { name: p.fullName, email: p.email, password: PARTNER_PASSWORD },
      })
    );
    user = await db.query.users.findFirst({ where: { id: res.user.id } });
  }
  if (!user) throw new Error(`Could not create partner ${p.email}`);

  await db
    .update(users)
    .set({
      role: "partner",
      emailVerified: true,
      isActive: true,
      phone: p.phone,
    })
    .where(eq(users.id, user.id));

  let profile = await db.query.partnerProfiles.findFirst({
    where: { userId: user.id },
  });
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

  const partnerId = profile!.id;

  if (packageIds.length > 0) {
    await db
      .insert(partnerServices)
      .values(packageIds.map((packageId) => ({ partnerId, packageId })))
      .onConflictDoNothing();
  }

  await db
    .insert(partnerAvailability)
    .values(
      workDays.map((dayOfWeek) => ({
        partnerId,
        dayOfWeek,
        startTime: "09:00",
        endTime: "19:00",
      }))
    )
    .onConflictDoNothing();

  const locCols = await db.execute<{ column_name: string }>(
    sql`select column_name from information_schema.columns where table_name = 'partner_locations'`
  );
  const hasLastSeen = locCols.some((c) => c.column_name === "last_seen_at");
  if (hasLastSeen) {
    await db.execute(
      sql`insert into partner_locations (partner_id, latitude, longitude, last_seen_at) values (${partnerId}, ${p.location.latitude}, ${p.location.longitude}, now()) on conflict do nothing`
    );
  } else {
    await db.execute(
      sql`insert into partner_locations (partner_id, latitude, longitude) values (${partnerId}, ${p.location.latitude}, ${p.location.longitude}) on conflict do nothing`
    );
  }

  return partnerId;
}

async function ensureAdmin() {
  let user = await db.query.users.findFirst({
    where: { email: dummyAdmin.email },
  });
  if (!user) {
    const res = await signupContext.run({ kind: "partner" }, async () =>
      auth.api.signUpEmail({
        body: {
          name: dummyAdmin.name,
          email: dummyAdmin.email,
          password: ADMIN_PASSWORD,
        },
      })
    );
    user = await db.query.users.findFirst({ where: { id: res.user.id } });
  }
  if (!user) throw new Error(`Could not create admin ${dummyAdmin.email}`);

  await db
    .update(users)
    .set({
      role: "admin",
      emailVerified: true,
      isActive: true,
      phone: dummyAdmin.phone,
    })
    .where(eq(users.id, user.id));

  await db
    .delete(customerProfiles)
    .where(eq(customerProfiles.userId, user.id));

  return user.id;
}

async function main() {
  const pkgs = await db
    .select({ id: servicePackages.id })
    .from(servicePackages);
  const packageIds = pkgs.map((p) => p.id);

  console.log("=== Customers (Users) ===");
  for (const u of dummyUsers) {
    const id = await ensureCustomer(u);
    console.log(`${u.name} | email=${u.email} | password=${USER_PASSWORD} | id=${id}`);
  }

  console.log("\n=== Partners ===");
  for (const p of dummyPartners) {
    const partnerId = await ensurePartner(p, packageIds);
    console.log(
      `${p.fullName} | email=${p.email} | password=${PARTNER_PASSWORD} | partnerId=${partnerId}`
    );
  }

  console.log("\n=== Admin ===");
  const adminId = await ensureAdmin();
  console.log(
    `${dummyAdmin.name} | email=${dummyAdmin.email} | password=${ADMIN_PASSWORD} | id=${adminId}`
  );
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
