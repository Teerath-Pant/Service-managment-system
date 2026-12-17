import { addressesRouter } from "@/modules/addresses/router";
import { auditRouter } from "@/modules/audit/router";
import { bannersRouter } from "@/modules/banners/router";
import { bookingsRouter } from "@/modules/bookings/router";
import { cartRouter } from "@/modules/cart/router";
import { couponsRouter } from "@/modules/coupons/router";
import { customerProfilesRouter } from "@/modules/customer-profiles/router";
import { dashboardRouter } from "@/modules/dashboard/router";
import { franchisesRouter } from "@/modules/franchises/router";
import { notificationsRouter } from "@/modules/notifications/router";
import { partnerProfilesRouter } from "@/modules/partner-profiles/router";
import { partnerServicesRouter } from "@/modules/partner-services/router";
import { reviewsRouter } from "@/modules/reviews/router";
import { serviceCategoriesRouter } from "@/modules/service-categories/router";
import { servicePackagesRouter } from "@/modules/service-packages/router";
import { serviceSubCategoriesRouter } from "@/modules/service-sub-categories/router";
import { supportRouter } from "@/modules/support/router";
import {
  partnerWalletRouter,
  payoutsRouter,
} from "@/modules/partner-wallet/router";
import { adminWalletRouter } from "@/modules/admin-wallet/router";
import { walletRouter } from "@/modules/wallet/router";
import { balanceAdjustmentsRouter } from "@/modules/balance-adjustments/router";
import { franchiseCustomersRouter } from "@/modules/franchise-customers/router";
import { franchisePartnersRouter } from "@/modules/franchise-partners/router";
import { franchiseReportsRouter } from "@/modules/franchise-reports/router";
import { paymentsRouter } from "@/modules/payments/router";
import { franchiseServicesRouter } from "@/modules/franchise-services/router";
import {
  franchisePayoutsRouter,
  franchiseWalletRouter,
} from "@/modules/franchise-wallet/router";

import { o } from ".";

export const rpcRouter = o.router({
  healthCheck: o.healthCheck.handler(() => ({ status: "ok" })),
  customerProfiles: customerProfilesRouter,
  addresses: addressesRouter,
  banners: bannersRouter,
  bookings: bookingsRouter,
  reviews: reviewsRouter,
  coupons: couponsRouter,
  cart: cartRouter,
  franchises: franchisesRouter,
  dashboard: dashboardRouter,
  notifications: notificationsRouter,
  support: supportRouter,
  audit: auditRouter,
  wallet: walletRouter,
  partnerWallet: partnerWalletRouter,
  payouts: payoutsRouter,
  adminWallet: adminWalletRouter,
  franchiseServices: franchiseServicesRouter,
  franchiseWallet: franchiseWalletRouter,
  franchisePayouts: franchisePayoutsRouter,
  payments: paymentsRouter,
  franchiseReports: franchiseReportsRouter,
  franchisePartners: franchisePartnersRouter,
  franchiseCustomers: franchiseCustomersRouter,
  balanceAdjustments: balanceAdjustmentsRouter,
  services: o.services.router({
    categories: serviceCategoriesRouter,
    subCategories: serviceSubCategoriesRouter,
    packages: servicePackagesRouter,
  }),
  partners: o.partners.router({
    profile: partnerProfilesRouter,
    services: partnerServicesRouter,
  }),
});
