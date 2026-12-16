import { defineRelations } from "drizzle-orm";

import * as schema from "./schema";

export const relations = defineRelations(schema, (r) => ({
  users: {
    sessions: r.many.sessions({
      from: r.users.id,
      to: r.sessions.userId,
    }),

    accounts: r.many.accounts({
      from: r.users.id,
      to: r.accounts.userId,
    }),

    addresses: r.many.addresses({
      from: r.users.id,
      to: r.addresses.userId,
    }),

    customerProfile: r.one.customerProfiles({
      from: r.users.id,
      to: r.customerProfiles.userId,
    }),

    partnerProfile: r.one.partnerProfiles({
      from: r.users.id,
      to: r.partnerProfiles.userId,
    }),

    notifications: r.many.notifications({
      from: r.users.id,
      to: r.notifications.userId,
    }),

    deviceTokens: r.many.deviceTokens({
      from: r.users.id,
      to: r.deviceTokens.userId,
    }),

    bookings: r.many.bookings({
      from: r.users.id,
      to: r.bookings.customerId,
    }),

    cart: r.one.carts({
      from: r.users.id,
      to: r.carts.userId,
    }),

    member: r.one.franchiseMembers({ from: r.users.id, to: r.franchiseMembers.userId }),
  },

  sessions: {
    user: r.one.users({
      from: r.sessions.userId,
      to: r.users.id,
    }),
  },

  accounts: {
    user: r.one.users({
      from: r.accounts.userId,
      to: r.users.id,
    }),
  },

  customerProfiles: {
    user: r.one.users({
      from: r.customerProfiles.userId,
      to: r.users.id,
    }),

    defaultAddress: r.one.addresses({
      from: r.customerProfiles.defaultAddressId,
      to: r.addresses.id,
    }),
  },

  addresses: {
    user: r.one.users({
      from: r.addresses.userId,
      to: r.users.id,
    }),

    bookings: r.many.bookings({
      from: r.addresses.id,
      to: r.bookings.addressId,
    }),
  },

  partnerProfiles: {
    user: r.one.users({
      from: r.partnerProfiles.userId,
      to: r.users.id,
    }),

    documents: r.many.partnerDocuments({
      from: r.partnerProfiles.id,
      to: r.partnerDocuments.partnerId,
    }),

    services: r.many.partnerServices({
      from: r.partnerProfiles.id,
      to: r.partnerServices.partnerId,
    }),

    availability: r.many.partnerAvailability({
      from: r.partnerProfiles.id,
      to: r.partnerAvailability.partnerId,
    }),

    location: r.one.partnerLocations({
      from: r.partnerProfiles.id,
      to: r.partnerLocations.partnerId,
    }),

    bankAccounts: r.many.partnerBankAccounts({
      from: r.partnerProfiles.id,
      to: r.partnerBankAccounts.partnerId,
    }),

    earnings: r.many.partnerEarnings({
      from: r.partnerProfiles.id,
      to: r.partnerEarnings.partnerId,
    }),

    payouts: r.many.partnerPayouts({
      from: r.partnerProfiles.id,
      to: r.partnerPayouts.partnerId,
    }),

    assignments: r.many.bookingAssignments({
      from: r.partnerProfiles.id,
      to: r.bookingAssignments.partnerId,
    }),

    reviews: r.many.reviews({
      from: r.partnerProfiles.id,
      to: r.reviews.partnerId,
    }),
  },

  bookings: {
    customer: r.one.users({
      from: r.bookings.customerId,
      to: r.users.id,
    }),

    address: r.one.addresses({
      from: r.bookings.addressId,
      to: r.addresses.id,
    }),

    coupon: r.one.coupons({
      from: r.bookings.couponId,
      to: r.coupons.id,
    }),

    items: r.many.bookingItems({
      from: r.bookings.id,
      to: r.bookingItems.bookingId,
    }),

    assignments: r.many.bookingAssignments({
      from: r.bookings.id,
      to: r.bookingAssignments.bookingId,
    }),

    statusHistory: r.many.bookingStatusHistory({
      from: r.bookings.id,
      to: r.bookingStatusHistory.bookingId,
    }),

    images: r.many.bookingImages({
      from: r.bookings.id,
      to: r.bookingImages.bookingId,
    }),

    cancellation: r.one.bookingCancellations({
      from: r.bookings.id,
      to: r.bookingCancellations.bookingId,
    }),

    reschedules: r.many.bookingReschedules({
      from: r.bookings.id,
      to: r.bookingReschedules.bookingId,
    }),

    payment: r.one.payments({
      from: r.bookings.id,
      to: r.payments.bookingId,
    }),

    review: r.one.reviews({
      from: r.bookings.id,
      to: r.reviews.bookingId,
    }),

    earning: r.one.partnerEarnings({
      from: r.bookings.id,
      to: r.partnerEarnings.bookingId,
    }),

    couponUsage: r.one.couponUsages({
      from: r.bookings.id,
      to: r.couponUsages.bookingId,
    }),
  },

  bookingItems: {
    booking: r.one.bookings({
      from: r.bookingItems.bookingId,
      to: r.bookings.id,
    }),

    package: r.one.servicePackages({
      from: r.bookingItems.packageId,
      to: r.servicePackages.id,
    }),

    addons: r.many.bookingAddons({
      from: r.bookingItems.id,
      to: r.bookingAddons.bookingItemId,
    }),
  },

  bookingAssignments: {
    booking: r.one.bookings({
      from: r.bookingAssignments.bookingId,
      to: r.bookings.id,
    }),
    partner: r.one.partnerProfiles({
      from: r.bookingAssignments.partnerId,
      to: r.partnerProfiles.id,
    }),
  },

  reviews: {
    booking: r.one.bookings({
      from: r.reviews.bookingId,
      to: r.bookings.id,
    }),

    customer: r.one.users({
      from: r.reviews.customerId,
      to: r.users.id,
    }),

    partner: r.one.partnerProfiles({
      from: r.reviews.partnerId,
      to: r.partnerProfiles.id,
    }),

    images: r.many.reviewImages({
      from: r.reviews.id,
      to: r.reviewImages.reviewId,
    }),
  },

  carts: {
    user: r.one.users({
      from: r.carts.userId,
      to: r.users.id,
    }),

    items: r.many.cartItems({
      from: r.carts.id,
      to: r.cartItems.cartId,
    }),
  },

  cartItems: {
    cart: r.one.carts({
      from: r.cartItems.cartId,
      to: r.carts.id,
    }),

    package: r.one.servicePackages({
      from: r.cartItems.packageId,
      to: r.servicePackages.id,
      optional: false,
    }),

    addons: r.many.cartItemAddons({
      from: r.cartItems.id,
      to: r.cartItemAddons.cartItemId,
    }),
  },

  cartItemAddons: {
    cartItem: r.one.cartItems({
      from: r.cartItemAddons.cartItemId,
      to: r.cartItems.id,
    }),

    addon: r.one.packageAddons({
      from: r.cartItemAddons.addonId,
      to: r.packageAddons.id,
      optional: false,
    }),
  },

  serviceCategories: {
    subCategories: r.many.serviceSubCategories({
      from: r.serviceCategories.id,
      to: r.serviceSubCategories.categoryId,
    }),
  },

  serviceSubCategories: {
    category: r.one.serviceCategories({
      from: r.serviceSubCategories.categoryId,
      to: r.serviceCategories.id,
    }),
    packages: r.many.servicePackages({
      from: r.serviceSubCategories.id,
      to: r.servicePackages.subcategoryId,
    }),
  },

  servicePackages: {
    subCategory: r.one.serviceSubCategories({
      from: r.servicePackages.subcategoryId,
      to: r.serviceSubCategories.id,
    }),
    features: r.many.packageFeatures({
      from: r.servicePackages.id,
      to: r.packageFeatures.packageId,
    }),
    addons: r.many.packageAddons({
      from: r.servicePackages.id,
      to: r.packageAddons.packageId,
    }),
  },

  packageFeatures: {
    package: r.one.servicePackages({
      from: r.packageFeatures.packageId,
      to: r.servicePackages.id,
    }),
  },

  packageAddons: {
    package: r.one.servicePackages({
      from: r.packageAddons.packageId,
      to: r.servicePackages.id,
    }),
  },

  // franchise
  franchises: {
    areas: r.many.franchiseAreas({ from: r.franchises.id, to: r.franchiseAreas.franchiseId }),
    members: r.many.franchiseMembers({ from: r.franchises.id, to: r.franchiseMembers.franchiseId }),
    bookings: r.many.bookings({ from: r.franchises.id, to: r.bookings.franchiseId }),
    partners: r.many.partnerProfiles({ from: r.franchises.id, to: r.partnerProfiles.franchiseId }),
  },
  franchiseAreas: {
    franchise: r.one.franchises({ from: r.franchiseAreas.franchiseId, to: r.franchises.id }),
  },
  franchiseMembers: {
    user: r.one.users({ from: r.franchiseMembers.userId, to: r.users.id }),
    franchise: r.one.franchises({ from: r.franchiseMembers.franchiseId, to: r.franchises.id }),
  },
}));
