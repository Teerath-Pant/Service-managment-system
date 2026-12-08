import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { z } from "zod";
import AdminModal from "@/components/admin/shared/admin-modal";
import ImageUploadField from "@/components/admin/shared/image-upload-field";
import { AlertCircle } from "lucide-react";

const categorySchema = z.object({
  name: z.string().min(2, "Name is required").max(100),
  icon: z.string().max(10).optional(),
  sortOrder: z.number().int(),
  isActive: z.boolean(),
  isFeatured: z.boolean(),
});

export interface CategoryFormData {
  id: string;
  name: string;
  icon: string | null;
  image: string | null;
  isFeatured?: boolean;
  isActive: boolean;
  sortOrder: number;
}

interface AddCategoryModalProps {
  initialData?: CategoryFormData;
  onClose: () => void;
}

const AddCategoryModal = ({ initialData, onClose }: AddCategoryModalProps) => {
  const queryClient = useQueryClient();
  const isEdit = !!initialData;

  const [name, setName] = useState(initialData?.name ?? "");
  const [icon, setIcon] = useState(initialData?.icon ?? "");
  const [sortOrder, setSortOrder] = useState(initialData?.sortOrder ?? 0);
  const [isActive, setIsActive] = useState(initialData?.isActive ?? true);
  const [isFeatured, setIsFeatured] = useState(initialData?.isFeatured ?? true);
  const [imageValue, setImageValue] = useState<string | null | undefined>();
  const [errors, setErrors] = useState<Record<string, string>>({});

  const invalidate = async () => {
    await queryClient.invalidateQueries({
      queryKey: rpc.services.categories.list.queryKey({ input: {} }),
    });
  };

  const createMutation = useMutation(
    rpc.services.categories.create.mutationOptions({
      meta: { successMessage: "Category created!" },
      onSuccess: async () => {
        await invalidate();
        onClose();
      },
    }),
  );

  const updateMutation = useMutation(
    rpc.services.categories.update.mutationOptions({
      meta: { successMessage: "Category updated!" },
      onSuccess: async () => {
        await invalidate();
        onClose();
      },
    }),
  );

  const isPending = createMutation.isPending || updateMutation.isPending;

  // eslint-disable-next-line typescript/no-deprecated
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    const result = categorySchema.safeParse({
      name,
      icon,
      sortOrder,
      isActive,
      isFeatured,
    });
    if (!result.success) {
      const errObj: Record<string, string> = {};
      // result.error.issues.forEach((issue) => {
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
        icon: result.data.icon ?? null,
        sortOrder: result.data.sortOrder,
        isActive: result.data.isActive,
        isFeatured: result.data.isFeatured,
        ...(imageValue === undefined ? {} : { image: imageValue }),
      });
    } else {
      createMutation.mutate({
        name: result.data.name,
        icon: result.data.icon ?? null,
        sortOrder: result.data.sortOrder,
        isActive: result.data.isActive,
        isFeatured: result.data.isFeatured,
        image: imageValue ?? null,
      });
    }
  };

  // const buttonLabel = isPending
  //   ? "Saving..."
  //   : isEdit
  //     ? "Update Category"
  //     : "Create Category";
  let buttonLabel: string;
  if (isPending) {
    buttonLabel = "Saving...";
  } else if (isEdit) {
    buttonLabel = "Update Category";
  } else {
    buttonLabel = "Create Category";
  }

  return (
    <AdminModal
      title={isEdit ? "Edit Category" : "Add Category"}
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

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label htmlFor="icon" className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Icon (emoji)
            </label>
            <input
            id="icon"
              value={icon}
              onChange={(e) => {
                setIcon(e.target.value);
              }}
              placeholder="🔧"
              className={inputClass(false)}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="sortOrder" className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Sort Order
            </label>
            <input
            id="sortOrder"
              type="number"
              value={sortOrder}
              onChange={(e) => {
                setSortOrder(Number(e.target.value));
              }}
              className={inputClass(false)}
            />
          </div>
        </div>

        <ImageUploadField
          label="Category Image"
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
        <label className="flex items-center gap-2 text-sm font-semibold text-slate-600">
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(e) => {
              setIsFeatured(e.target.checked);
            }}
          />
          show in homepage
        </label>

        {(createMutation.isError || updateMutation.isError) && (
          <p className="text-red-600 text-xs font-medium flex items-center gap-1">
            <AlertCircle size={12} />{" "}
            {(createMutation.error ?? updateMutation.error)?.message}
          </p>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="w-full bg-[#ff8f00] hover:bg-[#e68000] text-white font-bold py-2.5 rounded-xl text-sm transition disabled:opacity-50"
        >
          {/* {isPending
            ? "Saving..."
            : isEdit
              ? "Update Category"
              : "Create Category"}
               */}
          {buttonLabel}
        </button>
      </form>
    </AdminModal>
  );
};

export const inputClass = (hasError: boolean) =>
  `w-full text-sm font-medium text-slate-800 bg-slate-50/50 px-3 py-2.5 rounded-xl border focus:outline-none transition-all ${
    hasError
      ? "border-red-300 focus:border-red-500"
      : "border-slate-200 focus:border-[#ff8f00]"
  }`;

export const ErrorText = ({ children }: { children: React.ReactNode }) => (
  <p className="text-red-500 text-xs font-medium flex items-center gap-1 mt-1">
    <AlertCircle size={12} /> {children}
  </p>
);

export default AddCategoryModal;
