import { useQuery } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { Loader2, Star } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@shared/components/ui/dialog";
import { PartnerReviewsSection } from "@/components/admin/admin-partners-table";

type PartnerProfileDialogProps = {
  partnerId: string;
  onClose: () => void;
};

/** Read-only partner profile, opened from a booking's partner name. */
const PartnerProfileDialog = ({
  partnerId,
  onClose,
}: PartnerProfileDialogProps) => {
  const { data: partner, isLoading } = useQuery(
    rpc.partners.profile.get.queryOptions({ input: { id: partnerId } }),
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

            <PartnerReviewsSection partnerId={partner.id} />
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
