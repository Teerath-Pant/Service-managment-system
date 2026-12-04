import { oc } from "@orpc/contract";
import type { ContractRouterClient } from "@orpc/contract";
import { healthCheckOutputSchema } from "@repo/schemas/health-check";

import { addressesContract } from "./addresses";
import { bookingsContract } from "./bookings";
import { cartContract } from "./cart";
import { couponsContract } from "./coupons";
import { customerProfilesContract } from "./customer-profiles";
import { dashboardContract } from "./dashboard";
import { packageAddonsContract } from "./package-addons";
import { packageFeaturesContract } from "./package-features";
import { partnerProfilesContract } from "./partner-profiles";
import { partnerServicesContract } from "./partner-services";
import { reviewsContract } from "./reviews";
import { serviceCategoriesContract } from "./service-categories";
import { servicePackagesContract } from "./service-packages";
import { serviceSubCategoriesContract } from "./service-sub-categories";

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
  bookings: bookingsContract,
  reviews: reviewsContract,
  coupons: couponsContract,
  cart: cartContract,
  dashboard: dashboardContract,
};

export type RpcContract = typeof rpcContract;
export type RpcContractRouterClient = ContractRouterClient<RpcContract>;
