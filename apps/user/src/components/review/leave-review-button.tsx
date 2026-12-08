import { useState } from "react";
import { Pen, Star } from "lucide-react";
import ModalWrapper from "@/components/user/Modal";
import ReviewForm from "@/components/review/review-form";

interface LeaveReviewButtonProps {
  bookingId: string;
}

// Drop this into a completed-booking row/card — handles its own modal state
const LeaveReviewButton = ({ bookingId }: LeaveReviewButtonProps) => {
  const [open, setOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
    return (
      <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
        <Star size={12} className="fill-emerald-600" /> Review submitted
      </span>
    );
  }

  return (
    <>
      <button
        onClick={() => {
          setOpen(true);
        }}
        className="flex items-center gap-1 text-xs font-bold text-[#ff8f00] hover:text-[#e68000] rounded-lg transition"
      >
        <Pen size={12} /> Write a Review
      </button>

      <ModalWrapper
        isOpen={open}
        onClose={() => {
          setOpen(false);
        }}
      >
        <ReviewForm
          bookingId={bookingId}
          onSuccess={() => {
            setSubmitted(true);
            setOpen(false);
          }}
          onCancel={() => {
            setOpen(false);
          }}
        />
      </ModalWrapper>
    </>
  );
};

export default LeaveReviewButton;
