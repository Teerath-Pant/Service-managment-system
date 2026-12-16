import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@shared/components/ui/dialog";
import { rpc } from "@shared/lib/rpc";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Star } from "lucide-react";

type PartnerProfileDialogProps = {
  partnerId: string;
  onClose: () => void;
};

const PartnerProfileDialog = ({
  partnerId,
  onClose,
}: PartnerProfileDialogProps) => {
  const { data: partner, isLoading } = useQuery(
    rpc.partners.profile.get.queryOptions({ input: { id: partnerId } }),
  );

  const reviewsQuery = useQuery(
    rpc.reviews.listForPartner.queryOptions({
      input: { partnerId, page: 1, pageSize: 5 },
    }),
  );

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
    >
      <DialogContent className="flex max-h-[90vh] flex-col sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-bold text-slate-900">
            {partner?.fullName ?? "Partner profile"}
          </DialogTitle>
          <DialogDescription className="text-sm text-slate-400">
            Partner profile (read only)
          </DialogDescription>
        </DialogHeader>

        {isLoading && (
          <div className="flex items-center justify-center gap-2 py-10 text-slate-400">
            <Loader2 size={18} className="animate-spin" />
            <span className="text-xs font-medium">Loading profile...</span>
          </div>
        )}

        {partner && (
          <div className="-mx-4 min-h-0 flex-1 space-y-4 overflow-y-auto px-4">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  partner.onlineStatus
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                {partner.onlineStatus ? "Online" : "Offline"}
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold capitalize text-slate-600">
                {partner.status}
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold capitalize text-slate-600">
                {partner.approvalStatus}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-4">
              <Field label="Phone" value={partner.phone} />
              <Field
                label="Alternate phone"
                value={partner.alternatePhone ?? "—"}
              />
              <Field
                label="Experience"
                value={`${partner.experienceYears} years`}
              />
              <Field
                label="Completed jobs"
                value={String(partner.completedJobs)}
              />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Rating
                </p>
                <p className="mt-0.5 inline-flex items-center gap-1 text-sm font-bold text-slate-700">
                  <Star size={13} className="fill-amber-400 text-amber-400" />
                  {partner.averageRating} ({partner.totalReviews})
                </p>
              </div>
              <Field
                label="Commission"
                value={`${partner.commissionPercentage}%`}
              />
            </div>

            {partner.bio !== null && partner.bio !== "" && (
              <div>
                <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Bio
                </p>
                <p className="whitespace-pre-wrap text-sm text-slate-600">
                  {partner.bio}
                </p>
              </div>
            )}

            <div className="space-y-2 border-t border-slate-100 pt-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Recent Customer Reviews
              </p>
              {reviewsQuery.isLoading && (
                <p className="text-xs text-slate-400">Loading reviews…</p>
              )}
              {!reviewsQuery.isLoading &&
                (reviewsQuery.data?.items.length ?? 0) === 0 && (
                  <p className="rounded-xl border border-slate-100 bg-slate-50/60 px-3 py-2.5 text-xs text-slate-400">
                    No customer reviews yet.
                  </p>
                )}
              {reviewsQuery.data?.items.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-xl border border-slate-100 bg-slate-50/60 p-2.5 text-xs"
                >
                  <p className="font-bold text-slate-700">★ {rev.rating}</p>
                  {rev.review !== null && rev.review !== "" && (
                    <p className="mt-1 text-slate-600">{rev.review}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

const Field = ({ label, value }: { label: string; value: string }) => (
  <div>
    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
      {label}
    </p>
    <p className="mt-0.5 text-sm font-bold text-slate-700">{value}</p>
  </div>
);

export default PartnerProfileDialog;
