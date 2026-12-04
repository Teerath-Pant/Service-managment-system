import { BadgeCheck } from "lucide-react";
import type { KycStatus } from "@repo/shared/enums";

// Customers only ever see the verified state, never pending/rejected.
export const KycVerifiedBadge = () => (
  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 rounded-full">
    <BadgeCheck size={11} /> KYC Verified
  </span>
);

const styles: Record<KycStatus, { label: string; cls: string }> = {
  not_submitted: { label: "KYC not submitted", cls: "bg-slate-100 text-slate-600" },
  pending: { label: "KYC under review", cls: "bg-amber-50 text-amber-700" },
  verified: { label: "KYC verified", cls: "bg-emerald-50 text-emerald-700" },
  rejected: { label: "KYC rejected", cls: "bg-red-50 text-red-600" },
};

// Partner / admin facing: full status.
export const KycStatusBadge = ({ status }: { status: KycStatus }) => (
  <span
    className={`inline-block text-[9px] font-extrabold px-2 py-1 rounded uppercase tracking-wide ${styles[status].cls}`}
  >
    {styles[status].label}
  </span>
);
