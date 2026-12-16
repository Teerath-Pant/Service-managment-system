import type {
  CreateServiceCategoryInput,
  ServiceCategoryOutput,
  UpdateServiceCategoryInput,
} from "@repo/schemas/service-category";
import { rpc } from "@shared/lib/rpc";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import type { SyntheticEvent } from "react";
import { z } from "zod";
import ImageUploadField from "./shared/image-upload-field";
import StaffModal from "./shared/staff-modal";

const categorySchema = z.object({
  name: z.string().trim().min(1, "Category name is required"),
  icon: z.string().nullable(),
  image: z.string().nullable().optional(),
  sortOrder: z.number().int().min(0, "Sort order must be 0 or greater"),
  isActive: z.boolean(),
  isFeatured: z.boolean(),
});

export type CategoryFormData = z.infer<typeof categorySchema>;

type ModalProps = {
  initial?: ServiceCategoryOutput | null;
  onClose: () => void;
};

export const inputClass =
  "w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-800 focus:outline-none focus:border-[#ff8c00] focus:ring-2 focus:ring-orange-500/15 transition-all";

export function ErrorText({ message }: { message?: string }) {
  if (!message) {
    return null;
  }
  return <p className="mt-1 text-xs font-medium text-red-500">{message}</p>;
}

const getSubmitLabel = (isPending: boolean, isEditing: boolean) => {
  if (isPending) {
    return "Saving...";
  }
  return isEditing ? "Save Changes" : "Create Category";
};

export default function AddCategoryModal({ initial, onClose }: ModalProps) {
  const isEditing = initial !== undefined && initial !== null;
  const [form, setForm] = useState<CategoryFormData>({
    name: initial?.name ?? "",
    icon: initial?.icon ?? null,
    image: initial?.image ?? null,
    sortOrder: initial?.sortOrder ?? 0,
    isActive: initial?.isActive ?? true,
    isFeatured: initial?.isFeatured ?? false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const queryClient = useQueryClient();

  const onMutationSuccess = async () => {
    await queryClient.invalidateQueries({
      queryKey: rpc.services.categories.key(),
    });
    onClose();
  };

  const createMutation = useMutation(
    rpc.services.categories.create.mutationOptions({
      meta: { successMessage: "Category added" },
      onSuccess: onMutationSuccess,
    }),
  );

  const updateMutation = useMutation(
    rpc.services.categories.update.mutationOptions({
      meta: { successMessage: "Category updated" },
      onSuccess: onMutationSuccess,
    }),
  );

  const isPending = createMutation.isPending || updateMutation.isPending;

  const handleSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = categorySchema.safeParse(form);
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
    if (isEditing && initial) {
      const payload: UpdateServiceCategoryInput = {
        id: initial.id,
        name: parsed.data.name,
        icon: parsed.data.icon,
        image: parsed.data.image ?? null,
        sortOrder: parsed.data.sortOrder,
        isActive: parsed.data.isActive,
        isFeatured: parsed.data.isFeatured,
      };
      updateMutation.mutate(payload);
      return;
    }

    const createPayload: CreateServiceCategoryInput = {
      name: parsed.data.name,
      icon: parsed.data.icon,
      image: parsed.data.image ?? null,
      sortOrder: parsed.data.sortOrder,
      isActive: parsed.data.isActive,
      isFeatured: parsed.data.isFeatured,
    };
    createMutation.mutate(createPayload);
  };

  return (
    <StaffModal
      title={isEditing ? "Edit Category" : "Add Service Category"}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="staff-category-name"
            className="text-xs font-bold uppercase tracking-wider text-slate-400"
          >
            Name
          </label>
          <input
            id="staff-category-name"
            type="text"
            value={form.name}
            onChange={(e) => {
              const name = e.target.value;
              setForm((prev) => ({
                ...prev,
                name,
              }));
            }}
            placeholder="e.g. Home Cleaning"
            className={inputClass}
          />
          <ErrorText message={errors.name} />
        </div>

        <ImageUploadField
          label="Category Image"
          existingUrl={initial?.image ?? null}
          onChange={(val) => {
            setForm((prev) => ({ ...prev, image: val ?? null }));
          }}
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="space-y-1.5">
            <label
              htmlFor="staff-category-order"
              className="text-xs font-bold uppercase tracking-wider text-slate-400"
            >
              Sort Order
            </label>
            <input
              id="staff-category-order"
              type="number"
              min={0}
              value={form.sortOrder}
              onChange={(e) => {
                setForm((prev) => ({
                  ...prev,
                  sortOrder: Number(e.target.value || 0),
                }));
              }}
              className={inputClass}
            />
            <ErrorText message={errors.sortOrder} />
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-bold text-slate-700 sm:mt-5">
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

          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-bold text-slate-700 sm:mt-5">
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
            {getSubmitLabel(isPending, isEditing)}
          </button>
        </div>
      </form>
    </StaffModal>
  );
}
