import { defineEnum } from "./utils/enum";

export const Role = defineEnum(["customer", "partner", "admin", "franchise", "staff"]);
export type Role = typeof Role.$type;

export const FranchiseStatus = defineEnum(["active", "suspended", "inactive"]);
export type FranchiseStatus = typeof FranchiseStatus.$type;

export const StaffPermission = defineEnum([
  "manage_bookings",
  "manage_services",
  "manage_partners",
  "manage_customers",
  "manage_support",
  "verify_partners",
  "manage_coupons",
  "manage_banners",
  "view_reports",
  "manage_franchise_services",
]);
export type StaffPermission = typeof StaffPermission.$type;

export const FranchiseServiceStatus = defineEnum([
  "active",
  "inactive",
  "removed",
]);
export type FranchiseServiceStatus = typeof FranchiseServiceStatus.$type;

export const Gender = defineEnum([
  "male",
  "female",
  "non_binary",
  "prefer_not_to_say",
]);
export type Gender = typeof Gender.$type;

export const DocumentType = defineEnum([
  "aadhaar",
  "pan",
  "passport",
  "driving_license",
]);
export type DocumentType = typeof DocumentType.$type;

export const PartnerStatus = defineEnum(["active", "inactive", "blocked"]);
export type PartnerStatus = typeof PartnerStatus.$type;

export const PartnerApprovalStatus = defineEnum([
  "pending",
  "approved",
  "rejected",
  "suspended",
]);
export type PartnerApprovalStatus = typeof PartnerApprovalStatus.$type;

// A partner asking to move to another work area (pincode). Only an admin can approve it.
export const PartnerAreaRequestStatus = defineEnum([
  "pending",
  "approved",
  "rejected",
  "cancelled",
]);
export type PartnerAreaRequestStatus = typeof PartnerAreaRequestStatus.$type;

export const BookingStatus = defineEnum([
  "pending",
  "assigned",
  "accepted",
  "partner_arrived",
  "in_progress",
  "completed",
  "cancelled",
  "refunded",
]);
export type BookingStatus = typeof BookingStatus.$type;

export const BookingAssignmentStatus = defineEnum([
  "assigned",
  "accepted",
  "rejected",
  "expired",
]);
export type BookingAssignmentStatus = typeof BookingAssignmentStatus.$type;

export const PaymentStatus = defineEnum([
  "pending",
  "success",
  "failed",
  "refunded",
]);
export type PaymentStatus = typeof PaymentStatus.$type;

export const WalletTransactionType = defineEnum(["credit", "debit"]);
export type WalletTransactionType = typeof WalletTransactionType.$type;

// Where wallet money came from or went to.
export const WalletTransactionSource = defineEnum([
  "refund",
  "booking_payment",
  "admin_adjustment",
]);
export type WalletTransactionSource = typeof WalletTransactionSource.$type;

export const DiscountType = defineEnum(["fixed", "percentage"]);
export type DiscountType = typeof DiscountType.$type;

export const RefundStatus = defineEnum(["pending", "processed", "failed"]);
export type RefundStatus = typeof RefundStatus.$type;

export const NotificationType = defineEnum([
  "booking",
  "payment",
  "promotion",
  "system",
]);
export type NotificationType = typeof NotificationType.$type;

export const DeviceType = defineEnum(["ios", "android", "web"]);
export type DeviceType = typeof DeviceType.$type;

export const TicketStatus = defineEnum([
  "open",
  "in_progress",
  "resolved",
  "closed",
]);
export type TicketStatus = typeof TicketStatus.$type;

export const TicketPriority = defineEnum(["low", "medium", "high", "urgent"]);
export type TicketPriority = typeof TicketPriority.$type;

export const PayoutStatus = defineEnum([
  "pending",
  "processing",
  "paid",
  "failed",
]);
export type PayoutStatus = typeof PayoutStatus.$type;

export const EarningsStatus = defineEnum(["pending", "settled", "reversed"]);
export type EarningsStatus = typeof EarningsStatus.$type;

export const DayOfWeek = defineEnum([
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
]);
export type DayOfWeek = typeof DayOfWeek.$type;

export const BookingImageType = defineEnum([
  "before",
  "after",
  "issue",
  "completion",
]);
export type BookingImageType = typeof BookingImageType.$type;

export const NotificationDeliveryStatus = defineEnum([
  "sent",
  "failed",
  "delivered",
]);
export type NotificationDeliveryStatus =
  typeof NotificationDeliveryStatus.$type;

// Derived from a partner's documents, never stored.
export const KycStatus = defineEnum([
  "not_submitted",
  "pending",
  "verified",
  "rejected",
]);
export type KycStatus = typeof KycStatus.$type;
