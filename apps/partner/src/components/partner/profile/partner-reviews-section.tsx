import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { MessageSquareText, Loader2, Star } from "lucide-react";
import StarRating from "@shared/components/review/star-rating";
import Pagination from "@shared/components/pagination";

const PAGE_SIZE = 10;

interface PartnerReviewsSectionProps {
  partnerId: string;
}

// Reviews received by this partner — drop into the partner's own profile page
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
    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b border-slate-50 pb-3">
        <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
          <MessageSquareText size={18} className="text-[#ff8f00]" /> Customer
          Reviews
        </h3>
        {averageRating !== null && (
          <span className="flex items-center gap-1 text-sm font-bold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-100">
            <Star size={12} className="fill-amber-500 text-amber-500" />{" "}
            {averageRating}
          </span>
        )}
      </div>

      {isLoading && (
        <p className="flex items-center gap-2 text-xs text-slate-400">
          <Loader2 size={14} className="animate-spin" /> Loading reviews...
        </p>
      )}

      {!isLoading && data?.items.length === 0 && (
        <p className="text-xs text-slate-400 text-center py-6">
          No reviews yet.
        </p>
      )}

      <div className="space-y-3">
        {data?.items.map((review) => (
          <div
            key={review.id}
            className="bg-slate-50/50 border border-slate-100 rounded-xl p-4 space-y-2"
          >
            <StarRating value={review.rating} size={16} />
            {review.review !== null && (
              <p className="text-sm text-slate-700 leading-relaxed">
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

      {data && (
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
