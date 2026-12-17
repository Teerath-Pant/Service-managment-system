import { oc } from "@orpc/contract";
import type { ContractRouterClient } from "@orpc/contract";
import { healthCheckOutputSchema } from "@repo/schemas/health-check";

import { addressesContract } from "./addresses";
import { auditContract } from "./audit";
import { bannersContract } from "./banners";
import { bookingsContract } from "./bookings";
import { cartContract } from "./cart";
import { couponsContract } from "./coupons";
import { customerProfilesContract } from "./customer-profiles";
import { dashboardContract } from "./dashboard";
import { franchisesContract } from "./franchises";
import { notificationsContract } from "./notifications";
import { packageAddonsContract } from "./package-addons";
import { packageFeaturesContract } from "./package-features";
import { partnerProfilesContract } from "./partner-profiles";
import { partnerServicesContract } from "./partner-services";
import { reviewsContract } from "./reviews";
import { serviceCategoriesContract } from "./service-categories";
import { servicePackagesContract } from "./service-packages";
import { serviceSubCategoriesContract } from "./service-sub-categories";
import { supportContract } from "./support";
import { adminWalletContract } from "./admin-wallet";
import { partnerWalletContract, payoutsContract } from "./partner-wallet";
import { walletContract } from "./wallet";
import { franchiseServicesContract } from "./franchise-services";
import { balanceAdjustmentsContract } from "./balance-adjustments";
import { franchiseCustomersContract } from "./franchise-customers";
import { franchisePartnersContract } from "./franchise-partners";
import { franchiseReportsContract } from "./franchise-reports";
import { paymentsContract } from "./payments";
import { franchisePayoutsContract, franchiseWalletContract } from "./franchise-wallet";

export const rpcContract = {
  healthCheck: oc.output(healthCheckOutputSchema),
  customerProfiles: customerProfilesContract,
  addresses: addressesContract,
  services: {
    categories: serviceCategoriesContract,
    subCategories: serviceSubCategoriesContract,
    packages: {
      ...servicePackagesContract,
      features: packageFeaturesContract,
      addons: packageAddonsContract,
    },
  },
  partners: {
    profile: partnerProfilesContract,
    services: partnerServicesContract,
  },
  banners: bannersContract,
  bookings: bookingsContract,
  reviews: reviewsContract,
  coupons: couponsContract,
  cart: cartContract,
  franchises: franchisesContract,
  dashboard: dashboardContract,
  notifications: notificationsContract,
  support: supportContract,
  audit: auditContract,
  wallet: walletContract,
  partnerWallet: partnerWalletContract,
  payouts: payoutsContract,
  adminWallet: adminWalletContract,
  franchiseServices: franchiseServicesContract,
  franchiseWallet: franchiseWalletContract,
  franchisePayouts: franchisePayoutsContract,
  payments: paymentsContract,
  franchiseReports: franchiseReportsContract,
  franchisePartners: franchisePartnersContract,
  franchiseCustomers: franchiseCustomersContract,
  balanceAdjustments: balanceAdjustmentsContract,
};

export type RpcContract = typeof rpcContract;
export type RpcContractRouterClient = ContractRouterClient<RpcContract>;
