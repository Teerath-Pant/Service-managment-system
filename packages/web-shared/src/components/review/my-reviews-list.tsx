import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { MessageSquareText, Loader2 } from "lucide-react";
import StarRating from "@shared/components/review/star-rating";
import Pagination from "@shared/components/pagination";

const PAGE_SIZE = 10;

// Customer's own reviews — the ones they've left for completed bookings
const MyReviewsList = () => {
  const [page, setPage] = useState(1);
  const listQuery = rpc.reviews.getMyReviews.queryOptions({
    input: { page, pageSize: PAGE_SIZE },
  });
  const { data, isLoading } = useQuery(listQuery);

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
      <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2 border-b border-slate-50 pb-3">
        <MessageSquareText size={16} className="text-[#ff8f00]" /> My Reviews
      </h3>

      {isLoading && (
        <p className="flex items-center gap-2 text-xs text-slate-400">
          <Loader2 size={14} className="animate-spin" /> Loading reviews...
        </p>
      )}

      {!isLoading && data?.items.length === 0 && (
        <p className="text-xs text-slate-400 text-center py-6">
          You haven't left any reviews yet.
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

export default MyReviewsList;
