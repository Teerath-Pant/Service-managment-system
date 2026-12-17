import { StaffPermission } from "@repo/shared/enums";

export const STAFF_PERMISSION_META: {
  value: StaffPermission;
  label: string;
  description: string;
}[] = [
  {
    value: StaffPermission.manage_bookings,
    label: "Bookings & Dispatch",
    description: "View bookings, assign/unassign partners, and cancel orders.",
  },
  {
    value: StaffPermission.manage_franchise_services,
    label: "Services & Pricing",
    description:
      "Add, remove, toggle active/inactive, and set pricing on platform services.",
  },
  {
    value: StaffPermission.manage_partners,
    label: "Partners",
    description: "Manage partner accounts and availability status.",
  },
  {
    value: StaffPermission.verify_partners,
    label: "Verify Partner KYC",
    description: "Approve or reject partner KYC documents.",
  },
  {
    value: StaffPermission.manage_customers,
    label: "Customers",
    description: "View franchise customer profiles and booking history.",
  },
  {
    value: StaffPermission.manage_support,
    label: "Support Tickets",
    description: "View, reply to, and update support ticket statuses.",
  },
  {
    value: StaffPermission.manage_banners,
    label: "Banners",
    description: "Publish and update promotional banners.",
  },
  {
    value: StaffPermission.manage_coupons,
    label: "Coupons",
    description: "Create and deactivate promotional coupon codes.",
  },
  {
    value: StaffPermission.view_reports,
    label: "Reports & Analytics",
    description: "Access operational summaries and analytics.",
  },
];

export const STAFF_PERMISSION_LABEL = new Map(
  STAFF_PERMISSION_META.map((item) => [item.value, item.label]),
);
