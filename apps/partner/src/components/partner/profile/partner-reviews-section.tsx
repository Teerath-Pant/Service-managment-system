import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { MessageSquareText, Loader2, Star } from "lucide-react";
import StarRating from "@shared/components/review/star-rating";
import Pagination from "@shared/components/pagination";
import reviewsAnim from "@/assets/lottie/reviews.lottie";
import { LottieEmptyState } from "@/components/partner/shared/lottie-state";

const PAGE_SIZE = 10;

interface PartnerReviewsSectionProps {
  partnerId: string;
}

const PartnerReviewsSection = ({ partnerId }: PartnerReviewsSectionProps) => {
  const [page, setPage] = useState(1);
  const listQuery = rpc.reviews.listForPartner.queryOptions({
    input: { page, pageSize: PAGE_SIZE, partnerId },
  });
  const { data, isLoading } = useQuery(listQuery);

  const averageRating =
    data && data.items.length > 0
      ? (
          data.items.reduce((sum, r) => sum + r.rating, 0) / data.items.length
        ).toFixed(1)
      : null;

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <h3 className="flex items-center gap-2 text-base font-bold text-slate-800">
          <MessageSquareText size={18} className="text-[#ff8f00]" /> Customer
          Reviews
        </h3>
        {averageRating !== null && (
          <span className="flex items-center gap-1 rounded-full border border-amber-100 bg-amber-50 px-2.5 py-1 text-sm font-bold text-amber-600">
            <Star size={12} className="fill-amber-500 text-amber-500" />{" "}
            {averageRating}
          </span>
        )}
      </div>

      {isLoading && (
        <p className="flex items-center gap-2 text-xs text-slate-400">
          <Loader2 size={14} className="animate-spin" /> Loading reviews…
        </p>
      )}

      {!isLoading && data?.items.length === 0 && (
        <LottieEmptyState
          compact
          animationData={reviewsAnim}
          title="No reviews yet"
          description="Customer ratings and feedback will appear here after you complete jobs."
        />
      )}

      <div className="space-y-3">
        {data?.items.map((review) => (
          <div
            key={review.id}
            className="space-y-2 rounded-xl border border-slate-100 bg-slate-50/50 p-4"
          >
            <StarRating value={review.rating} size={16} />
            {review.review !== null && (
              <p className="text-sm leading-relaxed text-slate-700">
                {review.review}
              </p>
            )}
            <p className="text-[11px] text-slate-400">
              {new Date(review.createdAt).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </p>
          </div>
        ))}
      </div>

      {data && data.items.length > 0 && (
        <Pagination
          page={data.page}
          totalPages={data.totalPages}
          pageSize={PAGE_SIZE}
          totalItems={data.total}
          itemsCount={data.items.length}
          onPageChange={setPage}
        />
      )}
    </div>
  );
};

export default PartnerReviewsSection;
