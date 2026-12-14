import { pollEvery } from "@shared/lib/smart-polling";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { authClient } from "@shared/lib/auth-client";
import ModalWrapper from "@/components/user/Modal";
import ReviewForm from "@/components/review/review-form";

const DISMISSED_KEY = "feedback-dismissed";

const readDismissed = (): string[] => {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(DISMISSED_KEY) ?? "[]");
    return Array.isArray(value) ? value.filter((v) => typeof v === "string") : [];
  } catch {
    return [];
  }
};

/**
 * Opens the feedback form by itself once the partner marks a booking
 * completed. The rating updates that partner's average rating (up or down).
 * "Later" hides it for that booking; the booking card still has
 * "Write a Review".
 */
const FeedbackPrompt = () => {
  const queryClient = useQueryClient();
  const { data: session } = authClient.useSession();
  const isCustomer = session?.user.role === "customer";
  const [dismissed, setDismissed] = useState<string[]>(readDismissed);

  const { data } = useQuery(
    rpc.bookings.getMyBookings.queryOptions({
      input: { page: 1, pageSize: 20, status: "completed" },
      enabled: isCustomer,
      // Picks up a job the partner just completed without a page reload.
      refetchInterval: pollEvery(60_000),
    }),
  );

  const booking = (data?.items ?? []).find(
    (b) => !b.hasReview && !dismissed.includes(b.id),
  );

  if (!isCustomer || !booking) {
    return null;
  }

  const dismiss = () => {
    const next = [...dismissed, booking.id];
    localStorage.setItem(DISMISSED_KEY, JSON.stringify(next));
    setDismissed(next);
  };

  return (
    <ModalWrapper isOpen onClose={dismiss}>
      <div className="space-y-4">
        <div className="rounded-xl bg-emerald-50 p-3">
          <p className="text-sm font-bold text-emerald-800">
            Your service is complete
          </p>
          <p className="text-xs text-emerald-700">
            {booking.serviceName ?? "Booking"} · #{booking.bookingNumber}. Your
            rating helps us keep good partners on top.
          </p>
        </div>

        <ReviewForm
          key={booking.id}
          bookingId={booking.id}
          onSuccess={() => {
            void queryClient.invalidateQueries({
              queryKey: rpc.bookings.getMyBookings.key(),
            });
          }}
          onCancel={dismiss}
        />
      </div>
    </ModalWrapper>
  );
};

export default FeedbackPrompt;
