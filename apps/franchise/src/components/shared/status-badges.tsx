import type {
  BookingStatus,
  EarningsStatus,
  KycStatus,
  PartnerApprovalStatus,
  PartnerStatus,
  PaymentStatus,
  PayoutStatus,
} from "@repo/shared/enums";

const BOOKING_STYLES: Record<BookingStatus, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-700",
  assigned: "border-indigo-200 bg-indigo-50 text-indigo-700",
  accepted: "border-blue-200 bg-blue-50 text-blue-700",
  partner_arrived: "border-sky-200 bg-sky-50 text-sky-700",
  in_progress: "border-orange-200 bg-orange-50 text-orange-700",
  completed: "border-emerald-200 bg-emerald-50 text-emerald-700",
  cancelled: "border-rose-200 bg-rose-50 text-rose-700",
  refunded: "border-slate-200 bg-slate-100 text-slate-600",
};

const PARTNER_STATUS_STYLES: Record<PartnerStatus, string> = {
  active: "border-emerald-200 bg-emerald-50 text-emerald-700",
  inactive: "border-slate-200 bg-slate-100 text-slate-600",
  blocked: "border-rose-200 bg-rose-50 text-rose-700",
};

const APPROVAL_STYLES: Record<PartnerApprovalStatus, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-700",
  approved: "border-emerald-200 bg-emerald-50 text-emerald-700",
  rejected: "border-rose-200 bg-rose-50 text-rose-700",
  suspended: "border-rose-300 bg-rose-100 text-rose-800",
};

const KYC_STYLES: Record<KycStatus, string> = {
  not_submitted: "border-slate-200 bg-slate-100 text-slate-600",
  pending: "border-amber-200 bg-amber-50 text-amber-700",
  verified: "border-emerald-200 bg-emerald-50 text-emerald-700",
  rejected: "border-rose-200 bg-rose-50 text-rose-700",
};

const PAYMENT_STYLES: Record<PaymentStatus, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-700",
  success: "border-emerald-200 bg-emerald-50 text-emerald-700",
  failed: "border-rose-200 bg-rose-50 text-rose-700",
  refunded: "border-slate-200 bg-slate-100 text-slate-600",
};

const PAYOUT_STYLES: Record<PayoutStatus, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-700",
  processing: "border-blue-200 bg-blue-50 text-blue-700",
  paid: "border-emerald-200 bg-emerald-50 text-emerald-700",
  failed: "border-rose-200 bg-rose-50 text-rose-700",
};

const EARNINGS_STYLES: Record<EarningsStatus, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-700",
  settled: "border-emerald-200 bg-emerald-50 text-emerald-700",
  reversed: "border-rose-200 bg-rose-50 text-rose-700",
};

function formatEnumLabel(value: string) {
  return value.replaceAll("_", " ");
}

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${BOOKING_STYLES[status]}`}
    >
      {formatEnumLabel(status)}
    </span>
  );
}

export function PartnerStatusBadge({ status }: { status: PartnerStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${PARTNER_STATUS_STYLES[status]}`}
    >
      {formatEnumLabel(status)}
    </span>
  );
}

export function PartnerApprovalBadge({
  status,
}: {
  status: PartnerApprovalStatus;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${APPROVAL_STYLES[status]}`}
    >
      {formatEnumLabel(status)}
    </span>
  );
}

export function KycStatusBadge({ status }: { status: KycStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${KYC_STYLES[status]}`}
    >
      {formatEnumLabel(status)}
    </span>
  );
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${PAYMENT_STYLES[status]}`}
    >
      {formatEnumLabel(status)}
    </span>
  );
}

export function PayoutStatusBadge({ status }: { status: PayoutStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${PAYOUT_STYLES[status]}`}
    >
      {formatEnumLabel(status)}
    </span>
  );
}

export function EarningsStatusBadge({ status }: { status: EarningsStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${EARNINGS_STYLES[status]}`}
    >
      {formatEnumLabel(status)}
    </span>
  );
}
