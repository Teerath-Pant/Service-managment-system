import { PartnerApprovalStatus, PartnerStatus } from "@repo/shared/enums";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import type { SyntheticEvent } from "react";
import {
  franchisePartnerKeys,
  franchisePartnerMutations,
} from "@/apis/partners.api";
import { FranchiseModal } from "@/components/shared/franchise-modal";
import {
  franchisePartnerFormSchema,
} from "@/schema/partner.schema";
import type {
  FranchisePartner,
  FranchisePartnerFormInput,
} from "@/schema/partner.schema";

interface PartnerFormModalProps {
  initialData?: FranchisePartner | null;
  onClose: () => void;
}

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20";

export function PartnerFormModal({
  initialData,
  onClose,
}: PartnerFormModalProps) {
  const queryClient = useQueryClient();
  const isEdit = initialData !== null && initialData !== undefined;

  const [form, setForm] = useState<FranchisePartnerFormInput>({
    fullName: initialData?.fullName ?? "",
    email: initialData?.email ?? "",
    phone: initialData?.phone ?? "",
    alternatePhone: initialData?.alternatePhone ?? "",
    experienceYears: initialData?.experienceYears ?? 0,
    bio: initialData?.bio ?? "",
    status: initialData?.status ?? "active",
    approvalStatus: initialData?.approvalStatus ?? "pending",
    onlineStatus: initialData?.onlineStatus ?? false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const createMutation = useMutation({
    ...franchisePartnerMutations.create(),
    meta: { successMessage: "Partner created successfully" },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: franchisePartnerKeys.all });
      onClose();
    },
  });

  const updateMutation = useMutation({
    ...franchisePartnerMutations.update(),
    meta: { successMessage: "Partner updated successfully" },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: franchisePartnerKeys.all });
      onClose();
    },
  });

  const isPending = createMutation.isPending || updateMutation.isPending;

  const handleSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = franchisePartnerFormSchema.safeParse(form);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        nextErrors[String(issue.path[0])] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    if (isEdit) {
      updateMutation.mutate({ id: initialData.id, data: parsed.data });
      return;
    }
    createMutation.mutate(parsed.data);
  };

  let submitLabel = "Create Partner";
  if (isPending) {
    submitLabel = "Saving…";
  } else if (isEdit) {
    submitLabel = "Save Changes";
  }

  return (
    <FranchiseModal
      title={isEdit ? "Edit Partner" : "Add New Partner"}
      subtitle={
        isEdit
          ? "Update partner details, status, and availability."
          : "Onboard a service partner under your franchise territory."
      }
      maxWidthClass="max-w-2xl"
      onClose={onClose}
    >
      <form
        className="space-y-4"
        onSubmit={(e) => {
          handleSubmit(e);
        }}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="partner-full-name"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500"
            >
              Full Name
            </label>
            <input
              id="partner-full-name"
              type="text"
              value={form.fullName}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, fullName: e.target.value }));
              }}
              placeholder="Enter full name"
              className={inputClass}
            />
            {errors.fullName !== undefined && (
              <p className="mt-1 text-xs font-medium text-rose-500">
                {errors.fullName}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="partner-email"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500"
            >
              Email Address
            </label>
            <input
              id="partner-email"
              type="email"
              value={form.email}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, email: e.target.value }));
              }}
              placeholder="partner@example.com"
              className={inputClass}
            />
            {errors.email !== undefined && (
              <p className="mt-1 text-xs font-medium text-rose-500">
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="partner-phone"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500"
            >
              Phone Number
            </label>
            <input
              id="partner-phone"
              type="tel"
              value={form.phone}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, phone: e.target.value }));
              }}
              placeholder="10-digit mobile number"
              className={inputClass}
            />
            {errors.phone !== undefined && (
              <p className="mt-1 text-xs font-medium text-rose-500">
                {errors.phone}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="partner-alt-phone"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500"
            >
              Alternate Phone (Optional)
            </label>
            <input
              id="partner-alt-phone"
              type="tel"
              value={form.alternatePhone ?? ""}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, alternatePhone: e.target.value }));
              }}
              placeholder="Optional backup number"
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="partner-experience"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500"
            >
              Experience (Years)
            </label>
            <input
              id="partner-experience"
              type="number"
              min={0}
              max={60}
              value={form.experienceYears}
              onChange={(e) => {
                setForm((prev) => ({
                  ...prev,
                  experienceYears: Number(e.target.value) || 0,
                }));
              }}
              className={inputClass}
            />
            {errors.experienceYears !== undefined && (
              <p className="mt-1 text-xs font-medium text-rose-500">
                {errors.experienceYears}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="partner-status"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500"
            >
              Account Status
            </label>
            <select
              id="partner-status"
              value={form.status}
              onChange={(e) => {
                const nextStatus = PartnerStatus.values.find(
                  (v) => v === e.target.value,
                );
                if (nextStatus !== undefined) {
                  setForm((prev) => ({ ...prev, status: nextStatus }));
                }
              }}
              className={inputClass}
            >
              {PartnerStatus.values.map((status) => (
                <option key={status} value={status}>
                  {status.toUpperCase()}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="partner-approval"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500"
            >
              Approval Status
            </label>
            <select
              id="partner-approval"
              value={form.approvalStatus}
              onChange={(e) => {
                const nextApproval = PartnerApprovalStatus.values.find(
                  (v) => v === e.target.value,
                );
                if (nextApproval !== undefined) {
                  setForm((prev) => ({
                    ...prev,
                    approvalStatus: nextApproval,
                  }));
                }
              }}
              className={inputClass}
            >
              {PartnerApprovalStatus.values.map((status) => (
                <option key={status} value={status}>
                  {status.toUpperCase()}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end pb-1">
            <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs font-bold text-slate-700">
              <input
                type="checkbox"
                checked={form.onlineStatus}
                onChange={(e) => {
                  setForm((prev) => ({
                    ...prev,
                    onlineStatus: e.target.checked,
                  }));
                }}
                className="h-4 w-4 rounded accent-[#ff8c00]"
              />
              <span>Available for Bookings (Online)</span>
            </label>
          </div>
        </div>

        <div>
          <label
            htmlFor="partner-bio"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500"
          >
            Bio / Specialization Notes
          </label>
          <textarea
            id="partner-bio"
            rows={3}
            value={form.bio ?? ""}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, bio: e.target.value }));
            }}
            placeholder="Brief background or skills summary…"
            className={inputClass}
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="rounded-xl bg-[#ff8c00] px-5 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#e67e00] disabled:opacity-60"
          >
            {submitLabel}
          </button>
        </div>
      </form>
    </FranchiseModal>
  );
}
