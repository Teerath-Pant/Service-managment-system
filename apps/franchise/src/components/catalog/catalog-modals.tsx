import type { ServiceCategoryOutput } from "@repo/schemas/service-category";
import type { ServicePackageOutput } from "@repo/schemas/service-package";
import type { ServiceSubCategoryOutput } from "@repo/schemas/service-sub-category";
import { rpc } from "@shared/lib/rpc";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, Loader2 } from "lucide-react";
import { useState } from "react";
import { FranchiseModal } from "@/components/shared/franchise-modal";
import { ImageUploadField } from "@/components/shared/image-upload-field";

const fieldClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 placeholder-slate-400 focus:border-[#2B49F8] focus:outline-none";
const labelClass =
  "block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1";

export function CategoryFormModal({
  initialData,
  onClose,
}: {
  initialData?: ServiceCategoryOutput;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const isEdit = initialData !== undefined;

  const [name, setName] = useState(initialData?.name ?? "");
  const [icon, setIcon] = useState(initialData?.icon ?? "");
  const [sortOrder, setSortOrder] = useState(
    String(initialData?.sortOrder ?? 0),
  );
  const [isActive, setIsActive] = useState(initialData?.isActive ?? true);
  const [isFeatured, setIsFeatured] = useState(
    initialData?.isFeatured ?? false,
  );
  const [imageValue, setImageValue] = useState<string | null | undefined>();
  const [formError, setFormError] = useState<string | null>(null);

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: rpc.services.key() });
    await queryClient.invalidateQueries({
      queryKey: rpc.franchiseServices.key(),
    });
    onClose();
  };

  const createMutation = useMutation(
    rpc.services.categories.create.mutationOptions({
      meta: { successMessage: "Category created" },
      onSuccess: refresh,
      onError: (err) => {
        setFormError(err.message);
      },
    }),
  );

  const updateMutation = useMutation(
    rpc.services.categories.update.mutationOptions({
      meta: { successMessage: "Category updated" },
      onSuccess: refresh,
      onError: (err) => {
        setFormError(err.message);
      },
    }),
  );

  const isPending = createMutation.isPending || updateMutation.isPending;

  const handleSubmit = (e: React.SyntheticEvent) => {
    e.preventDefault();
    setFormError(null);
    const trimmedName = name.trim();
    if (trimmedName.length < 2) {
      setFormError("Category name must be at least 2 characters.");
      return;
    }

    const parsedOrder = Number.parseInt(sortOrder, 10);
    const safeOrder = Number.isNaN(parsedOrder) ? 0 : parsedOrder;
    const cleanIcon = icon.trim() === "" ? null : icon.trim();

    if (isEdit) {
      updateMutation.mutate({
        id: initialData.id,
        name: trimmedName,
        icon: cleanIcon,
        sortOrder: safeOrder,
        isActive,
        isFeatured,
        ...(imageValue === undefined ? {} : { image: imageValue }),
      });
    } else {
      createMutation.mutate({
        name: trimmedName,
        icon: cleanIcon,
        image: imageValue ?? null,
        sortOrder: safeOrder,
        isActive,
        isFeatured,
      });
    }
  };

  return (
    <FranchiseModal
      title={isEdit ? "Edit Franchise Category" : "Add Franchise Category"}
      subtitle="Visible to customers browsing inside your franchise pincodes."
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="cat-name" className={labelClass}>
            Name
          </label>
          <input
            id="cat-name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
            }}
            placeholder="e.g. Solar Maintenance"
            className={fieldClass}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="cat-icon" className={labelClass}>
              Icon (optional)
            </label>
            <input
              id="cat-icon"
              value={icon}
              onChange={(e) => {
                setIcon(e.target.value);
              }}
              placeholder="Emoji or short key"
              className={fieldClass}
            />
          </div>
          <div>
            <label htmlFor="cat-order" className={labelClass}>
              Sort Order
            </label>
            <input
              id="cat-order"
              type="number"
              value={sortOrder}
              onChange={(e) => {
                setSortOrder(e.target.value);
              }}
              className={fieldClass}
            />
          </div>
        </div>

        <ImageUploadField
          label="Category Image"
          existingUrl={initialData?.image ?? null}
          onChange={setImageValue}
        />

        <div className="flex flex-wrap gap-5 pt-1">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => {
                setIsActive(e.target.checked);
              }}
              className="h-4 w-4 rounded border-slate-300 accent-[#2B49F8]"
            />
            Active
          </label>
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => {
                setIsFeatured(e.target.checked);
              }}
              className="h-4 w-4 rounded border-slate-300 accent-[#2B49F8]"
            />
            Featured on Home
          </label>
        </div>

        {formError !== null && (
          <p className="flex items-center gap-1.5 rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600">
            <AlertCircle size={14} />
            {formError}
          </p>
        )}

        <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2B49F8] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#1E37D4] disabled:opacity-50"
          >
            {isPending && <Loader2 size={13} className="animate-spin" />}
            <span>{isEdit ? "Save Changes" : "Create Category"}</span>
          </button>
        </div>
      </form>
    </FranchiseModal>
  );
}

export function SubCategoryFormModal({
  categories,
  initialData,
  onClose,
}: {
  categories: ServiceCategoryOutput[];
  initialData?: ServiceSubCategoryOutput;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const isEdit = initialData !== undefined;

  const [categoryId, setCategoryId] = useState(
    initialData?.categoryId ?? categories[0]?.id ?? "",
  );
  const [name, setName] = useState(initialData?.name ?? "");
  const [description, setDescription] = useState(
    initialData?.description ?? "",
  );
  const [isActive, setIsActive] = useState(initialData?.isActive ?? true);
  const [imageValue, setImageValue] = useState<string | null | undefined>();
  const [formError, setFormError] = useState<string | null>(null);

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: rpc.services.key() });
    await queryClient.invalidateQueries({
      queryKey: rpc.franchiseServices.key(),
    });
    onClose();
  };

  const createMutation = useMutation(
    rpc.services.subCategories.create.mutationOptions({
      meta: { successMessage: "Sub-category created" },
      onSuccess: refresh,
      onError: (err) => {
        setFormError(err.message);
      },
    }),
  );

  const updateMutation = useMutation(
    rpc.services.subCategories.update.mutationOptions({
      meta: { successMessage: "Sub-category updated" },
      onSuccess: refresh,
      onError: (err) => {
        setFormError(err.message);
      },
    }),
  );

  const isPending = createMutation.isPending || updateMutation.isPending;

  const handleSubmit = (e: React.SyntheticEvent) => {
    e.preventDefault();
    setFormError(null);
    const trimmedName = name.trim();
    if (categoryId === "") {
      setFormError("Please select a parent category.");
      return;
    }
    if (trimmedName.length < 2) {
      setFormError("Sub-category name must be at least 2 characters.");
      return;
    }

    const cleanDescription =
      description.trim() === "" ? null : description.trim();

    if (isEdit) {
      updateMutation.mutate({
        id: initialData.id,
        categoryId,
        name: trimmedName,
        description: cleanDescription,
        isActive,
        ...(imageValue === undefined ? {} : { image: imageValue }),
      });
    } else {
      createMutation.mutate({
        categoryId,
        name: trimmedName,
        description: cleanDescription,
        image: imageValue ?? null,
        isActive,
      });
    }
  };

  return (
    <FranchiseModal
      title={isEdit ? "Edit Sub-Category" : "Add Franchise Sub-Category"}
      subtitle="Can be created under global categories or your own categories."
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="sub-cat-parent" className={labelClass}>
            Parent Category
          </label>
          <select
            id="sub-cat-parent"
            value={categoryId}
            onChange={(e) => {
              setCategoryId(e.target.value);
            }}
            className={fieldClass}
          >
            <option value="" disabled>
              Select category...
            </option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="sub-cat-name" className={labelClass}>
            Name
          </label>
          <input
            id="sub-cat-name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
            }}
            placeholder="e.g. Solar Panel Cleaning"
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="sub-cat-desc" className={labelClass}>
            Description (optional)
          </label>
          <textarea
            id="sub-cat-desc"
            rows={2}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
            }}
            className={fieldClass}
          />
        </div>

        <ImageUploadField
          label="Sub-Category Image"
          existingUrl={initialData?.image ?? null}
          onChange={setImageValue}
        />

        <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => {
              setIsActive(e.target.checked);
            }}
            className="h-4 w-4 rounded border-slate-300 accent-[#2B49F8]"
          />
          Active
        </label>

        {formError !== null && (
          <p className="flex items-center gap-1.5 rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600">
            <AlertCircle size={14} />
            {formError}
          </p>
        )}

        <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2B49F8] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#1E37D4] disabled:opacity-50"
          >
            {isPending && <Loader2 size={13} className="animate-spin" />}
            <span>{isEdit ? "Save Changes" : "Create Sub-Category"}</span>
          </button>
        </div>
      </form>
    </FranchiseModal>
  );
}

export function PackageFormModal({
  subCategories,
  initialData,
  onClose,
}: {
  subCategories: ServiceSubCategoryOutput[];
  initialData?: ServicePackageOutput;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const isEdit = initialData !== undefined;

  const [subcategoryId, setSubcategoryId] = useState(
    initialData?.subcategoryId ?? subCategories[0]?.id ?? "",
  );
  const [name, setName] = useState(initialData?.name ?? "");
  const [description, setDescription] = useState(
    initialData?.description ?? "",
  );
  const [durationMinutes, setDurationMinutes] = useState(
    String(initialData?.durationMinutes ?? 60),
  );
  const [basePrice, setBasePrice] = useState(initialData?.basePrice ?? "");
  const [discountPrice, setDiscountPrice] = useState(
    initialData?.discountPrice ?? "",
  );
  const [taxPercentage, setTaxPercentage] = useState(
    initialData?.taxPercentage ?? "18",
  );
  const [isActive, setIsActive] = useState(initialData?.isActive ?? true);
  const [isFeatured, setIsFeatured] = useState(
    initialData?.isFeatured ?? false,
  );
  const [imageValue, setImageValue] = useState<string | null | undefined>();
  const [formError, setFormError] = useState<string | null>(null);

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: rpc.services.key() });
    await queryClient.invalidateQueries({
      queryKey: rpc.franchiseServices.key(),
    });
    onClose();
  };

  const createMutation = useMutation(
    rpc.services.packages.create.mutationOptions({
      meta: { successMessage: "Package created" },
      onSuccess: refresh,
      onError: (err) => {
        setFormError(err.message);
      },
    }),
  );

  const updateMutation = useMutation(
    rpc.services.packages.update.mutationOptions({
      meta: { successMessage: "Package updated" },
      onSuccess: refresh,
      onError: (err) => {
        setFormError(err.message);
      },
    }),
  );

  const isPending = createMutation.isPending || updateMutation.isPending;

  const handleSubmit = (e: React.SyntheticEvent) => {
    e.preventDefault();
    setFormError(null);

    if (subcategoryId === "") {
      setFormError("Please select a sub-category.");
      return;
    }
    if (name.trim().length < 2) {
      setFormError("Package name must be at least 2 characters.");
      return;
    }

    const duration = Number.parseInt(durationMinutes, 10);
    if (Number.isNaN(duration) || duration <= 0) {
      setFormError("Duration must be a positive number of minutes.");
      return;
    }

    const base = basePrice.trim();
    const tax = taxPercentage.trim();
    if (!/^\d{1,9}(?:\.\d{1,2})?$/u.test(base) || Number(base) <= 0) {
      setFormError("Enter a valid base price.");
      return;
    }
    if (!/^\d{1,3}(?:\.\d{1,2})?$/u.test(tax)) {
      setFormError("Enter a valid tax percentage (e.g. 18).");
      return;
    }

    const disc = discountPrice.trim();
    if (
      disc !== "" &&
      (!/^\d{1,9}(?:\.\d{1,2})?$/u.test(disc) || Number(disc) > Number(base))
    ) {
      setFormError("Discount price cannot exceed base price.");
      return;
    }

    const cleanDescription =
      description.trim() === "" ? null : description.trim();

    if (isEdit) {
      updateMutation.mutate({
        id: initialData.id,
        subcategoryId,
        name: name.trim(),
        description: cleanDescription,
        durationMinutes: duration,
        basePrice: base,
        discountPrice: disc === "" ? null : disc,
        taxPercentage: tax,
        isActive,
        isFeatured,
        ...(imageValue === undefined ? {} : { image: imageValue }),
      });
    } else {
      createMutation.mutate({
        subcategoryId,
        name: name.trim(),
        description: cleanDescription,
        image: imageValue ?? null,
        durationMinutes: duration,
        basePrice: base,
        discountPrice: disc === "" ? null : disc,
        taxPercentage: tax,
        isActive,
        isFeatured,
      });
    }
  };

  return (
    <FranchiseModal
      title={isEdit ? "Edit Franchise Package" : "Add Franchise Package"}
      subtitle="Franchise-exclusive packages are visible and bookable inside your service area."
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="pkg-sub" className={labelClass}>
            Sub-Category
          </label>
          <select
            id="pkg-sub"
            value={subcategoryId}
            onChange={(e) => {
              setSubcategoryId(e.target.value);
            }}
            className={fieldClass}
          >
            <option value="" disabled>
              Select sub-category...
            </option>
            {subCategories.map((sub) => (
              <option key={sub.id} value={sub.id}>
                {sub.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="pkg-name" className={labelClass}>
            Package Name
          </label>
          <input
            id="pkg-name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
            }}
            placeholder="e.g. Rooftop 4kW Solar Wash"
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="pkg-desc" className={labelClass}>
            Description (optional)
          </label>
          <textarea
            id="pkg-desc"
            rows={2}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
            }}
            className={fieldClass}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="pkg-base" className={labelClass}>
              Base Price (₹)
            </label>
            <input
              id="pkg-base"
              inputMode="decimal"
              value={basePrice}
              onChange={(e) => {
                setBasePrice(e.target.value);
              }}
              placeholder="999"
              className={fieldClass}
            />
          </div>
          <div>
            <label htmlFor="pkg-disc" className={labelClass}>
              Offer Price (₹ opt.)
            </label>
            <input
              id="pkg-disc"
              inputMode="decimal"
              value={discountPrice}
              onChange={(e) => {
                setDiscountPrice(e.target.value);
              }}
              placeholder="799"
              className={fieldClass}
            />
          </div>
          <div>
            <label htmlFor="pkg-duration" className={labelClass}>
              Duration (mins)
            </label>
            <input
              id="pkg-duration"
              type="number"
              value={durationMinutes}
              onChange={(e) => {
                setDurationMinutes(e.target.value);
              }}
              className={fieldClass}
            />
          </div>
          <div>
            <label htmlFor="pkg-tax" className={labelClass}>
              Tax (%)
            </label>
            <input
              id="pkg-tax"
              inputMode="decimal"
              value={taxPercentage}
              onChange={(e) => {
                setTaxPercentage(e.target.value);
              }}
              className={fieldClass}
            />
          </div>
        </div>

        <ImageUploadField
          label="Package Image"
          existingUrl={initialData?.image ?? null}
          onChange={setImageValue}
        />

        <div className="flex flex-wrap gap-5 pt-1">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => {
                setIsActive(e.target.checked);
              }}
              className="h-4 w-4 rounded border-slate-300 accent-[#2B49F8]"
            />
            Active
          </label>
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => {
                setIsFeatured(e.target.checked);
              }}
              className="h-4 w-4 rounded border-slate-300 accent-[#2B49F8]"
            />
            Featured
          </label>
        </div>

        {formError !== null && (
          <p className="flex items-center gap-1.5 rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600">
            <AlertCircle size={14} />
            {formError}
          </p>
        )}

        <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2B49F8] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#1E37D4] disabled:opacity-50"
          >
            {isPending && <Loader2 size={13} className="animate-spin" />}
            <span>{isEdit ? "Save Package" : "Create Package"}</span>
          </button>
        </div>
      </form>
    </FranchiseModal>
  );
}
