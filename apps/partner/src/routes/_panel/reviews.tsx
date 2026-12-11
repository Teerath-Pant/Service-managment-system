import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Loader2, MessageSquareText, Star } from "lucide-react";
import Pagination from "@shared/components/pagination";
import StarRating from "@shared/components/review/star-rating";
import { rpc } from "@shared/lib/rpc";
import reviewsAnim from "@/assets/lottie/reviews.lottie";
import { LottieEmptyState } from "@/components/partner/shared/lottie-state";
import { PartnerPageHeader } from "@/components/partner/shared/page-header";
import { PartnerStatCard } from "@/components/partner/shared/stat-card";

const PAGE_SIZE = 10;

export const Route = createFileRoute("/_panel/reviews")({
  component: PartnerReviewsPage,
});

function PartnerReviewsPage() {
  const [page, setPage] = useState(1);

  const profileQuery = rpc.partners.profile.getMy.queryOptions();
  const { data: myProfile, isLoading: profileLoading } = useQuery(profileQuery);

  const partnerId = myProfile?.id ?? "";
  const reviewsQuery = rpc.reviews.listForPartner.queryOptions({
    input: { page, pageSize: PAGE_SIZE, partnerId },
    enabled: partnerId !== "",
  });
  const { data, isLoading: reviewsLoading } = useQuery(reviewsQuery);

  const isLoading = profileLoading || (partnerId !== "" && reviewsLoading);
  const totalReviews = data?.total ?? 0;
  const avgRating = myProfile?.averageRating ?? "0.00";

  return (
    <div className="space-y-6">
      <PartnerPageHeader
        icon={Star}
        title="Customer Reviews"
        description="Read verified ratings and feedback shared by customers on your completed jobs."
        badge={
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-200/80 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700">
            <Star size={11} className="fill-amber-500 text-amber-500" />
            {avgRating} ({totalReviews})
          </span>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <PartnerStatCard
          featured
          label="Average Rating"
          value={`${avgRating} ★`}
          note="Across all rated customer bookings"
          badge="Quality Score"
          icon={Star}
          tone="orange"
        />
        <PartnerStatCard
          label="Total Reviews"
          value={totalReviews}
          note="Verified customer ratings & comments"
          badge="Feedback"
          icon={MessageSquareText}
          tone="emerald"
        />
      </div>

      {isLoading && (
        <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-slate-200/80 bg-white py-16 text-slate-400">
          <Loader2 size={22} className="animate-spin stroke-2" />
          <span className="text-xs font-medium">Loading customer reviews…</span>
        </div>
      )}

      {!isLoading && (!data || data.items.length === 0) && (
        <LottieEmptyState
          animationData={reviewsAnim}
          title="No customer reviews yet"
          description="Customer ratings and written feedback will appear here after you complete jobs."
        />
      )}

      {!isLoading && data !== undefined && data.items.length > 0 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {data.items.map((review) => (
              <div
                key={review.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-colors hover:border-orange-200/80"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <StarRating value={review.rating} size={16} />
                    <span className="text-[11px] font-medium text-slate-400">
                      {new Date(review.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                  {review.review === null || review.review.trim() === "" ? (
                    <p className="text-xs italic text-slate-400">
                      Customer left a {review.rating}-star rating without written
                      feedback.
                    </p>
                  ) : (
                    <p className="text-sm leading-relaxed text-slate-700">
                      {review.review}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            pageSize={PAGE_SIZE}
            totalItems={data.total}
            itemsCount={data.items.length}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}
