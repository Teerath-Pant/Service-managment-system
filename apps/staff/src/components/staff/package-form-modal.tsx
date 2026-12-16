import { nonNegativeDecimalSchema } from "@repo/schemas/decimal";
import type {
  CreateServicePackageInput,
  ServicePackageOutput,
  UpdateServicePackageInput,
} from "@repo/schemas/service-package";
import { rpc } from "@shared/lib/rpc";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import type { SyntheticEvent } from "react";
import { z } from "zod";
import { ErrorText, inputClass } from "./add-category-modal";
import ImageUploadField from "./shared/image-upload-field";
import StaffModal from "./shared/staff-modal";

const packageSchema = z.object({
  name: z.string().trim().min(1, "Package name is required"),
  description: z.string().nullable(),
  image: z.string().nullable().optional(),
  durationMinutes: z.number().int().min(1, "Must be at least 1 minute"),
  basePrice: nonNegativeDecimalSchema({ fieldName: "Base Price" }),
  discountPrice: z
    .string()
    .nullable()
    .refine(
      (v) =>
        v === null ||
        v === "" ||
        nonNegativeDecimalSchema({ fieldName: "Discount Price" }).safeParse(v)
          .success,
      "Invalid price",
    ),
  taxPercentage: nonNegativeDecimalSchema({ fieldName: "Tax Percentage" }),
  isActive: z.boolean(),
  isFeatured: z.boolean(),
});

export type PackageFormData = z.infer<typeof packageSchema>;

type DraftFeature = { id: string; title: string; displayOrder: number };
type DraftAddon = { id: string; name: string; price: string };

type ModalProps = {
  subCategoryId: string;
  initial?: ServicePackageOutput | null;
  onClose: () => void;
};

const getPackageSubmitLabel = (isPending: boolean, isEditing: boolean) => {
  if (isPending) {
    return "Saving...";
  }
  return isEditing ? "Save Changes" : "Create Package";
};

export default function PackageFormModal({
  subCategoryId,
  initial,
  onClose,
}: ModalProps) {
  const isEditing = initial !== undefined && initial !== null;
  const [form, setForm] = useState<PackageFormData>({
    name: initial?.name ?? "",
    description: initial?.description ?? null,
    image: initial?.image ?? null,
    durationMinutes: initial?.durationMinutes ?? 60,
    basePrice: initial?.basePrice ?? "",
    discountPrice: initial?.discountPrice ?? null,
    taxPercentage: initial?.taxPercentage ?? "0",
    isActive: initial?.isActive ?? true,
    isFeatured: initial?.isFeatured ?? false,
  });

  const [features, setFeatures] = useState<DraftFeature[]>([]);
  const [addons, setAddons] = useState<DraftAddon[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const queryClient = useQueryClient();

  const createFeatureMutation = useMutation(
    rpc.services.packages.features.create.mutationOptions(),
  );
  const createAddonMutation = useMutation(
    rpc.services.packages.addons.create.mutationOptions(),
  );

  const createMutation = useMutation(
    rpc.services.packages.create.mutationOptions({
      meta: { successMessage: "Package created" },
      onSuccess: async (created) => {
        const featureJobs = features
          .filter((feature) => feature.title.trim())
          .map((feature) =>
            createFeatureMutation.mutateAsync({
              packageId: created.id,
              title: feature.title.trim(),
              displayOrder: feature.displayOrder,
            }),
          );
        const addonJobs = addons
          .filter((addon) => addon.name.trim() && addon.price.trim())
          .map((addon) =>
            createAddonMutation.mutateAsync({
              packageId: created.id,
              name: addon.name.trim(),
              price: addon.price.trim(),
              isActive: true,
            }),
          );
        await Promise.all([...featureJobs, ...addonJobs]);
        await queryClient.invalidateQueries({
          queryKey: rpc.services.packages.key(),
        });
        onClose();
      },
    }),
  );

  const updateMutation = useMutation(
    rpc.services.packages.update.mutationOptions({
      meta: { successMessage: "Package updated" },
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: rpc.services.packages.key(),
        });
        onClose();
      },
    }),
  );

  const isPending = createMutation.isPending || updateMutation.isPending;

  const handleSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = packageSchema.safeParse(form);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const cleanDiscount =
      parsed.data.discountPrice && parsed.data.discountPrice.trim() !== ""
        ? parsed.data.discountPrice.trim()
        : null;

    if (isEditing && initial) {
      const updatePayload: UpdateServicePackageInput = {
        id: initial.id,
        name: parsed.data.name,
        description: parsed.data.description,
        image: parsed.data.image ?? null,
        durationMinutes: parsed.data.durationMinutes,
        basePrice: parsed.data.basePrice,
        discountPrice: cleanDiscount,
        taxPercentage: parsed.data.taxPercentage,
        isActive: parsed.data.isActive,
        isFeatured: parsed.data.isFeatured,
      };
      updateMutation.mutate(updatePayload);
      return;
    }

    const createPayload: CreateServicePackageInput = {
      subcategoryId: subCategoryId,
      name: parsed.data.name,
      description: parsed.data.description,
      image: parsed.data.image ?? null,
      durationMinutes: parsed.data.durationMinutes,
      basePrice: parsed.data.basePrice,
      discountPrice: cleanDiscount,
      taxPercentage: parsed.data.taxPercentage,
      isActive: parsed.data.isActive,
      isFeatured: parsed.data.isFeatured,
    };
    createMutation.mutate(createPayload);
  };

  return (
    <StaffModal
      title={isEditing ? "Edit Service Package" : "Add Service Package"}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="staff-pkg-name"
            className="text-xs font-bold uppercase tracking-wider text-slate-400"
          >
            Package Name
          </label>
          <input
            id="staff-pkg-name"
            type="text"
            value={form.name}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, name: e.target.value }));
            }}
            placeholder="e.g. 2 BHK Full Home Deep Cleaning"
            className={inputClass}
          />
          <ErrorText message={errors.name} />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="staff-pkg-desc"
            className="text-xs font-bold uppercase tracking-wider text-slate-400"
          >
            Description
          </label>
          <textarea
            id="staff-pkg-desc"
            rows={2}
            value={form.description ?? ""}
            onChange={(e) => {
              const val = e.target.value;
              setForm((prev) => ({
                ...prev,
                description: val.length > 0 ? val : null,
              }));
            }}
            placeholder="What does this package cover?"
            className={inputClass}
          />
        </div>

        <ImageUploadField
          label="Package Image"
          existingUrl={initial?.image ?? null}
          onChange={(val) => {
            setForm((prev) => ({ ...prev, image: val ?? null }));
          }}
        />

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label
              htmlFor="staff-pkg-base-price"
              className="text-xs font-bold uppercase tracking-wider text-slate-400"
            >
              Base Price (₹)
            </label>
            <input
              id="staff-pkg-base-price"
              type="text"
              value={form.basePrice}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, basePrice: e.target.value }));
              }}
              placeholder="999"
              className={inputClass}
            />
            <ErrorText message={errors.basePrice} />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="staff-pkg-discount"
              className="text-xs font-bold uppercase tracking-wider text-slate-400"
            >
              Discount Price (₹)
            </label>
            <input
              id="staff-pkg-discount"
              type="text"
              value={form.discountPrice ?? ""}
              onChange={(e) => {
                const val = e.target.value;
                setForm((prev) => ({
                  ...prev,
                  discountPrice: val.length > 0 ? val : null,
                }));
              }}
              placeholder="Optional"
              className={inputClass}
            />
            <ErrorText message={errors.discountPrice} />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="staff-pkg-duration"
              className="text-xs font-bold uppercase tracking-wider text-slate-400"
            >
              Duration (mins)
            </label>
            <input
              id="staff-pkg-duration"
              type="number"
              min={1}
              value={form.durationMinutes}
              onChange={(e) => {
                setForm((prev) => ({
                  ...prev,
                  durationMinutes: Number(e.target.value || 0),
                }));
              }}
              className={inputClass}
            />
            <ErrorText message={errors.durationMinutes} />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="staff-pkg-tax"
              className="text-xs font-bold uppercase tracking-wider text-slate-400"
            >
              Tax (%)
            </label>
            <input
              id="staff-pkg-tax"
              type="text"
              value={form.taxPercentage}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, taxPercentage: e.target.value }));
              }}
              placeholder="0"
              className={inputClass}
            />
            <ErrorText message={errors.taxPercentage} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-bold text-slate-700">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, isActive: e.target.checked }));
              }}
              className="h-4 w-4 rounded accent-[#ff8c00]"
            />
            <span>Active</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-bold text-slate-700">
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, isFeatured: e.target.checked }));
              }}
              className="h-4 w-4 rounded accent-[#ff8c00]"
            />
            <span>Featured</span>
          </label>
        </div>

        {!isEditing && (
          <div className="space-y-3 border-t border-slate-100 pt-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Included Features (optional)
              </span>
              <button
                type="button"
                onClick={() => {
                  setFeatures((prev) => [
                    ...prev,
                    {
                      id: crypto.randomUUID(),
                      title: "",
                      displayOrder: prev.length,
                    },
                  ]);
                }}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#ff8c00] hover:underline"
              >
                <Plus size={12} /> Add Feature
              </button>
            </div>
            {features.map((f, idx) => (
              <div key={f.id} className="flex items-center gap-2">
                <input
                  type="text"
                  value={f.title}
                  placeholder={`Feature #${idx + 1}`}
                  onChange={(e) => {
                    const val = e.target.value;
                    setFeatures((prev) =>
                      prev.map((item) =>
                        item.id === f.id ? { ...item, title: val } : item,
                      ),
                    );
                  }}
                  className={inputClass}
                />
                <button
                  type="button"
                  aria-label="Remove feature row"
                  onClick={() => {
                    setFeatures((prev) => prev.filter((item) => item.id !== f.id));
                  }}
                  className="rounded-lg p-2 text-rose-500 hover:bg-rose-50"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}

            <div className="flex items-center justify-between pt-1">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Optional Add-ons
              </span>
              <button
                type="button"
                onClick={() => {
                  setAddons((prev) => [
                    ...prev,
                    { id: crypto.randomUUID(), name: "", price: "" },
                  ]);
                }}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#ff8c00] hover:underline"
              >
                <Plus size={12} /> Add Add-on
              </button>
            </div>
            {addons.map((a) => (
              <div key={a.id} className="flex items-center gap-2">
                <input
                  type="text"
                  value={a.name}
                  placeholder="Add-on name"
                  onChange={(e) => {
                    const val = e.target.value;
                    setAddons((prev) =>
                      prev.map((item) =>
                        item.id === a.id ? { ...item, name: val } : item,
                      ),
                    );
                  }}
                  className={inputClass}
                />
                <input
                  type="text"
                  value={a.price}
                  placeholder="₹ Price"
                  onChange={(e) => {
                    const val = e.target.value;
                    setAddons((prev) =>
                      prev.map((item) =>
                        item.id === a.id ? { ...item, price: val } : item,
                      ),
                    );
                  }}
                  className="w-28 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-800 focus:border-[#ff8c00] focus:outline-none"
                />
                <button
                  type="button"
                  aria-label="Remove add-on row"
                  onClick={() => {
                    setAddons((prev) => prev.filter((item) => item.id !== a.id));
                  }}
                  className="rounded-lg p-2 text-rose-500 hover:bg-rose-50"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-2 text-xs font-bold text-slate-500 transition-colors hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="rounded-xl bg-[#ff8c00] px-5 py-2.5 text-xs font-bold text-white shadow-sm shadow-orange-500/20 transition-colors hover:bg-[#e67e00] disabled:opacity-50"
          >
            {getPackageSubmitLabel(isPending, isEditing)}
          </button>
        </div>
      </form>
    </StaffModal>
  );
}
