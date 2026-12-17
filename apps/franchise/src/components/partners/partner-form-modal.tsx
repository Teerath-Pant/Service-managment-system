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
  initialData: FranchisePartner;
  onClose: () => void;
}

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20";

export function PartnerFormModal({
  initialData,
  onClose,
}: PartnerFormModalProps) {
  const queryClient = useQueryClient();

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

  const updateMutation = useMutation({
    ...franchisePartnerMutations.update(),
    meta: { successMessage: "Partner updated successfully" },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: franchisePartnerKeys.all });
      onClose();
    },
  });

  const isPending = updateMutation.isPending;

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
    updateMutation.mutate({ id: initialData.id, data: parsed.data });
  };

  const submitLabel = isPending ? "Saving…" : "Save Changes";

  return (
    <FranchiseModal
      title="Edit Partner"
      subtitle="Update the partner's contact details and profile. Approval, status and online/offline are set from the partner's detail page."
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
              readOnly
              title="The login email cannot be changed here"
              className={`${inputClass} cursor-not-allowed opacity-70`}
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
