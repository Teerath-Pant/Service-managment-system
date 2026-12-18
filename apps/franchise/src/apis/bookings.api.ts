import { rpc } from "@shared/lib/rpc";
import { pollEvery } from "@shared/lib/smart-polling";
import type { RPCClientOutputs } from "@shared/lib/rpc";
import type { BookingStatus } from "@repo/shared/enums";
import type {
  FranchiseBooking,
  FranchiseBookingListParams,
  FranchiseBookingTab,
} from "@/schema/booking.schema";

export const franchiseBookingKeys = {
  all: ["franchise", "bookings"] as const,
};

type ServerBooking = RPCClientOutputs["bookings"]["listAll"]["items"][number];

// A tab is a group of real booking statuses.
const TAB_STATUSES: Record<FranchiseBookingTab, BookingStatus[] | undefined> = {
  all: undefined,
  new: ["pending"],
  pending: ["assigned"],
  assigned: ["accepted", "partner_arrived"],
  in_progress: ["in_progress"],
  completed: ["completed"],
  cancelled: ["cancelled", "refunded"],
};

export const toFranchiseBooking = (b: ServerBooking): FranchiseBooking => ({
  id: b.id,
  bookingNumber: b.bookingNumber,
  customerId: b.customerId,
  customerName: b.customerName,
  customerPhone: b.customerPhone ?? null,
  customerEmail: b.customerEmail,
  addressLine: b.addressLine ?? "",
  partnerId: b.assignedPartnerId ?? null,
  partnerName: b.assignedPartnerName ?? null,
  status: b.status,
  scheduledAt: b.scheduledAt.toISOString(),
  subtotal: b.subtotal,
  discountAmount: b.discountAmount,
  taxAmount: b.taxAmount,
  totalAmount: b.totalAmount,
  // Known once the job is completed; until then nothing is earned yet.
  franchiseCommission: b.franchiseAmount ?? "0.00",
  companyCommission: b.royaltyAmount ?? "0.00",
  notes: b.notes,
  cancelReason: b.cancelReason,
  items: b.items.map((i) => ({
    id: i.id,
    serviceName: i.packageName,
    quantity: i.quantity,
    unitPrice: i.unitPrice,
    totalPrice: i.totalPrice,
  })),
  createdAt: b.createdAt.toISOString(),
});

export const franchiseBookingQueries = {
  list: (params: FranchiseBookingListParams) =>
    rpc.bookings.listAll.queryOptions({
      input: {
        page: params.page,
        pageSize: params.pageSize,
        statuses: TAB_STATUSES[params.tab ?? "all"],
        search: params.search,
        dateFrom: params.dateFrom,
        dateTo: params.dateTo,
      },
      select: (data) => ({ ...data, items: data.items.map(toFranchiseBooking) }),
      // A new booking shows up without a manual refresh.
      refetchInterval: pollEvery(30_000),
    }),
};

// Real job states (accepted, arrived, in progress, completed) are moved by the partner.
// The franchise assigns a partner and can cancel (the customer is refunded to the wallet).
export const franchiseBookingMutations = {
  assignPartner: () => rpc.bookings.assign.mutationOptions(),
  cancel: () => rpc.bookings.adminCancel.mutationOptions(),
};
