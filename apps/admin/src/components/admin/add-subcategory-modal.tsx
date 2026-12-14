import { useState } from "react";
import type { FormEventHandler } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { z } from "zod";
import AdminModal from "@/components/admin/shared/admin-modal";
import ImageUploadField from "@/components/admin/shared/image-upload-field";
import { inputClass, ErrorText } from "@/components/admin/add-category-modal";

const subCategorySchema = z.object({
  name: z.string().min(2, "Name is required").max(100),
  description: z.string().max(500).optional(),
  isActive: z.boolean(),
});

export interface SubCategoryFormData {
  id: string;
  categoryId: string;
  name: string;
  description: string | null;
  image: string | null;
  isActive: boolean;
}

interface AddSubcategoryModalProps {
  categoryId: string;
  initialData?: SubCategoryFormData;
  onClose: () => void;
}

const AddSubcategoryModal = ({
  categoryId,
  initialData,
  onClose,
}: AddSubcategoryModalProps) => {
  const queryClient = useQueryClient();
  const isEdit = !!initialData;

  const [name, setName] = useState(initialData?.name ?? "");
  const [description, setDescription] = useState(
    initialData?.description ?? "",
  );
  const [isActive, setIsActive] = useState(initialData?.isActive ?? true);
  const [imageValue, setImageValue] = useState<string | null | undefined>();
  const [errors, setErrors] = useState<Record<string, string>>({});

  const invalidate = async () => {
    await queryClient.invalidateQueries({
      queryKey: rpc.services.subCategories.list.queryKey({ input: {} }),
    });
  };

  const createMutation = useMutation(
    rpc.services.subCategories.create.mutationOptions({
      meta: { successMessage: "Sub-category created!" },
      onSuccess: async () => {
        await invalidate();
        onClose();
      },
    }),
  );

  const updateMutation = useMutation(
    rpc.services.subCategories.update.mutationOptions({
      meta: { successMessage: "Sub-category updated!" },
      onSuccess: async () => {
        await invalidate();
        onClose();
      },
    }),
  );

  const isPending = createMutation.isPending || updateMutation.isPending;

  // eslint-disable-next-line typescript/no-deprecated
  const handleSubmit: FormEventHandler<HTMLFormElement> = (e) => {
    e.preventDefault();
    setErrors({});
    const result = subCategorySchema.safeParse({ name, description, isActive });
    if (!result.success) {
      const errObj: Record<string, string> = {};
      for (const issue of result.error.issues) {
        errObj[String(issue.path[0])] = issue.message;
      }
      setErrors(errObj);
      return;
    }

    if (isEdit) {
      updateMutation.mutate({
        id: initialData.id,
        name: result.data.name,
        description: result.data.description ?? null,
        isActive: result.data.isActive,
        ...(imageValue === undefined ? {} : { image: imageValue }),
      });
    } else {
      createMutation.mutate({
        categoryId,
        name: result.data.name,
        description: result.data.description ?? null,
        isActive: result.data.isActive,
        image: imageValue ?? null,
      });
    }
  };

  let buttonLabel = "Create";
  if (isPending) {
    buttonLabel = "Saving...";
  } else if (isEdit) {
    buttonLabel = "Update";
  }

  return (
    <AdminModal
      title={isEdit ? "Edit Sub-Category" : "Add Sub-Category"}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="name" className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Name
          </label>
          <input
            id="name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
            }}
            className={inputClass(!!errors.name)}
          />
          {errors.name && <ErrorText>{errors.name}</ErrorText>}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="description" className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Description
          </label>
          <textarea
            id="description"
            rows={3}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
            }}
            className={inputClass(!!errors.description)}
          />
          {errors.description && <ErrorText>{errors.description}</ErrorText>}
        </div>

        <ImageUploadField
          label="Sub-Category Image"
          existingUrl={initialData?.image ?? null}
          onChange={setImageValue}
        />

        <label className="flex items-center gap-2 text-sm font-semibold text-slate-600">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => {
              setIsActive(e.target.checked);
            }}
          />
          Active
        </label>

        {(createMutation.isError || updateMutation.isError) && (
          <ErrorText>
            {(createMutation.error ?? updateMutation.error)?.message}
          </ErrorText>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="w-full bg-[#ff8f00] hover:bg-[#e68000] text-white font-bold py-2.5 rounded-xl text-sm transition disabled:opacity-50"
        >
          {buttonLabel}
          {/* {isPending ? "Saving..." : isEdit ? "Update" : "Create"} */}
        </button>
      </form>
    </AdminModal>
  );
};

export default AddSubcategoryModal;
