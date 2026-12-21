import { BookingStatus } from "@repo/shared/enums";

export const formatCurrency = (value: string) =>
  `₹${Number(value).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;

export const formatDateTime = (value: Date | string) =>
  new Date(value).toLocaleString("en-IN", {
    // The service area is in India: show IST wherever the browser (or the SSR server) runs.
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

export const formatDate = (value: Date | string) =>
  new Date(value).toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    day: "2-digit",
    month: "short",
  });

// Mirrors BookingService.cancel on the server: a customer can cancel only until
// a partner is assigned. This only controls whether the button is shown — the
// server re-validates.
export const isCancellableByCustomer = (status: BookingStatus) =>
  status === BookingStatus.pending;

// Mirrors BookingService.reschedule's reschedulableStatuses check on the server.
export const isReschedulable = (status: BookingStatus) =>
  ([BookingStatus.pending, BookingStatus.assigned] as BookingStatus[]).includes(status);
