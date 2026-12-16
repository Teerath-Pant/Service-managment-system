import type {
  CreateServiceSubCategoryInput,
  ServiceSubCategoryOutput,
  UpdateServiceSubCategoryInput,
} from "@repo/schemas/service-sub-category";
import { rpc } from "@shared/lib/rpc";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import type { SyntheticEvent } from "react";
import { z } from "zod";
import { ErrorText, inputClass } from "./add-category-modal";
import ImageUploadField from "./shared/image-upload-field";
import StaffModal from "./shared/staff-modal";

const subCategorySchema = z.object({
  name: z.string().trim().min(1, "Sub-category name is required"),
  description: z.string().nullable(),
  image: z.string().nullable().optional(),
  isActive: z.boolean(),
});

export type SubCategoryFormData = z.infer<typeof subCategorySchema>;

type ModalProps = {
  categoryId: string;
  initial?: ServiceSubCategoryOutput | null;
  onClose: () => void;
};

const getSubCategorySubmitLabel = (isPending: boolean, isEditing: boolean) => {
  if (isPending) {
    return "Saving...";
  }
  return isEditing ? "Save Changes" : "Create Sub-category";
};

export default function AddSubCategoryModal({
  categoryId,
  initial,
  onClose,
}: ModalProps) {
  const isEditing = initial !== undefined && initial !== null;
  const [form, setForm] = useState<SubCategoryFormData>({
    name: initial?.name ?? "",
    description: initial?.description ?? null,
    image: initial?.image ?? null,
    isActive: initial?.isActive ?? true,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const queryClient = useQueryClient();

  const onMutationSuccess = async () => {
    await queryClient.invalidateQueries({
      queryKey: rpc.services.subCategories.key(),
    });
    onClose();
  };

  const createMutation = useMutation(
    rpc.services.subCategories.create.mutationOptions({
      meta: { successMessage: "Sub-category added" },
      onSuccess: onMutationSuccess,
    }),
  );

  const updateMutation = useMutation(
    rpc.services.subCategories.update.mutationOptions({
      meta: { successMessage: "Sub-category updated" },
      onSuccess: onMutationSuccess,
    }),
  );

  const isPending = createMutation.isPending || updateMutation.isPending;

  const handleSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = subCategorySchema.safeParse(form);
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
      const payload: UpdateServiceSubCategoryInput = {
        id: initial.id,
        categoryId,
        name: parsed.data.name,
        description: parsed.data.description,
        image: parsed.data.image ?? null,
        isActive: parsed.data.isActive,
      };
      updateMutation.mutate(payload);
      return;
    }

    const createPayload: CreateServiceSubCategoryInput = {
      categoryId,
      name: parsed.data.name,
      description: parsed.data.description,
      image: parsed.data.image ?? null,
      isActive: parsed.data.isActive,
    };
    createMutation.mutate(createPayload);
  };

  return (
    <StaffModal
      title={isEditing ? "Edit Sub-category" : "Add Sub-category"}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="staff-subcat-name"
            className="text-xs font-bold uppercase tracking-wider text-slate-400"
          >
            Name
          </label>
          <input
            id="staff-subcat-name"
            type="text"
            value={form.name}
            onChange={(e) => {
              const name = e.target.value;
              setForm((prev) => ({
                ...prev,
                name,
              }));
            }}
            placeholder="e.g. Bathroom Deep Cleaning"
            className={inputClass}
          />
          <ErrorText message={errors.name} />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="staff-subcat-desc"
            className="text-xs font-bold uppercase tracking-wider text-slate-400"
          >
            Description
          </label>
          <textarea
            id="staff-subcat-desc"
            rows={2}
            value={form.description ?? ""}
            onChange={(e) => {
              const val = e.target.value;
              setForm((prev) => ({
                ...prev,
                description: val.length > 0 ? val : null,
              }));
            }}
            placeholder="Short summary for customers..."
            className={inputClass}
          />
        </div>

        <ImageUploadField
          label="Sub-category Image"
          existingUrl={initial?.image ?? null}
          onChange={(val) => {
            setForm((prev) => ({ ...prev, image: val ?? null }));
          }}
        />

        <label className="flex w-fit cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-bold text-slate-700">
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
            {getSubCategorySubmitLabel(isPending, isEditing)}
          </button>
        </div>
      </form>
    </StaffModal>
  );
}
