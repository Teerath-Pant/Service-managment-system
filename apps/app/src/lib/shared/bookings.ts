// Customer bookings (packages/rpc-contract/src/bookings.ts).
import { useMutation, useQuery } from '@tanstack/react-query';

import { queryClient, rpc } from '@/lib/shared/rpc';
import type { RPCClientOutputs } from '@/lib/shared/rpc-types';

export type BookingDetail = RPCClientOutputs['bookings']['getMyBookingById'];
export type BookingSummary = RPCClientOutputs['bookings']['getMyBookings']['items'][number];
export type BookingStatus = BookingSummary['status'];

/** Statuses the server lets the customer change (apps/server/src/modules/bookings/service.ts). */
export const UPCOMING: BookingStatus[] = ['pending', 'assigned', 'accepted', 'partner_arrived', 'in_progress'];
export const CANCELLABLE: BookingStatus[] = ['pending', 'assigned', 'accepted'];
export const RESCHEDULABLE: BookingStatus[] = ['pending', 'assigned'];

export const STATUS_LABEL: Record<BookingStatus, string> = {
  pending: 'Finding professional',
  assigned: 'Awaiting professional',
  accepted: 'Confirmed',
  partner_arrived: 'Professional arrived',
  in_progress: 'In progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
};

const refreshBookings = () => queryClient.invalidateQueries({ queryKey: rpc.bookings.key() });

// ponytail: first 100 bookings only; page with useInfiniteQuery if a customer ever has more.
export const useMyBookings = (enabled = true) =>
  useQuery({ ...rpc.bookings.getMyBookings.queryOptions({ input: { page: 1, pageSize: 100 } }), enabled });

/** "Describe your problem": a booking without packages; the admin picks the partner (server: requests.ts). */
export const useCreateRequest = () => useMutation(rpc.bookings.createRequest.mutationOptions({ onSuccess: () => void refreshBookings() }));
/** Books packages directly, without the cart (used by "Book again"). */
export const useCreateBooking = () => useMutation(rpc.bookings.create.mutationOptions({ onSuccess: () => void refreshBookings() }));

/** Statuses where the server reveals the partner's base point. */
export const PARTNER_ON_JOB: BookingStatus[] = ['accepted', 'partner_arrived', 'in_progress'];
export const useAssignedPartnerLocation = (id: string, enabled: boolean) =>
  useQuery({ ...rpc.bookings.getAssignedPartnerLocation.queryOptions({ input: { id } }), enabled, retry: false });

export const useMyReviews = () => useQuery(rpc.reviews.getMyReviews.queryOptions({ input: { page: 1, pageSize: 50 } }));

export const useCancelBooking =() => useMutation(rpc.bookings.cancel.mutationOptions({ onSuccess: () => void refreshBookings() }));
export const useRescheduleBooking = () => useMutation(rpc.bookings.reschedule.mutationOptions({ onSuccess: () => void refreshBookings() }));
export const useCreateReview = () => useMutation(rpc.reviews.create.mutationOptions({ onSuccess: () => void refreshBookings() }));

/** Books everything in the cart; the server empties the cart. */
export const useBookByCart = () =>
  useMutation(
    rpc.bookings.bookByCart.mutationOptions({
      onSuccess: () => {
        void refreshBookings();
        void queryClient.invalidateQueries({ queryKey: rpc.cart.key() });
      },
    }),
  );

// ponytail: polls every 30s while the visit is open; switch to push notifications when the server sends them.
export const useMyBooking = (id: string) =>
  useQuery({
    ...rpc.bookings.getMyBookingById.queryOptions({ input: { id } }),
    refetchInterval: (q) => (q.state.data && UPCOMING.includes(q.state.data.status) ? 30_000 : false),
  });



// ---- Visit time ----

/** Start hours a visit can be booked for (24-hour clock). */
export const SLOT_HOURS = [9, 11, 13, 15, 17, 19];
/** How far ahead a visit can be booked, and the least notice for one today. */
export const BOOKING_DAYS = 7;
const MIN_NOTICE_MS = 60 * 60 * 1000;

export const slotLabel = (hour: number) => `${hour % 12 || 12} ${hour < 12 ? 'AM' : 'PM'}`;

/** Midnight of today and the next days. */
export function bookingDays(now = new Date()) {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  return Array.from({ length: BOOKING_DAYS }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
}

export function slotTime(day: Date, hour: number) {
  const d = new Date(day);
  d.setHours(hour, 0, 0, 0);
  return d;
}

/** Slots too soon to book (today only). */
export const pastSlots = (day: Date, now = new Date()) => SLOT_HOURS.filter((h) => slotTime(day, h).getTime() < now.getTime() + MIN_NOTICE_MS);
