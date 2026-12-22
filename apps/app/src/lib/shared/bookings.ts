// Customer bookings (packages/rpc-contract/src/bookings.ts).
import { keepPreviousData, useInfiniteQuery, useMutation, useQuery } from '@tanstack/react-query';

import { allRows, PAGE_SIZE, paged, queryClient, rpc } from '@/lib/shared/rpc';
import type { RPCClientOutputs } from '@/lib/shared/rpc-types';

export type BookingDetail = RPCClientOutputs['bookings']['getMyBookingById'];
export type BookingSummary = RPCClientOutputs['bookings']['getMyBookings']['items'][number];
export type BookingStatus = BookingSummary['status'];

/** Statuses the server lets the customer change (apps/server/src/modules/bookings/service.ts). */
export const UPCOMING: BookingStatus[] = ['pending', 'assigned', 'accepted', 'partner_arrived', 'in_progress'];
// The customer can cancel only until a partner is assigned (a booking is back to 'pending' if the partner rejects or lets it expire).
export const CANCELLABLE: BookingStatus[] = ['pending'];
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

const time = (b: BookingSummary) => new Date(b.scheduledAt).getTime();

// ponytail: upcoming visits load whole (up to 100, the server's page limit); a customer never has that many open.
const upcomingOptions = rpc.bookings.getMyBookings.queryOptions({ input: { page: 1, pageSize: 100, statuses: UPCOMING } });
const hasUpcoming = () => !!queryClient.getQueryData(upcomingOptions.queryKey)?.items.length;

/** Visits still to happen, soonest first. Polled every 30s while any is open, so status changes show up. */
export const useUpcomingBookings = (enabled = true) =>
  useQuery({
    ...upcomingOptions,
    enabled,
    select: (d) => ({ ...d, items: [...d.items].sort((a, b) => time(a) - time(b)) }),
    refetchInterval: (q) => (q.state.data?.items.length ? 30_000 : false),
  });

/** The bookings list's status filters. */
export type BookingFilter = 'all' | 'upcoming' | 'completed' | 'cancelled';
/** Statuses each filter shows; undefined is every booking. */
export const FILTER_STATUSES: Record<BookingFilter, BookingStatus[] | undefined> = {
  all: undefined,
  upcoming: UPCOMING,
  completed: ['completed'],
  cancelled: ['cancelled', 'refunded'],
};
const FINISHED: BookingStatus[] = ['completed', 'cancelled', 'refunded'];

/**
 * Bookings with these statuses (all when undefined), latest visit first, loaded page by page as the
 * user scrolls. `search` is matched on the server: booking number, package and service names.
 * Polled while a visit is open, so a job the partner just completed shows up (and the feedback prompt opens).
 */
export const useBookingPages = (statuses: BookingStatus[] | undefined, { enabled = true, search = '' }: { enabled?: boolean; search?: string } = {}) =>
  useInfiniteQuery(
    rpc.bookings.getMyBookings.infiniteOptions({
      input: (page: number) => ({ page, pageSize: PAGE_SIZE, statuses, search: search || undefined }),
      ...paged,
      select: allRows,
      enabled,
      // A new search keeps the last results on screen until its own arrive.
      placeholderData: search ? keepPreviousData : undefined,
      refetchInterval: () => (hasUpcoming() ? 30_000 : false),
    }),
  );

/** Finished bookings (all of them, or only completed or cancelled ones). */
export const usePastBookings = (filter: Exclude<BookingFilter, 'upcoming'>, enabled = true) =>
  useBookingPages(filter === 'all' ? FINISHED : FILTER_STATUSES[filter], { enabled });

/** How many bookings there are (in all, or with these statuses), from the server's total. */
export const useBookingCount = (statuses?: BookingStatus[], enabled = true) =>
  useQuery({ ...rpc.bookings.getMyBookings.queryOptions({ input: { page: 1, pageSize: 1, statuses } }), enabled, select: (d) => d.total }).data ?? 0;

/** A booking from any booking list already loaded (for its package photo), or undefined. */
export function cachedBooking(id: string): BookingSummary | undefined {
  for (const [, data] of queryClient.getQueriesData<unknown>({ queryKey: rpc.bookings.getMyBookings.key() })) {
    const pages = (data as { pages?: { items: BookingSummary[] }[] } | undefined)?.pages ?? (data ? [data as { items: BookingSummary[] }] : []);
    const hit = pages.flatMap((p) => p.items).find((b) => b.id === id);
    if (hit) return hit;
  }
}

/** Books packages directly, without the cart (used by "Book again"). */
export const useCreateBooking = () => useMutation(rpc.bookings.create.mutationOptions({ onSuccess: () => void refreshBookings() }));

/** Statuses where the server reveals the partner's base point. */
export const PARTNER_ON_JOB: BookingStatus[] = ['accepted', 'partner_arrived', 'in_progress'];
export const useAssignedPartnerLocation = (id: string, enabled: boolean) =>
  useQuery({ ...rpc.bookings.getAssignedPartnerLocation.queryOptions({ input: { id } }), enabled, retry: false });

export const useMyReviews = () => useQuery(rpc.reviews.getMyReviews.queryOptions({ input: { page: 1, pageSize: 50 } }));
/** The customer's own review of one booking, if any, filtered by the server. */
export const useBookingReview = (bookingId: string) =>
  useQuery({ ...rpc.reviews.getMyReviews.queryOptions({ input: { page: 1, pageSize: 1, bookingId } }), select: (r) => r.items[0] });

export const useCancelBooking =() => useMutation(rpc.bookings.cancel.mutationOptions({ onSuccess: () => void refreshBookings() }));
export const useRescheduleBooking = () => useMutation(rpc.bookings.reschedule.mutationOptions({ onSuccess: () => void refreshBookings() }));
export const useCreateReview = () =>
  useMutation(
    rpc.reviews.create.mutationOptions({
      onSuccess: () => {
        void refreshBookings();
        void queryClient.invalidateQueries({ queryKey: rpc.reviews.key() });
      },
    }),
  );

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
/**
 * The code the customer tells the professional at the door. The server hands it out only while the professional
 * has arrived, so it is asked for then, and again every few seconds in case a new one was sent or it was used.
 */
export const useStartCode = (id: string, arrived: boolean) =>
  useQuery({ ...rpc.bookings.getStartOtp.queryOptions({ input: { id } }), enabled: arrived, refetchInterval: 8_000 });

export const useMyBooking = (id: string) =>
  useQuery({
    ...rpc.bookings.getMyBookingById.queryOptions({ input: { id } }),
    refetchInterval: (q) => (q.state.data && UPCOMING.includes(q.state.data.status) ? 30_000 : false),
  });



// ---- Visit time ----

/** Start hours a visit can be booked for (24-hour clock): every hour 8 AM–8 PM, as on the web. */
export const SLOT_HOURS = Array.from({ length: 13 }, (_, i) => 8 + i);
/** How many days can be booked, starting today, and the least notice for a slot. */
export const BOOKING_DAYS = 10;
const MIN_NOTICE_MS = 60 * 60 * 1000;

export const slotLabel = (hour: number) => `${hour % 12 || 12} ${hour < 12 ? 'AM' : 'PM'}`;

/** Midnight of today and the days after it. Today's slots that are too soon drop out in `pastSlots`. */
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
