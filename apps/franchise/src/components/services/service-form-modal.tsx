import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import type { SyntheticEvent } from "react";
import {
  franchiseServiceKeys,
  franchiseServiceMutations,
  franchiseServiceQueries,
} from "@/apis/services.api";
import { FranchiseModal } from "@/components/shared/franchise-modal";
import { ImageUploadField } from "@/components/shared/image-upload-field";
import {
  franchiseServiceFormSchema,
} from "@/schema/service.schema";
import type {
  FranchiseServiceFormInput,
  FranchiseServiceListing,
} from "@/schema/service.schema";

interface ServiceFormModalProps {
  initialData?: FranchiseServiceListing | null;
  onClose: () => void;
}

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20";

export function ServiceFormModal({
  initialData,
  onClose,
}: ServiceFormModalProps) {
  const queryClient = useQueryClient();
  const isEdit = initialData !== null && initialData !== undefined;

  const { data: categories } = useQuery(franchiseServiceQueries.categories());

  const [form, setForm] = useState<FranchiseServiceFormInput>({
    name: initialData?.name ?? "",
    categoryId: initialData?.categoryId ?? "",
    basePrice: initialData?.basePrice ?? "",
    discountPrice: initialData?.discountPrice ?? "",
    durationMinutes: initialData?.durationMinutes ?? 60,
    description: initialData?.description ?? "",
    image: initialData?.image ?? null,
    isActive: initialData?.isActive ?? true,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const createMutation = useMutation({
    ...franchiseServiceMutations.createListing(),
    meta: { successMessage: "Service listing created" },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: franchiseServiceKeys.all });
      onClose();
    },
  });

  const updateMutation = useMutation({
    ...franchiseServiceMutations.updateListing(),
    meta: { successMessage: "Service listing updated" },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: franchiseServiceKeys.all });
      onClose();
    },
  });

  const isPending = createMutation.isPending || updateMutation.isPending;

  const handleSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = franchiseServiceFormSchema.safeParse(form);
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

  let submitLabel = "Create Listing";
  if (isPending) {
    submitLabel = "Saving…";
  } else if (isEdit) {
    submitLabel = "Update Service";
  }

  return (
    <FranchiseModal
      title={isEdit ? "Edit Service Listing" : "Add Service Listing"}
      subtitle="Configure category, pricing, duration, description, and service image."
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
              htmlFor="service-name"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500"
            >
              Service Name
            </label>
            <input
              id="service-name"
              type="text"
              value={form.name}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, name: e.target.value }));
              }}
              placeholder="e.g. Split AC Deep Jet Service"
              className={inputClass}
            />
            {errors.name !== undefined && (
              <p className="mt-1 text-xs font-medium text-rose-500">
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="service-category"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500"
            >
              Category
            </label>
            <select
              id="service-category"
              value={form.categoryId}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, categoryId: e.target.value }));
              }}
              className={inputClass}
            >
              <option value="">
                {categories && categories.length > 0
                  ? "Select service category"
                  : "No categories loaded"}
              </option>
              {(categories ?? []).map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            {errors.categoryId !== undefined && (
              <p className="mt-1 text-xs font-medium text-rose-500">
                {errors.categoryId}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="service-base-price"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500"
            >
              Base Price (₹)
            </label>
            <input
              id="service-base-price"
              type="text"
              value={form.basePrice}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, basePrice: e.target.value }));
              }}
              placeholder="0.00"
              className={inputClass}
            />
            {errors.basePrice !== undefined && (
              <p className="mt-1 text-xs font-medium text-rose-500">
                {errors.basePrice}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="service-discount-price"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500"
            >
              Discount Price (₹, Optional)
            </label>
            <input
              id="service-discount-price"
              type="text"
              value={form.discountPrice ?? ""}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, discountPrice: e.target.value }));
              }}
              placeholder="Optional discounted price"
              className={inputClass}
            />
            {errors.discountPrice !== undefined && (
              <p className="mt-1 text-xs font-medium text-rose-500">
                {errors.discountPrice}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="service-duration"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500"
            >
              Duration (Minutes)
            </label>
            <input
              id="service-duration"
              type="number"
              min={5}
              max={1440}
              value={form.durationMinutes}
              onChange={(e) => {
                setForm((prev) => ({
                  ...prev,
                  durationMinutes: Number(e.target.value) || 0,
                }));
              }}
              className={inputClass}
            />
            {errors.durationMinutes !== undefined && (
              <p className="mt-1 text-xs font-medium text-rose-500">
                {errors.durationMinutes}
              </p>
            )}
          </div>

          <div className="flex items-end pb-1">
            <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs font-bold text-slate-700">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, isActive: e.target.checked }));
                }}
                className="h-4 w-4 rounded accent-[#ff8c00]"
              />
              <span>Service Enabled for Booking</span>
            </label>
          </div>
        </div>

        <div>
          <label
            htmlFor="service-description"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500"
          >
            Service Description
          </label>
          <textarea
            id="service-description"
            rows={3}
            value={form.description ?? ""}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, description: e.target.value }));
            }}
            placeholder="Describe included deliverables, checklist, and exclusions…"
            className={inputClass}
          />
        </div>

        <ImageUploadField
          label="Service Image"
          existingUrl={form.image ?? null}
          onChange={(val) => {
            setForm((prev) => ({ ...prev, image: val ?? null }));
          }}
        />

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
