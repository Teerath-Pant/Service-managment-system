import {
  BookingAssignmentStatus,
  DocumentType,
  Gender,
  Role,
  PartnerStatus,
  PartnerApprovalStatus,
  PartnerAreaRequestStatus,
  BookingStatus,
  PaymentStatus,
  RefundStatus,
  NotificationType,
  TicketStatus,
  TicketPriority,
  DayOfWeek,
  DeviceType,
  DiscountType,
  EarningsStatus,
  PayoutStatus,
  BookingImageType,
  NotificationDeliveryStatus,
  WalletTransactionType,
  WalletTransactionSource,
  FranchiseStatus,
  StaffPermission,
  FranchiseServiceStatus
} from "@repo/shared/enums";

import { sql } from "drizzle-orm";
import * as d from "drizzle-orm/pg-core";
import { uuidv7 } from "uuidv7";

export const roleEnum = d.pgEnum("role", Role.values);

export const genderEnum = d.pgEnum("gender", Gender.values);

export const documentTypeEnum = d.pgEnum("document_type", DocumentType.values);
export const franchiseStatusEnum = d.pgEnum("franchise_status", FranchiseStatus.values);
export const franchiseServiceStatusEnum = d.pgEnum(
  "franchise_service_status",
  FranchiseServiceStatus.values
);

export const partnerStatusEnum = d.pgEnum(
  "partner_status",
  PartnerStatus.values
);

export const partnerApprovalStatusEnum = d.pgEnum(
  "partner_approval_status",
  PartnerApprovalStatus.values
);

export const partnerAreaRequestStatusEnum = d.pgEnum(
  "partner_area_request_status",
  PartnerAreaRequestStatus.values
);

export const bookingStatusEnum = d.pgEnum(
  "booking_status",
  BookingStatus.values
);

export const bookingAssignmentStatusEnum = d.pgEnum(
  "booking_assignment_status",
  BookingAssignmentStatus.values
);

export const paymentStatusEnum = d.pgEnum(
  "payment_status",
  PaymentStatus.values
);

export const refundStatusEnum = d.pgEnum("refund_status", RefundStatus.values);

export const walletTransactionTypeEnum = d.pgEnum(
  "wallet_transaction_type",
  WalletTransactionType.values
);

export const walletTransactionSourceEnum = d.pgEnum(
  "wallet_transaction_source",
  WalletTransactionSource.values
);

export const notificationTypeEnum = d.pgEnum(
  "notification_type",
  NotificationType.values
);

export const ticketStatusEnum = d.pgEnum("ticket_status", TicketStatus.values);

export const ticketPriorityEnum = d.pgEnum(
  "ticket_priority",
  TicketPriority.values
);

export const dayOfWeekEnum = d.pgEnum("day_of_week", DayOfWeek.values);

export const deviceTypeEnum = d.pgEnum("device_type", DeviceType.values);

export const discountTypeEnum = d.pgEnum("discount_type", DiscountType.values);

export const earningsStatusEnum = d.pgEnum(
  "earnings_status",
  EarningsStatus.values
);

export const payoutStatusEnum = d.pgEnum("payout_status", PayoutStatus.values);

export const bookingImageTypeEnum = d.pgEnum(
  "booking_image_type",
  BookingImageType.values
);

export const notificationDeliveryStatusEnum = d.pgEnum(
  "notification_delivery_status",
  NotificationDeliveryStatus.values
);

const baseColumns = {
  id: d
    .uuid()
    .primaryKey()
    .$defaultFn(() => uuidv7()),
  createdAt: d.timestamp().defaultNow().notNull(),
  updatedAt: d
    .timestamp()
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
};

// -------------------------------
// Auth
// -------------------------------
export const users = d.snakeCase.table(
  "users",
  {
    ...baseColumns,
    name: d.text().notNull(),
    email: d.text().notNull(),
    emailVerified: d.boolean().default(false).notNull(),
    phone: d.text(),
    image: d.text(),
    role: roleEnum().default("customer").notNull(),
    isActive: d.boolean().default(true).notNull(),
  },
  (t) => [
    d.unique("uq_users_email").on(t.email),
    d.unique("uq_users_phone").on(t.phone),
  ]
);

export const sessions = d.snakeCase.table(
  "sessions",
  {
    ...baseColumns,
    expiresAt: d.timestamp().notNull(),
    token: d.text().notNull(),
    ipAddress: d.text(),
    userAgent: d.text(),
    userId: d
      .uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
  },
  (table) => [
    d.unique("uq_session_token").on(table.token),
    //
    d.index("idx_session_user_id").on(table.userId),
  ]
);

export const accounts = d.snakeCase.table(
  "accounts",
  {
    ...baseColumns,
    accountId: d.text().notNull(),
    providerId: d.text().notNull(),
    userId: d
      .uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    accessToken: d.text(),
    refreshToken: d.text(),
    idToken: d.text(),
    accessTokenExpiresAt: d.timestamp(),
    refreshTokenExpiresAt: d.timestamp(),
    scope: d.text(),
    password: d.text(),
  },
  (table) => [d.index("idx_account_user_id").on(table.userId)]
);

export const verifications = d.snakeCase.table(
  "verifications",
  {
    ...baseColumns,
    identifier: d.text().notNull(),
    value: d.text().notNull(),
    expiresAt: d.timestamp().notNull(),
  },
  (table) => [d.index("idx_verification_identifier").on(table.identifier)]
);

// -------------------------------
// Customer
// -------------------------------
export const customerProfiles = d.snakeCase.table(
  "customer_profiles",
  {
    ...baseColumns,
    userId: d
      .uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    gender: genderEnum(),
    dob: d.date(),
    defaultAddressId: d
      .uuid()
      .references(() => addresses.id, { onDelete: "set null" }),
  },
  (t) => [d.unique("uq_customer_profiles_user_id").on(t.userId)]
);

export const addresses = d.snakeCase.table(
  "addresses",
  {
    ...baseColumns,
    userId: d
      .uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    label: d.text(),
    fullName: d.text().notNull(),
    phone: d.text().notNull(),
    addressLine1: d.text().notNull(),
    addressLine2: d.text(),
    landmark: d.text(),
    city: d.text().notNull(),
    state: d.text().notNull(),
    country: d.text().notNull(),
    postalCode: d.text().notNull(),
    // Required: distance to partners is computed from these.
    // PostGIS `location` (geography) is a generated column added in SQL, see
    // the postgis_location migration; query it with sql`` (not in this schema).
    latitude: d.decimal({ precision: 10, scale: 7 }).notNull(),
    longitude: d.decimal({ precision: 10, scale: 7 }).notNull(),
    isDefault: d.boolean().notNull().default(false),
    // Set when the customer deletes it. The row stays so old bookings keep
    // their address, but it is no longer listed or bookable.
    deletedAt: d.timestamp(),
  },
  (t) => [
    d
      .uniqueIndex("uqx_addresses_user_id_is_default")
      .on(t.userId)
      .where(sql`${t.isDefault} = true`),
    //
    d.index("idx_addresses_user_id").on(t.userId),
    d.index("idx_addresses_user_id_is_default").on(t.userId, t.isDefault),
    //
    d.check(
      "ck_addresses_latitude_between_minus_90_and_90",
      sql`${t.latitude} BETWEEN -90 AND 90`
    ),
    d.check(
      "ck_addresses_longitude_between_minus_180_and_180",
      sql`${t.longitude} BETWEEN -180 AND 180`
    ),
  ]
);

// -------------------------------
// Partner
// -------------------------------
export const partnerProfiles = d.snakeCase.table(
  "partner_profiles",
  {
    ...baseColumns,
    userId: d
      .uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    fullName: d.text().notNull(),
    phone: d.text().notNull(),
    alternatePhone: d.text(),
    bio: d.text(),
    experienceYears: d.integer().notNull().default(0),
    status: partnerStatusEnum().notNull().default("active"),
    approvalStatus: partnerApprovalStatusEnum().notNull().default("pending"),
    averageRating: d.numeric({ precision: 3, scale: 2 }).notNull().default("0"),
    totalReviews: d.integer().notNull().default(0),
    completedJobs: d.integer().notNull().default(0),
    franchiseId: d.uuid().notNull().references(() => franchises.id, { onDelete: "restrict"     }),
    // The pincode of the area the partner works in (chosen at sign-up). Null for partners who
    // joined before it was stored. It only changes through an admin-approved area request.
    postalCode: d.text(),
    approvedBy: d.uuid().references(() => users.id, { onDelete: "set null" }),
    commissionPercentage: d
      .numeric({ precision: 5, scale: 2 })
      .notNull()
      .default("10"),
    onlineStatus: d.boolean().notNull().default(false),
  },
  (t) => [
    d.unique("uq_partner_profiles_user_id").on(t.userId),
    d.unique("uq_partner_profiles_phone").on(t.phone),
    //
    d.index("idx_partner_profiles_approval_status").on(t.approvalStatus),
    d.index("idx_partner_profiles_status").on(t.status),
    d.index("idx_partner_profiles_franchise_id_approval").on(t.franchiseId, t.approvalStatus),
    //
    d.check(
      "ck_partner_profiles_experience_years_non_negative",
      sql`${t.experienceYears} >= 0`
    ),
    d.check(
      "ck_partner_profiles_average_rating_0_to_5",
      sql`${t.averageRating} BETWEEN 0 AND 5`
    ),
    d.check(
      "ck_partner_profiles_commission_percentage_0_to_100",
      sql`${t.commissionPercentage} BETWEEN 0 AND 100`
    ),
    d.check(
      "ck_partner_profiles_total_reviews_non_negative",
      sql`${t.totalReviews} >= 0`
    ),
    d.check(
      "ck_partner_profiles_completed_jobs_non_negative",
      sql`${t.completedJobs} >= 0`
    ),
  ]
);

// A partner's request to work in another pincode. Approving it moves the partner to the franchise
// that serves that pincode; until then nothing about the partner's area changes.
export const partnerAreaRequests = d.snakeCase.table(
  "partner_area_requests",
  {
    ...baseColumns,
    partnerId: d
      .uuid()
      .notNull()
      .references(() => partnerProfiles.id, { onDelete: "cascade" }),
    fromPostalCode: d.text(),
    fromFranchiseId: d
      .uuid()
      .notNull()
      .references(() => franchises.id, { onDelete: "restrict" }),
    toPostalCode: d.text().notNull(),
    toFranchiseId: d
      .uuid()
      .notNull()
      .references(() => franchises.id, { onDelete: "restrict" }),
    status: partnerAreaRequestStatusEnum().notNull().default("pending"),
    reviewedBy: d.uuid().references(() => users.id, { onDelete: "set null" }),
    reviewedAt: d.timestamp(),
    rejectionReason: d.text(),
  },
  (t) => [
    // One open request per partner.
    d
      .uniqueIndex("uqx_partner_area_requests_one_pending")
      .on(t.partnerId)
      .where(sql`${t.status} = 'pending'`),
    d.index("idx_partner_area_requests_status").on(t.status),
    d.index("idx_partner_area_requests_partner_id").on(t.partnerId),
  ]
);

export const partnerDocuments = d.snakeCase.table(
  "partner_documents",
  {
    ...baseColumns,
    partnerId: d
      .uuid()
      .notNull()
      .references(() => partnerProfiles.id, { onDelete: "cascade" }),
    documentType: documentTypeEnum().notNull(),
    documentNumber: d.text().notNull(),
    frontImage: d.text().notNull(),
    backImage: d.text(),
    verified: d.boolean().notNull().default(false),
    verifiedBy: d.uuid().references(() => users.id, { onDelete: "set null" }),
    verifiedAt: d.timestamp(),
    // Set when an admin rejects; the partner sees it and re-uploads.
    rejectionReason: d.text(),
  },

  (t) => [
    d
      .unique("uq_partner_documents_document_type_document_number")
      .on(t.documentType, t.documentNumber),
    //
    d.index("idx_partner_documents_partner_id").on(t.partnerId),
    d.index("idx_partner_documents_document_type").on(t.documentType),
  ]
);

export const partnerServices = d.snakeCase.table(
  "partner_services",
  {
    ...baseColumns,
    partnerId: d
      .uuid()
      .notNull()
      .references(() => partnerProfiles.id, { onDelete: "cascade" }),
    packageId: d
      .uuid()
      .notNull()
      .references(() => servicePackages.id, { onDelete: "restrict" }),
    customPrice: d.decimal({ precision: 12, scale: 2 }),
    isActive: d.boolean().notNull().default(true),
  },
  (t) => [
    d
      .unique("uq_partner_services_partner_package")
      .on(t.partnerId, t.packageId),
    //
    d.index("idx_partner_services_partner_id").on(t.partnerId),
    d.index("idx_partner_services_package_id").on(t.packageId),
    //
    d.check(
      "ck_partner_services_custom_price_non_negative",
      sql`${t.customPrice} IS NULL OR ${t.customPrice} >= 0`
    ),
  ]
);

export const partnerAvailability = d.snakeCase.table(
  "partner_availability",
  {
    ...baseColumns,
    partnerId: d
      .uuid()
      .notNull()
      .references(() => partnerProfiles.id, { onDelete: "cascade" }),
    dayOfWeek: dayOfWeekEnum("day_of_week").notNull(),
    startTime: d.time().notNull(),
    endTime: d.time().notNull(),
    isAvailable: d.boolean().notNull().default(true),
  },
  (t) => [
    d.unique("uq_partner_availability").on(t.partnerId, t.dayOfWeek),
    //
    d.check(
      "ck_partner_availability_start_time_before_end_time",
      sql`${t.startTime} < ${t.endTime}`
    ),
  ]
);

export const partnerLocations = d.snakeCase.table(
  "partner_locations",
  {
    partnerId: d
      .uuid()
      .primaryKey()
      .references(() => partnerProfiles.id, { onDelete: "cascade" }),
    // Fixed base point of the partner (set once), plus how far they will travel.
    // PostGIS `location` generated column: see the postgis_location migration.
    latitude: d.decimal({ precision: 10, scale: 7 }).notNull(),
    longitude: d.decimal({ precision: 10, scale: 7 }).notNull(),
    serviceRadiusKm: d.integer().notNull().default(10),
  },
  (t) => [
    d.check(
      "ck_partner_locations_service_radius_km_1_to_25",
      sql`${t.serviceRadiusKm} BETWEEN 1 AND 25`
    ),
    d.check(
      "ck_partner_locations_latitude_between_minus_90_and_90",
      sql`${t.latitude} BETWEEN -90 AND 90`
    ),
    d.check(
      "ck_partner_locations_longitude_between_minus_180_and_180",
      sql`${t.longitude} BETWEEN -180 AND 180`
    ),
  ]
);

export const partnerBankAccounts = d.snakeCase.table(
  "partner_bank_accounts",
  {
    ...baseColumns,
    partnerId: d
      .uuid()
      .notNull()
      .references(() => partnerProfiles.id, { onDelete: "cascade" }),
    accountHolderName: d.text().notNull(),
    accountNumber: d.text().notNull(),
    ifscCode: d.text().notNull(),
    bankName: d.text().notNull(),
    isPrimary: d.boolean().notNull().default(false),
    verified: d.boolean().notNull().default(false),
  },
  (t) => [
    d.unique("uq_partner_bank_accounts_account_number").on(t.accountNumber),
    //
    d.index("idx_partner_bank_accounts_partner_id").on(t.partnerId),
  ]
);

// -------------------------------
// Catalog
// -------------------------------
export const serviceCategories = d.snakeCase.table(
  "service_categories",
  {
    ...baseColumns,
    name: d.text().notNull(),
    slug: d.text().notNull(),
    icon: d.text(),
    image: d.text(),
    isActive: d.boolean().notNull().default(true),
    isFeatured: d.boolean().default(false).notNull(),
    sortOrder: d.integer().notNull().default(0),
    // Null = global (admin). Set = this franchise's own, visible in its area only.
    franchiseId: d.uuid().references(() => franchises.id, { onDelete: "cascade" }),
  },
  (t) => [
    d.unique("uq_service_categories_name").on(t.name),
    d.unique("uq_service_categories_slug").on(t.slug),
  ]
);

export const serviceSubCategories = d.snakeCase.table(
  "service_sub_categories",
  {
    ...baseColumns,
    categoryId: d
      .uuid()
      .notNull()
      .references(() => serviceCategories.id, { onDelete: "cascade" }),
    name: d.text().notNull(),
    slug: d.text().notNull(),
    description: d.text(),
    image: d.text(),
    isActive: d.boolean().notNull().default(true),
    franchiseId: d.uuid().references(() => franchises.id, { onDelete: "cascade" }),
  },
  (t) => [
    d.unique("uq_service_sub_categories_slug").on(t.slug),
    d
      .unique("uq_service_sub_categories_category_id_name")
      .on(t.categoryId, t.name),
    //
    d.index("idx_service_sub_categories_category_id").on(t.categoryId),
  ]
);

// Banners shown on the customer service page. No sub-category = every page.
export const banners = d.snakeCase.table(
  "banners",
  {
    ...baseColumns,
    title: d.text().notNull(),
    subtitle: d.text(),
    image: d.text(),
    subCategoryId: d
      .uuid()
      .references(() => serviceSubCategories.id, { onDelete: "cascade" }),
    sortOrder: d.integer().notNull().default(0),
    isActive: d.boolean().notNull().default(true),
    franchiseId: d.uuid().references(() => franchises.id, { onDelete: "cascade" }),
  },
  (t) => [d.index("idx_banners_sub_category_id").on(t.subCategoryId)]
);

export const servicePackages = d.snakeCase.table(
  "service_packages",
  {
    ...baseColumns,
    subcategoryId: d
      .uuid()
      .notNull()
      .references(() => serviceSubCategories.id, { onDelete: "cascade" }),
    name: d.text().notNull(),
    description: d.text(),
    image: d.text(),
    durationMinutes: d.integer().notNull(),
    basePrice: d.decimal({ precision: 12, scale: 2 }).notNull(),
    discountPrice: d.decimal({ precision: 12, scale: 2 }),
    taxPercentage: d
      .decimal({ precision: 5, scale: 2 })
      .notNull()
      .default("18"),
    isActive: d.boolean().notNull().default(true),
    isFeatured: d.boolean().default(false).notNull(),
    franchiseId: d.uuid().references(() => franchises.id, { onDelete: "cascade" }),
  },
  (t) => [
    d
      .unique("uq_service_packages_subcategory_id_name")
      .on(t.subcategoryId, t.name),
    //
    d.index("idx_service_packages_subcategory_id").on(t.subcategoryId),
    //
    d.check(
      "ck_service_packages_duration_minutes_positive",
      sql`${t.durationMinutes} > 0`
    ),
    d.check(
      "ck_service_packages_base_price_non_negative",
      sql`${t.basePrice} >= 0`
    ),
    d.check(
      "ck_service_packages_discount_price_non_negative",
      sql`${t.discountPrice} >= 0`
    ),
    d.check(
      "ck_service_packages_tax_percentage_non_negative",
      sql`${t.taxPercentage} >= 0`
    ),
    d.check(
      "ck_service_packages_discount_price_less_than_or_equal_to_base_price",
      sql`${t.discountPrice} <= ${t.basePrice}`
    ),
  ]
);

export const packageFeatures = d.snakeCase.table(
  "package_features",
  {
    ...baseColumns,
    packageId: d
      .uuid()
      .notNull()
      .references(() => servicePackages.id, { onDelete: "cascade" }),
    title: d.text().notNull(),
    displayOrder: d.integer().notNull().default(0),
  },
  (t) => [
    d.unique("uq_package_features_package_id_title").on(t.packageId, t.title),
    //
    d.index("idx_package_features_package_id").on(t.packageId),
  ]
);

export const packageAddons = d.snakeCase.table(
  "package_addons",
  {
    ...baseColumns,
    packageId: d
      .uuid()
      .notNull()
      .references(() => servicePackages.id, { onDelete: "cascade" }),
    name: d.text().notNull(),
    price: d.decimal({ precision: 12, scale: 2 }).notNull(),
    isActive: d.boolean().notNull().default(true),
  },
  (t) => [
    d.index("idx_package_addons_package_id").on(t.packageId),
    //
    d.check("ck_package_addons_price_non_negative", sql`${t.price} >= 0`),
  ]
);

// -------------------------------
// Cart
// -------------------------------
export const carts = d.snakeCase.table("carts", {
  ...baseColumns,
  userId: d
    .uuid()
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
});

export const cartItems = d.snakeCase.table(
  "cart_items",
  {
    ...baseColumns,
    cartId: d
      .uuid()
      .notNull()
      .references(() => carts.id, { onDelete: "cascade" }),
    packageId: d
      .uuid()
      .notNull()
      .references(() => servicePackages.id, { onDelete: "cascade" }),
    quantity: d.integer().notNull().default(1),
  },
  (t) => [
    d.unique("uq_cart_items_cart_id_package_id").on(t.cartId, t.packageId),
    //
    d.index("idx_cart_items_cart_id").on(t.cartId),
    //
    d.check("ck_cart_items_quantity_positive", sql`${t.quantity} > 0`),
  ]
);

export const cartItemAddons = d.snakeCase.table(
  "cart_item_addons",
  {
    ...baseColumns,
    cartItemId: d
      .uuid()
      .notNull()
      .references(() => cartItems.id, { onDelete: "cascade" }),
    addonId: d
      .uuid()
      .notNull()
      .references(() => packageAddons.id, { onDelete: "cascade" }),
  },
  (t) => [
    d
      .unique("uq_cart_item_addons_cart_item_id_addon_id")
      .on(t.cartItemId, t.addonId),
    //
    d.index("idx_cart_item_addons_cart_item_id").on(t.cartItemId),
  ]
);

// -------------------------------
// Booking
// -------------------------------
export const bookings = d.snakeCase.table(
  "bookings",
  {
    ...baseColumns,
    bookingNumber: d.text().notNull(),
    customerId: d
      .uuid()
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    addressId: d
      .uuid()
      .notNull()
      .references(() => addresses.id, { onDelete: "restrict" }),
    scheduledAt: d.timestamp().notNull(),
    status: bookingStatusEnum().notNull().default("pending"),
    subtotal: d.numeric({ precision: 12, scale: 2 }).notNull(),
    discountAmount: d
      .numeric({ precision: 12, scale: 2 })
      .notNull()
      .default("0"),
    taxAmount: d.numeric({ precision: 12, scale: 2 }).notNull().default("0"),
    couponId: d.uuid().references(() => coupons.id, { onDelete: "set null" }),
    totalAmount: d.numeric({ precision: 12, scale: 2 }).notNull(),
    notes: d.text(),
    franchiseId: d.uuid().notNull().references(() => franchises.id, { onDelete: "restrict" }),
    cancelReason: d.text(),
    // Partner's note on the problem found on site, sent to admin with the before photos.
    partnerReport: d.text(),
    partnerReportSentAt: d.timestamp(),
    // Set for "describe your problem" requests (no packages; notes = problem).
    serviceSubCategoryId: d
      .uuid()
      .references(() => serviceSubCategories.id, { onDelete: "restrict" }),
  },
  (t) => [
    d.unique("uq_bookings_booking_number").on(t.bookingNumber),
    //
    d.index("idx_bookings_customer_id").on(t.customerId),
    d.index("idx_bookings_status").on(t.status),
    d.index("idx_bookings_scheduled_at").on(t.scheduledAt),
    d.index("idx_bookings_customer_id_status").on(t.customerId, t.status),
    d.index("idx_bookings_created_at").on(t.createdAt),
    d.index("idx_bookings_franchise_id_status").on(t.franchiseId, t.status),
    d.index("idx_bookings_franchise_id_scheduled_at").on(t.franchiseId, t.scheduledAt),
    //
    d.check("ck_bookings_subtotal_non_negative", sql`${t.subtotal} >= 0`),
    d.check(
      "ck_bookings_discount_amount_non_negative",
      sql`${t.discountAmount} >= 0`
    ),
    d.check("ck_bookings_tax_amount_non_negative", sql`${t.taxAmount} >= 0`),
    d.check(
      "ck_bookings_total_amount_non_negative",
      sql`${t.totalAmount} >= 0`
    ),
    d.check(
      "ck_bookings_discount_amount_less_than_subtotal",
      sql`${t.discountAmount} <= ${t.subtotal}`
    ),
  ]
);

// The code a customer tells the partner to start a job. One row per booking; a new code
// (resend) overwrites the old one. Short-lived and limited to a few tries; it goes to the
// customer by SMS only. See apps/server/src/modules/bookings/start-otp.ts.
export const bookingStartOtps = d.snakeCase.table(
  "booking_start_otps",
  {
    ...baseColumns,
    bookingId: d
      .uuid()
      .notNull()
      .references(() => bookings.id, { onDelete: "cascade" }),
    code: d.text().notNull(),
    expiresAt: d.timestamp().notNull(),
    // Wrong guesses on the current code.
    attempts: d.integer().notNull().default(0),
    // How many times a code was sent for this booking (the first one counts).
    sendCount: d.integer().notNull().default(1),
    lastSentAt: d.timestamp().notNull(),
    // Set when the partner entered the right code and the job started.
    verifiedAt: d.timestamp(),
  },
  (t) => [
    d.unique("uq_booking_start_otps_booking_id").on(t.bookingId),
    //
    d.check("ck_booking_start_otps_attempts_non_negative", sql`${t.attempts} >= 0`),
    d.check("ck_booking_start_otps_send_count_positive", sql`${t.sendCount} > 0`),
  ]
);

export const bookingItems = d.snakeCase.table(
  "booking_items",
  {
    ...baseColumns,
    bookingId: d
      .uuid()
      .notNull()
      .references(() => bookings.id, { onDelete: "cascade" }),
    packageId: d
      .uuid()
      .notNull()
      .references(() => servicePackages.id, { onDelete: "restrict" }),
    quantity: d.integer().notNull().default(1),
    unitPrice: d.decimal({ precision: 12, scale: 2 }).notNull(),
    totalPrice: d.decimal({ precision: 12, scale: 2 }).notNull(),
  },
  (t) => [
    d.index("idx_booking_items_booking_id").on(t.bookingId),
    d.index("idx_booking_items_package_id").on(t.packageId),
    //
    d.check("ck_booking_items_quantity_positive", sql`${t.quantity} > 0`),
    d.check(
      "ck_booking_items_unit_price_non_negative",
      sql`${t.unitPrice} >= 0`
    ),
    d.check(
      "ck_booking_items_total_price_non_negative",
      sql`${t.totalPrice} >= 0`
    ),
  ]
);

export const bookingAddons = d.snakeCase.table(
  "booking_addons",
  {
    ...baseColumns,
    bookingItemId: d
      .uuid()
      .notNull()
      .references(() => bookingItems.id, { onDelete: "cascade" }),
    addonId: d
      .uuid()
      .notNull()
      .references(() => packageAddons.id, { onDelete: "restrict" }),
    price: d.decimal({ precision: 12, scale: 2 }).notNull(),
  },
  (t) => [
    d.index("idx_booking_addons_booking_item_id").on(t.bookingItemId),
    d.index("idx_booking_addons_addon_id").on(t.addonId),
    //
    d.check("ck_booking_addons_price_not_negative", sql`${t.price} >= 0`),
  ]
);

export const bookingAssignments = d.snakeCase.table(
  "booking_assignments",
  {
    ...baseColumns,
    bookingId: d
      .uuid()
      .notNull()
      .references(() => bookings.id, { onDelete: "cascade" }),
    partnerId: d
      .uuid()
      .notNull()
      .references(() => partnerProfiles.id, { onDelete: "restrict" }),
    assignedAt: d.timestamp().notNull(),
    acceptedAt: d.timestamp(),
    rejectedAt: d.timestamp(),
    status: bookingAssignmentStatusEnum().notNull(),
    assignedBy: d.uuid().references(() => users.id, { onDelete: "set null" }),
  },
  (t) => [
    d.index("idx_booking_assignments_booking_id").on(t.bookingId),
    d.index("idx_booking_assignments_partner_id").on(t.partnerId),
    d.index("idx_booking_assignments_status").on(t.status),
    d
      .index("idx_booking_assignments_partner_id_status")
      .on(t.partnerId, t.status),
  ]
);

export const bookingStatusHistory = d.snakeCase.table(
  "booking_status_history",
  {
    ...baseColumns,
    bookingId: d
      .uuid()
      .notNull()
      .references(() => bookings.id, { onDelete: "cascade" }),
    oldStatus: bookingStatusEnum("old_status"),
    newStatus: bookingStatusEnum("new_status").notNull(),
    changedBy: d.uuid().references(() => users.id, { onDelete: "set null" }),
  },
  (t) => [d.index("idx_booking_status_history_booking_id").on(t.bookingId)]
);

export const bookingImages = d.snakeCase.table(
  "booking_images",
  {
    ...baseColumns,
    bookingId: d
      .uuid()
      .notNull()
      .references(() => bookings.id, { onDelete: "cascade" }),
    uploadedBy: d.uuid().references(() => users.id, { onDelete: "set null" }),
    imageUrl: d.text().notNull(),
    type: bookingImageTypeEnum("type").notNull(),
  },
  (t) => [
    d.index("idx_booking_images_booking_id").on(t.bookingId),
    d.index("idx_booking_images_uploaded_by").on(t.uploadedBy),
  ]
);

export const bookingCancellations = d.snakeCase.table(
  "booking_cancellations",
  {
    ...baseColumns,
    bookingId: d
      .uuid()
      .notNull()
      .references(() => bookings.id, { onDelete: "cascade" }),
    cancelledBy: d.uuid().references(() => users.id, { onDelete: "set null" }),
    reason: d.text().notNull(),
    refundAmount: d.decimal({ precision: 12, scale: 2 }),
    cancelledAt: d.timestamp().notNull().defaultNow(),
  },
  (t) => [
    d.unique("uq_booking_cancellations_booking_id").on(t.bookingId),
    //
    d.check(
      "ck_booking_cancellations_refund_amount_non_negative",
      sql`${t.refundAmount} IS NULL OR ${t.refundAmount} >= 0`
    ),
  ]
);

export const bookingReschedules = d.snakeCase.table(
  "booking_reschedules",
  {
    ...baseColumns,
    bookingId: d
      .uuid()
      .notNull()
      .references(() => bookings.id, { onDelete: "cascade" }),
    oldSlot: d.timestamp().notNull(),
    newSlot: d.timestamp().notNull(),
    rescheduledBy: d.uuid().references(() => users.id, {
      onDelete: "set null",
    }),
    reason: d.text(),
  },
  (t) => [
    d.index("idx_booking_reschedules_booking_id").on(t.bookingId),
    //
    d.check(
      "ck_booking_reschedules_slot_changed",
      sql`${t.oldSlot} <> ${t.newSlot}`
    ),
  ]
);

// -------------------------------
// Payments
// -------------------------------
export const payments = d.snakeCase.table(
  "payments",
  {
    ...baseColumns,
    bookingId: d
      .uuid()
      .notNull()
      .references(() => bookings.id, { onDelete: "restrict" }),
    customerId: d
      .uuid()
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    amount: d.decimal({ precision: 12, scale: 2 }).notNull(),
    currency: d.varchar({ length: 3 }).notNull().default("INR"),
    gateway: d.text().notNull(),
    gatewayTransactionId: d.text(),
    paymentStatus: paymentStatusEnum().notNull(),
    paidAt: d.timestamp(),
  },
  (t) => [
    d.unique("uq_payments_gateway_transaction_id").on(t.gatewayTransactionId),
    //
    d.index("idx_payments_booking_id").on(t.bookingId),
    d.index("idx_payments_customer_id").on(t.customerId),
    d.index("idx_payments_payment_status").on(t.paymentStatus),
    //
    d.check("ck_payments_amount_non_negative", sql`${t.amount} >= 0`),
    d.check("ck_payments_currency", sql`${t.currency} = 'INR'`),
  ]
);

export const refunds = d.snakeCase.table(
  "refunds",
  {
    ...baseColumns,
    paymentId: d
      .uuid()
      .notNull()
      .references(() => payments.id, { onDelete: "restrict" }),
    amount: d.decimal({ precision: 12, scale: 2 }).notNull(),
    reason: d.text(),
    status: refundStatusEnum().notNull(),
  },
  (t) => [
    d.index("idx_refunds_payment_id").on(t.paymentId),
    //
    d.check("ck_refunds_amount_non_negative", sql`${t.amount} >= 0`),
  ]
);

// Store credit. Refunds land here; it can only be spent on bookings.
export const wallets = d.snakeCase.table(
  "wallets",
  {
    ...baseColumns,
    userId: d
      .uuid()
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    balance: d.decimal({ precision: 12, scale: 2 }).notNull().default("0"),
  },
  (t) => [
    d.unique("uq_wallets_user_id").on(t.userId),
    d.check("ck_wallets_balance_non_negative", sql`${t.balance} >= 0`),
  ]
);

// One row per change to a wallet: where it came from and why.
export const walletTransactions = d.snakeCase.table(
  "wallet_transactions",
  {
    ...baseColumns,
    walletId: d
      .uuid()
      .notNull()
      .references(() => wallets.id, { onDelete: "restrict" }),
    userId: d
      .uuid()
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    type: walletTransactionTypeEnum().notNull(),
    source: walletTransactionSourceEnum().notNull(),
    amount: d.decimal({ precision: 12, scale: 2 }).notNull(),
    balanceAfter: d.decimal({ precision: 12, scale: 2 }).notNull(),
    bookingId: d.uuid().references(() => bookings.id, { onDelete: "restrict" }),
    reason: d.text().notNull(),
    createdBy: d.uuid().references(() => users.id, { onDelete: "set null" }),
  },
  (t) => [
    d.index("idx_wallet_transactions_user_id").on(t.userId, t.createdAt),
    d.index("idx_wallet_transactions_booking_id").on(t.bookingId),
    d.check("ck_wallet_transactions_amount_positive", sql`${t.amount} > 0`),
  ]
);

// Platform-wide settings. A single row, created the first time it is set.
export const platformSettings = d.snakeCase.table(
  "platform_settings",
  {
    ...baseColumns,
    // Percent we keep from every completed job, for all partners.
    commissionPercentage: d
      .numeric({ precision: 5, scale: 2 })
      .notNull()
      .default("10"),
    // Partner's cut of every job (franchise-wise value wins when set).
    partnerSharePercentage: d
      .numeric({ precision: 5, scale: 2 })
      .notNull()
      .default("80"),
    // Days an earning is held before the partner / franchise can take it.
    holdDays: d.integer().notNull().default(7),
  },
  (t) => [
    d.check(
      "ck_platform_settings_partner_share_0_to_100",
      sql`${t.partnerSharePercentage} BETWEEN 0 AND 100`
    ),
    d.check(
      "ck_platform_settings_commission_0_to_100",
      sql`${t.commissionPercentage} BETWEEN 0 AND 100`
    ),
  ]
);

export const coupons = d.snakeCase.table(
  "coupons",
  {
    ...baseColumns,
    code: d.text().notNull(),
    title: d.text().notNull(),
    discountType: discountTypeEnum().notNull(),
    discountValue: d.decimal({ precision: 12, scale: 2 }).notNull(),
    maxDiscount: d.decimal({ precision: 12, scale: 2 }),
    minimumOrder: d.decimal({ precision: 12, scale: 2 }).notNull().default("0"),
    usageLimit: d.integer(),
    usedCount: d.integer().notNull().default(0),
    startsAt: d.timestamp().notNull(),
    expiresAt: d.timestamp().notNull(),
    isActive: d.boolean().notNull().default(true),
    franchiseId: d.uuid().references(() => franchises.id, { onDelete: "cascade" }),
  },
  (t) => [
    d.unique("uq_coupons_code").on(t.code),
    //
    d.check(
      "ck_coupons_discount_value_non_negative",
      sql`${t.discountValue} >= 0`
    ),
    d.check("ck_coupons_max_discount_non_negative", sql`${t.maxDiscount} >= 0`),
    d.check(
      "ck_coupons_minimum_order_non_negative",
      sql`${t.minimumOrder} >= 0`
    ),
    d.check("ck_coupons_used_count_non_negative", sql`${t.usedCount} >= 0`),
    d.check(
      "ck_coupons_usage_limit_positive",
      sql`${t.usageLimit} IS NULL OR ${t.usageLimit} > 0`
    ),
  ]
);

export const couponUsages = d.snakeCase.table(
  "coupon_usages",
  {
    ...baseColumns,
    couponId: d
      .uuid()
      .notNull()
      .references(() => coupons.id, { onDelete: "cascade" }),
    customerId: d
      .uuid()
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    bookingId: d
      .uuid()
      .notNull()
      .references(() => bookings.id, { onDelete: "cascade" }),
    usedAt: d.timestamp().notNull(),
  },
  (t) => [d.unique("uq_coupon_usages_booking_id").on(t.bookingId)]
);

// -------------------------------
// Reviews
// -------------------------------
export const reviews = d.snakeCase.table(
  "reviews",
  {
    ...baseColumns,
    bookingId: d
      .uuid()
      .notNull()
      .references(() => bookings.id, { onDelete: "cascade" }),
    customerId: d
      .uuid()
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    partnerId: d
      .uuid()
      .notNull()
      .references(() => partnerProfiles.id, { onDelete: "restrict" }),
    rating: d.integer().notNull(),
    review: d.text(),
  },
  (t) => [
    d.unique("uq_reviews_booking_id").on(t.bookingId),
    //
    d.index("idx_reviews_partner_id").on(t.partnerId),
    d.index("idx_reviews_customer_id").on(t.customerId),
    //
    d.check("ck_reviews_rating_1_to_5", sql`${t.rating} BETWEEN 1 AND 5`),
  ]
);

export const reviewImages = d.snakeCase.table(
  "review_images",
  {
    ...baseColumns,
    reviewId: d
      .uuid()
      .notNull()
      .references(() => reviews.id, { onDelete: "cascade" }),
    imageUrl: d.text().notNull(),
  },
  (t) => [d.index("idx_review_images_review_id").on(t.reviewId)]
);

// -------------------------------
// Support
// -------------------------------
export const supportTickets = d.snakeCase.table(
  "support_tickets",
  {
    ...baseColumns,
    userId: d
      .uuid()
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    bookingId: d.uuid().references(() => bookings.id, { onDelete: "set null" }),
    subject: d.text().notNull(),
    description: d.text().notNull(),
    status: ticketStatusEnum().notNull().default("open"),
    priority: ticketPriorityEnum().notNull().default("medium"),
    franchiseId: d.uuid().references(() => franchises.id, { onDelete: "restrict" }),
    assignedStaffId: d.uuid().references(() => users.id, { onDelete: "set null" }),
  },
  (t) => [
    d.index("idx_support_tickets_user_id").on(t.userId),
    d.index("idx_support_tickets_booking_id").on(t.bookingId),
    d.index("idx_support_tickets_status").on(t.status),
    d.index("idx_support_tickets_franchise_id_status").on(t.franchiseId, t.status),
  ]
);

export const supportMessages = d.snakeCase.table(
  "support_messages",
  {
    ...baseColumns,
    ticketId: d
      .uuid()
      .notNull()
      .references(() => supportTickets.id, { onDelete: "cascade" }),
    senderId: d
      .uuid()
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    message: d.text().notNull(),
  },
  (t) => [
    d.index("idx_support_messages_ticket_id").on(t.ticketId),
    d.index("idx_support_messages_sender_id").on(t.senderId),
  ]
);

// -------------------------------
// Notifications
// -------------------------------
export const notifications = d.snakeCase.table(
  "notifications",
  {
    ...baseColumns,
    userId: d
      .uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: d.text().notNull(),
    message: d.text().notNull(),
    type: notificationTypeEnum().notNull(),
    isRead: d.boolean().notNull().default(false),
    readAt: d.timestamp(),
  },
  (t) => [
    d.index("idx_notifications_user_id").on(t.userId),
    d.index("idx_notifications_user_id_is_read").on(t.userId, t.isRead),
  ]
);

export const deviceTokens = d.snakeCase.table(
  "device_tokens",
  {
    ...baseColumns,
    userId: d
      .uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    deviceType: deviceTypeEnum().notNull(),
    pushToken: d.text().notNull(),
    lastUsedAt: d.timestamp(),
  },
  (t) => [d.unique("uq_device_tokens_push_token").on(t.pushToken)]
);

export const notificationLogs = d.snakeCase.table(
  "notification_logs",
  {
    ...baseColumns,
    notificationId: d
      .uuid()
      .notNull()
      .references(() => notifications.id, { onDelete: "cascade" }),
    provider: d.text().notNull(),
    status: notificationDeliveryStatusEnum().notNull(),
    response: d.jsonb(),
  },
  (t) => [d.index("idx_notification_logs_notification_id").on(t.notificationId)]
);

// -------------------------------
// Finance
// -------------------------------
export const partnerEarnings = d.snakeCase.table(
  "partner_earnings",
  {
    ...baseColumns,
    partnerId: d
      .uuid()
      .notNull()
      .references(() => partnerProfiles.id, { onDelete: "restrict" }),
    bookingId: d
      .uuid()
      .notNull()
      .references(() => bookings.id, { onDelete: "restrict" }),
    grossAmount: d.decimal({ precision: 12, scale: 2 }).notNull(),
    platformFee: d.decimal({ precision: 12, scale: 2 }).notNull(),
    franchiseId: d.uuid().notNull().references(() => franchises.id, { onDelete: "restrict" }),
    franchiseFee: d.decimal({ precision: 12, scale: 2 }).notNull().default("0"),
    // grossAmount = netAmount (partner) + franchiseFee (franchise net) + platformFee (our royalty)
    netAmount: d.decimal({ precision: 12, scale: 2 }).notNull(),
    status: earningsStatusEnum().notNull(),
    // Held until this time (job completed + hold days). pending + availableAt <= now = withdrawable.
    availableAt: d.timestamp().notNull().defaultNow(),
    // A refund after the hold: the share is clawed back from the next earning / payout.
    reversedAfterRelease: d.boolean().notNull().default(false),
    reversedAt: d.timestamp(),
  },
  (t) => [
    d.unique("uq_partner_earnings_booking_id").on(t.bookingId),
    //
    d.check(
      "ck_partner_earnings_gross_amount_non_negative",
      sql`${t.grossAmount} >= 0`
    ),
    d.check(
      "ck_partner_earnings_platform_fee_non_negative",
      sql`${t.platformFee} >= 0`
    ),
    d.check(
      "ck_partner_earnings_net_amount_non_negative",
      sql`${t.netAmount} >= 0`
    ),
    d.check(
      "ck_partner_earnings_fees_less_than_gross_amount",
      sql`${t.platformFee} + ${t.franchiseFee} <= ${t.grossAmount}`
    ),
    // d.check(
    //   "ck_partner_earnings_platform_fee_less_than_gross_amount",
    //   sql`${t.platformFee} <= ${t.grossAmount}`
    // ),
  ]
);

export const partnerPayouts = d.snakeCase.table(
  "partner_payouts",
  {
    ...baseColumns,
    partnerId: d
      .uuid()
      .notNull()
      .references(() => partnerProfiles.id, { onDelete: "restrict" }),
    amount: d.decimal({ precision: 12, scale: 2 }).notNull(),
    status: payoutStatusEnum().notNull(),
    franchiseId: d.uuid().notNull().references(() => franchises.id, { onDelete: "restrict" }),
    referenceId: d.text(),
    processedAt: d.timestamp(),
  },
  (t) => [
    d.check("ck_partner_payouts_amount_positive", sql`${t.amount} > 0`),
    d.index("idx_partner_payouts_partner_id").on(t.partnerId),
    d.index("idx_partner_payouts_franchise_id").on(t.franchiseId),
  ]
);

// Money we pay out to a franchise (its net share, after the hold). Same flow as partner payouts.
export const franchisePayouts = d.snakeCase.table(
  "franchise_payouts",
  {
    ...baseColumns,
    franchiseId: d.uuid().notNull().references(() => franchises.id, { onDelete: "restrict" }),
    amount: d.decimal({ precision: 12, scale: 2 }).notNull(),
    status: payoutStatusEnum().notNull(),
    referenceId: d.text(),
    processedAt: d.timestamp(),
    requestedBy: d.uuid().references(() => users.id, { onDelete: "set null" }),
  },
  (t) => [
    d.check("ck_franchise_payouts_amount_positive", sql`${t.amount} > 0`),
    d.index("idx_franchise_payouts_franchise_id").on(t.franchiseId),
  ]
);

// An admin settles a negative balance (a refund came after the payout):
// "recovery" = the money was collected back, "write_off" = the company absorbs it.
// Either way the amount is added back to that partner's / franchise's balance.
export const balanceAdjustments = d.snakeCase.table(
  "balance_adjustments",
  {
    ...baseColumns,
    partnerId: d.uuid().references(() => partnerProfiles.id, { onDelete: "restrict" }),
    franchiseId: d.uuid().references(() => franchises.id, { onDelete: "restrict" }),
    kind: d.text().notNull(),
    amount: d.decimal({ precision: 12, scale: 2 }).notNull(),
    note: d.text(),
    createdBy: d.uuid().references(() => users.id, { onDelete: "set null" }),
  },
  (t) => [
    d.check("ck_balance_adjustments_amount_positive", sql`${t.amount} > 0`),
    d.check(
      "ck_balance_adjustments_kind",
      sql`${t.kind} in ('recovery', 'write_off')`
    ),
    d.check(
      "ck_balance_adjustments_one_owner",
      sql`(${t.partnerId} is not null) <> (${t.franchiseId} is not null)`
    ),
    d.index("idx_balance_adjustments_partner_id").on(t.partnerId),
    d.index("idx_balance_adjustments_franchise_id").on(t.franchiseId),
  ]
);

// -------------------------------
// System
// -------------------------------
export const auditLogs = d.snakeCase.table(
  "audit_logs",
  {
    ...baseColumns,
    userId: d.uuid().references(() => users.id, { onDelete: "set null" }),
    action: d.text().notNull(),
    entityType: d.text().notNull(),
    entityId: d.uuid(),
    franchiseId: d.uuid().references(() => franchises.id, { onDelete: "set null" }),
    metadata: d.jsonb().$type<Record<string, unknown>>(),
  },
  (t) => [
    d.index("idx_audit_logs_user_id").on(t.userId),
    d.index("idx_audit_logs_entity").on(t.entityType, t.entityId),
    d.index("idx_audit_logs_franchise_id_created_at").on(t.franchiseId, t.createdAt),
  ]
);

// -------------------------------
// franchises
// -------------------------------


export const franchises = d.snakeCase.table(
  "franchises",
  {
    ...baseColumns,
    name: d.text().notNull(),
    city: d.text().notNull(),
    state: d.text().notNull(),
    contactPhone: d.text().notNull(),
    contactEmail: d.text().notNull(),
    status: franchiseStatusEnum().notNull().default("active"),
    // Our royalty: % of the franchise's earning (after the partner share) that stays with us.
    commissionPercentage: d.numeric({ precision: 5, scale: 2 }).notNull().default("0"),
    // Null = use the platform-wide partner share.
    partnerSharePercentage: d.numeric({ precision: 5, scale: 2 }),
    payoutBank: d.jsonb().$type<{
      accountHolderName: string;
      accountNumber: string;
      ifscCode: string;
      bankName: string;
    }>(),
  },
  (t) => [
    d.unique("uq_franchises_contact_email").on(t.contactEmail),
    d.check("ck_franchises_commission_0_to_100", sql`${t.commissionPercentage} BETWEEN 0 AND 100`),
  ]
);

// Ek pincode ka sirf ek franchise
export const franchiseAreas = d.snakeCase.table(
  "franchise_areas",
  {
    ...baseColumns,
    franchiseId: d.uuid().notNull().references(() => franchises.id, { onDelete: "cascade" }),
    postalCode: d.text().notNull(),
  },
  (t) => [
    d.unique("uq_franchise_areas_postal_code").on(t.postalCode),
    d.index("idx_franchise_areas_franchise_id").on(t.franchiseId),
  ]
);

// Franchise owner (users.role = franchise) aur staff (users.role = staff) dono yahin
export const franchiseMembers = d.snakeCase.table(
  "franchise_members",
  {
    ...baseColumns,
    userId: d.uuid().notNull().references(() => users.id, { onDelete: "cascade" }),
    franchiseId: d.uuid().notNull().references(() => franchises.id, { onDelete: "restrict" }),
    fullName: d.text().notNull(),
    phone: d.text().notNull(),
    designation: d.text(),
    // Sirf staff role ke liye matter karta hai. Franchise owner ko sab allowed hai.
    permissions: d.jsonb().$type<StaffPermission[]>().notNull().default([]),
    isActive: d.boolean().notNull().default(true),
    createdBy: d.uuid().references(() => users.id, { onDelete: "set null" }),
  },
  (t) => [
    d.unique("uq_franchise_members_user_id").on(t.userId),
    d.unique("uq_franchise_members_phone").on(t.phone),
    d.index("idx_franchise_members_franchise_id").on(t.franchiseId, t.isActive),
  ]
);

// Franchise kaunsi global services deta hai. Row nahi hai = active.
export const franchiseServices = d.snakeCase.table(
  "franchise_services",
  {
    ...baseColumns,
    franchiseId: d
      .uuid()
      .notNull()
      .references(() => franchises.id, { onDelete: "cascade" }),
    packageId: d
      .uuid()
      .notNull()
      .references(() => servicePackages.id, { onDelete: "cascade" }),
    status: franchiseServiceStatusEnum().notNull().default("active"),
    // This franchise's own price. Null = the global package price.
    priceOverrideBase: d.decimal({ precision: 12, scale: 2 }),
    priceOverrideDiscount: d.decimal({ precision: 12, scale: 2 }),
  },
  (t) => [
    d
      .unique("uq_franchise_services_franchise_id_package_id")
      .on(t.franchiseId, t.packageId),
    d
      .index("idx_franchise_services_franchise_id_status")
      .on(t.franchiseId, t.status),
  ]
);