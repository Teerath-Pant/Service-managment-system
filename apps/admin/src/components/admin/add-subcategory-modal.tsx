import { useState } from "react";
import type { FormEventHandler } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { z } from "zod";
import AdminModal from "@/components/admin/shared/admin-modal";
import ImageUploadField from "@/components/admin/shared/image-upload-field";
import { inputClass, ErrorText } from "@/components/admin/add-category-modal";
import PackageFormModal, {
  PackageEditor,
  createPackageWithExtras,
} from "@/components/admin/package-form-modal";
import type {
  PackageDraft,
  PackageFormData,
} from "@/components/admin/package-form-modal";
import { Edit2, Package, Plus, X } from "lucide-react";

type CreateSubInput = Parameters<
  typeof rpc.services.subCategories.create.call
>[0];
type UpdateSubInput = Parameters<
  typeof rpc.services.subCategories.update.call
>[0];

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
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: rpc.services.subCategories.list.queryKey({ input: {} }),
      }),
      queryClient.invalidateQueries({
        queryKey: rpc.services.packages.list.queryKey({ input: {} }),
      }),
    ]);
  };

  // Packages are filled in here too, so the admin does not have to open each
  // sub-category again afterwards to add them.
  const [packages, setPackages] = useState<PackageDraft[]>([]);
  const [editorOpen, setEditorOpen] = useState(!isEdit);
  const [editorKey, setEditorKey] = useState(0);
  // Kept after a partial failure so a retry does not create the
  // sub-category twice.
  const [savedSubId, setSavedSubId] = useState<string | null>(null);
  const [editingPackage, setEditingPackage] = useState<PackageFormData | null>(
    null,
  );

  // One at a time; each saved package leaves the list, so a retry only
  // sends the ones that failed.
  const saveNewPackages = async (subId: string) => {
    for (const pkg of packages) {
      // oxlint-disable-next-line no-await-in-loop
      await createPackageWithExtras(subId, pkg);
      setPackages((current) => current.filter((p) => p !== pkg));
    }
  };

  const createMutation = useMutation({
    mutationFn: async (input: CreateSubInput) => {
      let subId = savedSubId;
      if (subId === null) {
        const created = await rpc.services.subCategories.create.call(input);
        subId = created.id;
        setSavedSubId(subId);
      }
      await saveNewPackages(subId);
    },
    meta: { successMessage: "Sub-category created!" },
    onSuccess: async () => {
      await invalidate();
      onClose();
    },
    onError: invalidate,
  });

  const updateMutation = useMutation({
    mutationFn: async (input: UpdateSubInput) => {
      await rpc.services.subCategories.update.call(input);
      await saveNewPackages(input.id);
    },
    meta: { successMessage: "Sub-category updated!" },
    onSuccess: async () => {
      await invalidate();
      onClose();
    },
    onError: invalidate,
  });

  const isPending = createMutation.isPending || updateMutation.isPending;

  // eslint-disable-next-line typescript/no-deprecated
  const handleSubmit: FormEventHandler<HTMLFormElement> = (e) => {
    e.preventDefault();
    if (editorOpen) {
      return;
    }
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
  if (packages.length > 0) {
    buttonLabel = `Create with ${packages.length} package${
      packages.length === 1 ? "" : "s"
    }`;
  }
  if (isPending) {
    buttonLabel = "Saving...";
  } else if (isEdit) {
    buttonLabel =
      packages.length > 0
        ? `Update and add ${packages.length} package${
            packages.length === 1 ? "" : "s"
          }`
        : "Update";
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

        <div className="space-y-3 border-t border-slate-100 pt-4">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Package size={14} className="text-[#ff8f00]" /> Packages
            </p>

            {isEdit && (
              <ExistingPackagesList
                subcategoryId={initialData.id}
                onEdit={setEditingPackage}
              />
            )}

            {packages.map((pkg, index) => (
              <div
                key={`${pkg.name}-${index}`}
                className="flex items-center justify-between bg-slate-50/50 border border-slate-100 rounded-lg px-3 py-2"
              >
                <span className="text-sm text-slate-700">
                  <span className="font-bold">{pkg.name}</span>
                  <span className="text-slate-400">
                    {" "}
                    — ₹{pkg.discountPrice ?? pkg.basePrice} •{" "}
                    {pkg.durationMinutes} mins • {pkg.features.length} features
                    • {pkg.addons.length} addons
                  </span>
                </span>
                <button
                  type="button"
                  aria-label="Remove package"
                  onClick={() => {
                    setPackages(packages.filter((_, i) => i !== index));
                  }}
                  className="text-slate-400 hover:text-red-500"
                >
                  <X size={14} />
                </button>
              </div>
            ))}

            {editorOpen ? (
              <div className="border border-amber-200 bg-amber-50/30 rounded-xl p-4">
                <PackageEditor
                  key={editorKey}
                  withExtras
                  submitLabel="Add Package"
                  onSubmit={(draft) => {
                    setPackages([...packages, draft]);
                    setEditorOpen(false);
                    setEditorKey(editorKey + 1);
                  }}
                  onCancel={() => {
                    setEditorOpen(false);
                    setEditorKey(editorKey + 1);
                  }}
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setEditorOpen(true);
                }}
                className="w-full flex items-center justify-center gap-1.5 border border-dashed border-[#ff8f00] text-[#ff8f00] hover:bg-amber-50 font-bold py-2.5 rounded-xl text-sm transition"
              >
                <Plus size={14} />
                {packages.length === 0 ? "Add a package" : "Add another package"}
              </button>
            )}
        </div>

        {editorOpen && (
          <p className="text-xs font-medium text-amber-700">
            Click &quot;Add Package&quot; to keep the package you are filling,
            or Cancel to skip it.
          </p>
        )}

        {(createMutation.isError || updateMutation.isError) && (
          <ErrorText>
            {(createMutation.error ?? updateMutation.error)?.message}
          </ErrorText>
        )}

        <button
          type="submit"
          disabled={isPending || editorOpen}
          className="w-full bg-[#ff8f00] hover:bg-[#e68000] text-white font-bold py-2.5 rounded-xl text-sm transition disabled:opacity-50"
        >
          {buttonLabel}
        </button>
      </form>

      {/* Outside the form: the features/addons sections in this modal have
          their own buttons that must not submit the sub-category form. */}
      {isEdit && editingPackage && (
        <PackageFormModal
          subcategoryId={initialData.id}
          initialData={editingPackage}
          onClose={() => {
            setEditingPackage(null);
          }}
        />
      )}
    </AdminModal>
  );
};

/** Packages already saved under this sub-category (edit mode). */
const ExistingPackagesList = ({
  subcategoryId,
  onEdit,
}: {
  subcategoryId: string;
  onEdit: (pkg: PackageFormData) => void;
}) => {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery(
    rpc.services.packages.list.queryOptions({
      input: { page: 1, pageSize: 100, subCategory: { id: subcategoryId } },
    }),
  );

  const toggleMutation = useMutation(
    rpc.services.packages.update.mutationOptions({
      meta: { successMessage: "Status updated" },
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: rpc.services.packages.list.queryKey({ input: {} }),
        });
      },
    }),
  );

  if (isLoading) {
    return <p className="text-xs text-slate-400">Loading packages...</p>;
  }
  if (!data || data.items.length === 0) {
    return <p className="text-xs text-slate-400">No packages yet.</p>;
  }

  return (
    <div className="space-y-1.5">
      {data.items.map((pkg) => (
        <div
          key={pkg.id}
          className="flex items-center justify-between gap-2 bg-white border border-slate-200 rounded-lg px-3 py-2"
        >
          <span className="text-sm text-slate-700 min-w-0 truncate">
            <span className="font-bold">{pkg.name}</span>
            <span className="text-slate-400">
              {" "}
              — ₹{pkg.discountPrice ?? pkg.basePrice} • {pkg.durationMinutes}{" "}
              mins
            </span>
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={toggleMutation.isPending}
              onClick={() => {
                toggleMutation.mutate({ id: pkg.id, isActive: !pkg.isActive });
              }}
              className={`text-[9px] font-extrabold px-2.5 py-1 rounded uppercase tracking-wide border transition-all ${
                pkg.isActive
                  ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                  : "bg-slate-50 text-slate-400 border-slate-200"
              }`}
            >
              {pkg.isActive ? "Active" : "Inactive"}
            </button>
            <button
              type="button"
              aria-label={`Edit ${pkg.name}`}
              onClick={() => {
                onEdit(pkg);
              }}
              className="text-slate-400 hover:text-[#ff8f00] hover:bg-amber-50 p-1.5 rounded-lg transition-colors"
            >
              <Edit2 size={13} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default AddSubcategoryModal;
