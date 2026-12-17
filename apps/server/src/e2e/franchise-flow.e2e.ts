/**
 * End-to-end check of the franchise model against a RUNNING server and the
 * dev database (seed first: `pnpm --filter @repo/db db:seed`).
 *
 *   pnpm --filter server e2e
 *
 * Creates its own bookings / catalog rows (named "E2E ..."). Re-runnable.
 */
import assert from "node:assert/strict";

import { db } from "@repo/db";
import {
  bookings,
  franchisePayouts,
  franchises as franchisesTable,
  partnerPayouts,
  partnerBankAccounts,
  partnerEarnings,
  partnerProfiles,
  serviceCategories,
} from "@repo/db/schema";
import { eq, like } from "drizzle-orm";

const API = process.env.E2E_API ?? "http://localhost:3000";
// The env lists several origins separated by commas: the first one is used.
const first = (value: string | undefined, fallback: string) =>
  value?.split(",")[0]?.trim() || fallback;
const ORIGINS = {
  customer: first(process.env.CORS_ORIGIN, "http://localhost:3001"),
  partner: first(process.env.CORS_ORIGIN_PARTNER, "http://localhost:3002"),
  admin: first(process.env.CORS_ORIGIN_ADMIN, "http://localhost:3003"),
  franchise: first(process.env.CORS_ORIGIN_FRANCHISE, "http://localhost:3004"),
  staff: first(process.env.CORS_ORIGIN_STAFF, "http://localhost:3005"),
};
const PASSWORD = "Password@123";
const LOGINS = {
  customer: "rahul@premiumserve.test",
  partner: "amit.partner@premiumserve.test",
  admin: "admin@premiumserve.test",
  franchise: "franchise@premiumserve.test",
  staff: "staff@premiumserve.test",
} as const;
type Who = keyof typeof LOGINS | "guest";
type Login = keyof typeof LOGINS;

const jars = new Map<Who, string>();

async function login(who: Login) {
  const res = await fetch(`${API}/api/auth/sign-in/email`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: ORIGINS[who] },
    body: JSON.stringify({ email: LOGINS[who], password: PASSWORD }),
  });
  assert.ok(res.ok, `login ${who}: ${res.status} ${await res.text()}`);
  jars.set(who, res.headers.getSetCookie().map((c) => c.split(";")[0]).join("; "));
}

// Dates go over the wire as ISO strings with a meta type code (1 = Date).
function encode(input: unknown) {
  const meta: (string | number)[][] = [];
  const walk = (value: unknown, path: string[]): unknown => {
    if (value instanceof Date) {
      meta.push([1, ...path]);
      return value.toISOString();
    }
    if (Array.isArray(value)) {
      return value.map((v, i) => walk(v, [...path, String(i)]));
    }
    if (value !== null && typeof value === "object") {
      return Object.fromEntries(
        Object.entries(value).map(([k, v]) => [k, walk(v, [...path, k])])
      );
    }
    return value;
  };
  const json = walk(input, []);
  return meta.length > 0 ? { json, meta } : { json };
}

class RpcError extends Error {
  constructor(public code: string, message: string) {
    super(`${code}: ${message}`);
  }
}

async function rpc<T = any>(who: Who, path: string, input?: unknown): Promise<T> {
  const res = await fetch(`${API}/rpc/${path}`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin: ORIGINS[who === "guest" ? "customer" : who],
      cookie: jars.get(who) ?? "",
    },
    body: JSON.stringify(input === undefined ? {} : encode(input)),
  });
  const body: any = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new RpcError(body?.json?.code ?? String(res.status), body?.json?.message ?? "request failed");
  }
  return body.json as T;
}

const rejects = async (promise: Promise<unknown>, code?: string) => {
  try {
    await promise;
  } catch (error) {
    if (error instanceof RpcError) {
      if (code !== undefined) assert.equal(error.code, code, error.message);
      return error;
    }
    throw error;
  }
  assert.fail("expected the call to be rejected");
};

let passed = 0;
const check = (name: string, fn: () => void) => {
  fn();
  passed++;
  console.log(`  ok  ${name}`);
};
const step = (title: string) => console.log(`\n== ${title}`);

const ROYALTY = "20";
const PARTNER_SHARE = "70";

async function bookAndComplete(packageId: string, addressId: string, partnerId: string) {
  const scheduledAt = new Date(Date.now() + 30 * 60 * 60 * 1000);
  const booking = await rpc("customer", "bookings/create", {
    addressId,
    scheduledAt,
    items: [{ packageId, quantity: 1 }],
  });
  const payment = await rpc("customer", "payments/pay", { bookingId: booking.id });
  assert.equal(payment.status, "success");
  // Assigning by the admin already counts as accepted.
  await rpc("admin", "bookings/assign", { bookingId: booking.id, partnerId });
  await rpc("partner", "bookings/updateStatus", { bookingId: booking.id, status: "partner_arrived" });
  // The before-photos report needs image storage; mark it as sent directly.
  await db.update(bookings).set({ partnerReportSentAt: new Date() }).where(eq(bookings.id, booking.id));
  for (const status of ["in_progress", "completed"]) {
    await rpc("partner", "bookings/updateStatus", { bookingId: booking.id, status });
  }
  return booking as { id: string; totalAmount: string };
}

async function main() {
  for (const who of Object.keys(LOGINS) as Login[]) await login(who);
  console.log("logged in as customer, partner, admin, franchise, staff");

  // ---------------------------------------------------------------- setup
  step("Setup: franchise rates and the partner's bank account");
  const franchises = await rpc("admin", "franchises/list", { page: 1, pageSize: 10 });
  const franchise = franchises.items.find((f: any) => f.name === "Rudrapur");
  assert.ok(franchise, "seeded Rudrapur franchise");
  await rpc("admin", "franchises/update", {
    id: franchise.id,
    commissionPercentage: ROYALTY,
    partnerSharePercentage: PARTNER_SHARE,
  });
  const [partner] = await db
    .select()
    .from(partnerProfiles)
    .where(eq(partnerProfiles.phone, "9876500101"));
  assert.ok(partner);
  await db
    .insert(partnerBankAccounts)
    .values({
      partnerId: partner.id,
      accountHolderName: "Amit Kumar",
      accountNumber: "E2E00000001",
      ifscCode: "HDFC0001234",
      bankName: "HDFC",
      isPrimary: true,
    })
    .onConflictDoNothing();
  // Clean slate for the money checks.
  await db.delete(partnerEarnings).where(eq(partnerEarnings.franchiseId, franchise.id));
  await db.delete(partnerPayouts).where(eq(partnerPayouts.partnerId, partner.id));
  await db.update(franchisesTable).set({ payoutBank: null }).where(eq(franchisesTable.id, franchise.id));
  await db.delete(franchisePayouts).where(eq(franchisePayouts.franchiseId, franchise.id));
  check("franchise royalty 20% / partner share 70% saved", () => {});

  const addresses = await rpc("customer", "addresses/list", { page: 1, pageSize: 5 });
  const addressId = addresses.items[0].id as string;
  const packages = await rpc("customer", "services/packages/list", { page: 1, pageSize: 5 });
  const pkg = packages.items[0];
  assert.ok(pkg, "a seeded package");

  // ---------------------------------------------------- phase 3: price
  step("Phase 3: franchise price beats the global price");
  await rpc("franchise", "franchiseServices/setPrice", {
    packageId: pkg.id,
    basePrice: "1000",
    discountPrice: "900",
  });
  const pricedInArea = await rpc("customer", "services/packages/list", { page: 1, pageSize: 50, postalCode: "263153" });
  const elsewhere = await rpc("guest", "services/packages/list", { page: 1, pageSize: 50 });
  check("the catalog shows the franchise price in its area, the global price elsewhere", () => {
    const here = pricedInArea.items.find((p: any) => p.id === pkg.id);
    const there = elsewhere.items.find((p: any) => p.id === pkg.id);
    assert.equal(Number(here.discountPrice), 900);
    assert.notEqual(Number(there.discountPrice ?? there.basePrice), 900);
  });
  const first = await bookAndComplete(pkg.id, addressId, partner.id);
  check("booking total uses the franchise price (900, not the global price)", () =>
    assert.equal(Number(first.totalAmount), 900)
  );

  // ----------------------------------------------- phase 1 + 2: money
  step("Phase 1: split and hold (gross 900)");
  const [earning] = await db
    .select()
    .from(partnerEarnings)
    .where(eq(partnerEarnings.bookingId, first.id));
  assert.ok(earning);
  check("partner 70% = 630.00", () => assert.equal(earning.netAmount, "630.00"));
  check("franchise earning 270 - royalty 20% (54.00) = 216.00", () => {
    assert.equal(earning.platformFee, "54.00");
    assert.equal(earning.franchiseFee, "216.00");
  });
  check("held for 7 days", () => {
    const days = (earning.availableAt.getTime() - Date.now()) / 86_400_000;
    assert.ok(days > 6.9 && days < 7.1, `days=${days}`);
  });

  const heldPartner = await rpc("partner", "partnerWallet/summary");
  check("partner wallet: 630 shows as held, 0 withdrawable", () => {
    assert.equal(heldPartner.heldBalance, "630.00");
    assert.equal(heldPartner.availableBalance, "0.00");
  });
  await rejects(rpc("partner", "partnerWallet/withdraw", { amount: "100" }), "BAD_REQUEST")
    .then(() => check("partner cannot withdraw during the hold", () => {}));
  const heldFranchise = await rpc("franchise", "franchiseWallet/summary");
  check("franchise wallet: 216 held", () => {
    assert.equal(heldFranchise.heldBalance, "216.00");
    assert.equal(heldFranchise.availableBalance, "0.00");
  });

  step("Phase 2: after the 7 days");
  await db
    .update(partnerEarnings)
    .set({ availableAt: new Date(Date.now() - 60_000) })
    .where(eq(partnerEarnings.bookingId, first.id));
  const releasedPartner = await rpc("partner", "partnerWallet/summary");
  check("partner: 630 withdrawable", () => assert.equal(releasedPartner.availableBalance, "630.00"));
  await rejects(rpc("partner", "partnerWallet/withdraw", { amount: "700" }), "BAD_REQUEST");
  const payout = await rpc("partner", "partnerWallet/withdraw", { amount: "630" });
  await rpc("admin", "payouts/markPaid", { id: payout.id, referenceId: "E2E-UTR-1" });
  check("partner withdrew 630 and admin paid it", async () => {});
  const afterPartner = await rpc("partner", "partnerWallet/summary");
  check("partner balance is 0 afterwards", () => {
    assert.equal(afterPartner.availableBalance, "0.00");
    assert.equal(afterPartner.totalWithdrawn, "630.00");
  });

  await rejects(rpc("franchise", "franchiseWallet/withdraw", { amount: "216" }), "BAD_REQUEST")
    .then(() => check("franchise needs a bank account before withdrawing", () => {}));
  await rpc("franchise", "franchiseWallet/setBank", {
    accountHolderName: "Rudrapur Franchise",
    accountNumber: "9988776655",
    ifscCode: "SBIN0001234",
    bankName: "SBI",
  });
  const fPayout = await rpc("franchise", "franchiseWallet/withdraw", { amount: "216" });
  const pending = await rpc("admin", "franchisePayouts/list", { page: 1, pageSize: 20, status: "pending" });
  check("admin sees the franchise payout request with bank details", () => {
    const row = pending.items.find((p: any) => p.id === fPayout.id);
    assert.ok(row);
    assert.equal(row.franchiseName, "Rudrapur");
    assert.equal(row.bank.bankName, "SBI");
  });
  await rpc("admin", "franchisePayouts/markPaid", { id: fPayout.id, referenceId: "E2E-UTR-2" });
  const fAfter = await rpc("franchise", "franchiseWallet/summary");
  check("franchise: 216 paid out, nothing left", () => {
    assert.equal(fAfter.availableBalance, "0.00");
    assert.equal(fAfter.totalWithdrawn, "216.00");
  });
  const txs = await rpc("franchise", "franchiseWallet/transactions", { page: 1, pageSize: 10 });
  check("franchise transactions list shows the split", () => {
    const row = txs.items.find((t: any) => t.bookingNumber);
    assert.equal(row.grossAmount, "900.00");
    assert.equal(row.partnerShare, "630.00");
    assert.equal(row.royalty, "54.00");
    assert.equal(row.franchiseEarning, "216.00");
  });
  await rejects(rpc("staff", "franchiseWallet/withdraw", { amount: "1" }), "FORBIDDEN")
    .then(() => check("staff cannot withdraw franchise money", () => {}));

  step("Refund rules");
  // Inside the hold: the earning simply disappears.
  const second = await bookAndComplete(pkg.id, addressId, partner.id);
  await rpc("admin", "bookings/adminCancel", { bookingId: second.id, reason: "E2E refund in hold" });
  const afterHoldRefund = await rpc("partner", "partnerWallet/summary");
  check("refund inside the hold: earning cancelled, nothing held", () => {
    assert.equal(afterHoldRefund.heldBalance, "0.00");
    assert.equal(afterHoldRefund.availableBalance, "0.00");
  });
  // After the hold: clawed back from the next earnings.
  const third = await bookAndComplete(pkg.id, addressId, partner.id);
  await db
    .update(partnerEarnings)
    .set({ availableAt: new Date(Date.now() - 60_000) })
    .where(eq(partnerEarnings.bookingId, third.id));
  const before = await rpc("partner", "partnerWallet/summary");
  assert.equal(before.availableBalance, "630.00");
  await rpc("admin", "bookings/adminCancel", { bookingId: third.id, reason: "E2E refund after hold" });
  const clawed = await rpc("partner", "partnerWallet/summary");
  check("refund after the hold: 630 is taken back (balance 0)", () =>
    assert.equal(clawed.availableBalance, "0.00")
  );
  // Money already withdrawn, then refund: balance goes negative and recovers from the next job.
  const fourth = await bookAndComplete(pkg.id, addressId, partner.id);
  await db.update(partnerEarnings).set({ availableAt: new Date(Date.now() - 60_000) }).where(eq(partnerEarnings.bookingId, fourth.id));
  const w = await rpc("partner", "partnerWallet/withdraw", { amount: "630" });
  await rpc("admin", "payouts/markPaid", { id: w.id, referenceId: "E2E-UTR-3" });
  await rpc("admin", "bookings/adminCancel", { bookingId: fourth.id, reason: "E2E refund after payout" });
  const negative = await rpc("partner", "partnerWallet/summary");
  check("refund after payout: balance is -630 (recovered from next earnings)", () =>
    assert.equal(negative.availableBalance, "-630.00")
  );
  const fifth = await bookAndComplete(pkg.id, addressId, partner.id);
  await db.update(partnerEarnings).set({ availableAt: new Date(Date.now() - 60_000) }).where(eq(partnerEarnings.bookingId, fifth.id));
  const recovered = await rpc("partner", "partnerWallet/summary");
  check("next job's 630 cancels the debt, nothing to withdraw", () =>
    assert.equal(recovered.availableBalance, "0.00")
  );

  step("Negative balance: admin recovers / writes off");
  const sixth = await bookAndComplete(pkg.id, addressId, partner.id);
  await db.update(partnerEarnings).set({ availableAt: new Date(Date.now() - 60_000) }).where(eq(partnerEarnings.bookingId, sixth.id));
  const w6 = await rpc("partner", "partnerWallet/withdraw", { amount: "630" });
  await rpc("admin", "payouts/markPaid", { id: w6.id, referenceId: "E2E-UTR-6" });
  await rpc("admin", "bookings/adminCancel", { bookingId: sixth.id, reason: "E2E refund after payout 2" });
  const owed = await rpc("admin", "balanceAdjustments/negativeBalances");
  const owedRow = owed.find((o: any) => o.kind === "partner" && o.id === partner.id);
  check("admin sees the partner owing 630", () => assert.equal(owedRow?.balance, "-630.00"));
  await rejects(
    rpc("admin", "balanceAdjustments/settle", { partnerId: partner.id, kind: "write_off", amount: "700" }),
    "BAD_REQUEST"
  ).then(() => check("cannot settle more than is owed", () => {}));
  await rejects(
    rpc("partner", "balanceAdjustments/settle", { partnerId: partner.id, kind: "write_off", amount: "10" }),
    "FORBIDDEN"
  ).then(() => check("only the admin can settle", () => {}));
  await rpc("admin", "balanceAdjustments/settle", { partnerId: partner.id, kind: "recovery", amount: "200", note: "UPI E2E" });
  const mid = await rpc("partner", "partnerWallet/summary");
  check("recovery of 200 leaves -430", () => assert.equal(mid.availableBalance, "-430.00"));
  await rpc("admin", "balanceAdjustments/settle", { partnerId: partner.id, kind: "write_off", amount: "430" });
  const settled = await rpc("partner", "partnerWallet/summary");
  check("write-off of 430 brings the balance to 0", () => assert.equal(settled.availableBalance, "0.00"));
  const owedAfter = await rpc("admin", "balanceAdjustments/negativeBalances");
  check("nobody owes anything afterwards", () =>
    assert.ok(!owedAfter.some((o: any) => o.id === partner.id))
  );

  // ----------------------------------------------- phase 3/4: catalog
  step("Phase 3/4: franchise catalog, staff scope, banners and coupons");
  await db.delete(serviceCategories).where(like(serviceCategories.name, "E2E %"));
  const own = await rpc("franchise", "services/categories/create", {
    name: "E2E Franchise Category",
    icon: null,
    image: null,
  });
  const globalList = await rpc("guest", "services/categories/list", { page: 1, pageSize: 50 });
  check("a guest (no address, no pincode) does not see the franchise category", () =>
    assert.ok(!globalList.items.some((c: any) => c.id === own.id))
  );
  const areaList = await rpc("customer", "services/categories/list", { page: 1, pageSize: 50 });
  check("a signed-in customer whose address is in the area sees it with NO pincode sent", () => {
    assert.ok(areaList.items.some((c: any) => c.id === own.id));
    assert.ok(areaList.items.length > 1);
  });

  // ---- own sub-category + service, features/add-ons rules, cart price
  step("Franchise own service, features/add-ons guard, cart price");
  const ownSub = await rpc("franchise", "services/subCategories/create", {
    categoryId: own.id, name: "E2E Franchise Sub", description: null, image: null, isActive: true,
  });
  const ownPkg = await rpc("franchise", "services/packages/create", {
    subcategoryId: ownSub.id, name: "E2E Franchise Service", description: null, image: null,
    durationMinutes: 45, basePrice: "500", discountPrice: null, taxPercentage: "18", isActive: true, isFeatured: false,
  });
  check("franchise created its own category > sub-category > service", () => {
    assert.equal(ownPkg.franchiseId !== null, true);
  });
  await rpc("franchise", "services/packages/features/create", {
    packageId: ownPkg.id, title: "E2E feature", displayOrder: 0,
  }).then(() => check("franchise can add a feature to its OWN service", () => {}));
  await rejects(
    rpc("franchise", "services/packages/features/create", { packageId: pkg.id, title: "Hack", displayOrder: 0 }),
    "FORBIDDEN"
  ).then(() => check("franchise cannot add a feature to a GLOBAL service", () => {}));
  await rejects(
    rpc("franchise", "services/packages/addons/create", { packageId: pkg.id, name: "Hack", price: "10", isActive: true }),
    "FORBIDDEN"
  ).then(() => check("franchise cannot add an add-on to a GLOBAL service", () => {}));
  const guestPkgs = await rpc("guest", "services/packages/list", { page: 1, pageSize: 100 });
  check("guest does not see the franchise's own service", () =>
    assert.ok(!guestPkgs.items.some((p: any) => p.id === ownPkg.id))
  );
  const custPkg = await rpc("customer", "services/packages/get", { id: pkg.id });
  const guestPkg = await rpc("guest", "services/packages/get", { id: pkg.id });
  check("packages.get shows the franchise price to the customer, global to a guest", () => {
    assert.equal(Number(custPkg.discountPrice), 900);
    assert.notEqual(Number(guestPkg.discountPrice ?? guestPkg.basePrice), 900);
  });
  await rpc("customer", "cart/clear");
  const cart = await rpc("customer", "cart/addItem", { packageId: pkg.id, quantity: 1 });
  check("cart shows the same franchise price the booking will charge (900)", () =>
    assert.equal(Number(cart.items[0].discountPrice), 900)
  );
  await rpc("customer", "cart/clear");
  const globalCat = globalList.items[0];
  await rejects(
    rpc("franchise", "services/categories/update", { id: globalCat.id, name: "Hacked" }),
    "FORBIDDEN"
  ).then(() => check("franchise cannot edit a global category", () => {}));
  await rejects(
    rpc("staff", "services/categories/create", { name: "E2E Staff Category", icon: null, image: null }),
    "FORBIDDEN"
  ).then(() => check("staff cannot create catalog items", () => {}));
  await rpc("franchise", "services/categories/delete", { id: own.id });
  check("franchise deleted its own category", () => {});

  const banner = await rpc("staff", "banners/create", { title: "E2E Staff Banner", subtitle: null, image: null, subCategoryId: null, sortOrder: 0, isActive: true });
  const staffBanners = await rpc("staff", "banners/list");
  const adminBanner = await rpc("admin", "banners/create", { title: "E2E Global Banner", subtitle: null, image: null, subCategoryId: null, sortOrder: 0, isActive: true });
  const subCategoryId = (await rpc("customer", "services/subCategories/list", { page: 1, pageSize: 1 })).items[0].id;
  const inArea = await rpc("customer", "banners/forSubCategory", { subCategoryId });
  const noArea = await rpc("guest", "banners/forSubCategory", { subCategoryId });
  check("staff banners list shows only the franchise's own", () => {
    assert.ok(staffBanners.some((b: any) => b.id === banner.id));
    assert.ok(!staffBanners.some((b: any) => b.id === adminBanner.id));
  });
  check("customer in the area (by address) sees franchise + global banners; a guest only global", () => {
    assert.ok(inArea.some((b: any) => b.id === banner.id) && inArea.some((b: any) => b.id === adminBanner.id));
    assert.ok(!noArea.some((b: any) => b.id === banner.id) && noArea.some((b: any) => b.id === adminBanner.id));
  });
  await rpc("staff", "banners/delete", { id: banner.id });
  await rejects(rpc("staff", "banners/delete", { id: adminBanner.id }), "FORBIDDEN")
    .then(() => check("staff cannot delete the admin's global banner", () => {}));
  await rpc("admin", "banners/delete", { id: adminBanner.id });

  const code = `E2E${Date.now().toString(36).toUpperCase()}`;
  await rpc("staff", "coupons/create", {
    code, title: "E2E coupon", discountType: "fixed", discountValue: "50",
    startsAt: new Date(Date.now() - 1000), expiresAt: new Date(Date.now() + 86_400_000),
  });
  const staffCoupons = await rpc("staff", "coupons/list", { page: 1, pageSize: 100 });
  check("staff coupon is listed for the franchise", () =>
    assert.ok(staffCoupons.items.some((c: any) => c.code === code))
  );

  console.log(`\nALL ${passed} CHECKS PASSED`);
  process.exit(0);
}

main().catch((error) => {
  console.error("\nE2E FAILED:", error);
  process.exit(1);
});
