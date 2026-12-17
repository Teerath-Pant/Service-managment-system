import type { OffsetPaginationResult } from "@repo/schemas/pagination";
import type { BookingStatus } from "@repo/shared/enums";
import { mutationOptions, queryOptions } from "@tanstack/react-query";
import { throwApiNotConnected } from "@/apis/unconnected";
import type {
  FranchiseBooking,
  FranchiseBookingListParams,
} from "@/schema/booking.schema";

export const franchiseBookingKeys = {
  all: ["franchise", "bookings"] as const,
  list: (params: FranchiseBookingListParams) =>
    [...franchiseBookingKeys.all, "list", params] as const,
  detail: (bookingId: string) =>
    [...franchiseBookingKeys.all, "detail", bookingId] as const,
};

export async function fetchFranchiseBookings(
  _params: FranchiseBookingListParams,
): Promise<OffsetPaginationResult<FranchiseBooking>> {
  return await Promise.reject(throwApiNotConnected("Bookings list endpoint"));
}

export async function fetchFranchiseBookingDetail(
  _bookingId: string,
): Promise<FranchiseBooking> {
  return await Promise.reject(
    throwApiNotConnected("Booking details endpoint"),
  );
}

export async function assignBookingPartner(_input: {
  bookingId: string;
  partnerId: string;
  notes?: string;
}): Promise<void> {
  return await Promise.reject(
    throwApiNotConnected("Assign booking partner endpoint"),
  );
}

export async function updateFranchiseBookingStatus(_input: {
  bookingId: string;
  status: BookingStatus;
  reason?: string;
}): Promise<void> {
  return await Promise.reject(
    throwApiNotConnected("Update booking status endpoint"),
  );
}

export const franchiseBookingQueries = {
  list: (params: FranchiseBookingListParams) =>
    queryOptions({
      queryKey: franchiseBookingKeys.list(params),
      queryFn: async () => await fetchFranchiseBookings(params),
      enabled: false,
    }),
  detail: (bookingId: string) =>
    queryOptions({
      queryKey: franchiseBookingKeys.detail(bookingId),
      queryFn: async () => await fetchFranchiseBookingDetail(bookingId),
      enabled: false,
    }),
};

export const franchiseBookingMutations = {
  assignPartner: () =>
    mutationOptions({
      mutationFn: assignBookingPartner,
    }),
  updateStatus: () =>
    mutationOptions({
      mutationFn: updateFranchiseBookingStatus,
    }),
};
