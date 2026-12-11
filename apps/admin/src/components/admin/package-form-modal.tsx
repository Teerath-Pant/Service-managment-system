import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { z } from "zod";
import AdminModal from "@/components/admin/shared/admin-modal";
import { inputClass, ErrorText } from "@/components/admin/add-category-modal";
import ImageUploadField from "@/components/admin/shared/image-upload-field";
import PackageFeaturesSection from "@/components/admin/package-features-section";
import PackageAddonsSection from "@/components/admin/package-addons-section";
import { ListPlus, PackagePlus, Plus, X } from "lucide-react";

const PRICE_REGEX = /^\d+(?<decimals>\.\d{1,2})?$/u;

const packageSchema = z.object({
  name: z.string().min(2, "Name is required").max(150),
  description: z.string().max(1000).optional(),
  durationMinutes: z
    .number()
    .int()
    .min(1, "Duration must be at least 1 minute"),
  // Price is required and must be above 0: customers see it in the price list.
  basePrice: z
    .string()
    .min(1, "Price is required")
    .refine(
      (v) => PRICE_REGEX.test(v) && Number(v) > 0,
      "Enter a price greater than 0",
    ),
  discountPrice: z
    .string()
    .refine(
      (v) => v === "" || (PRICE_REGEX.test(v) && Number(v) >= 0),
      "Enter a valid discount price",
    ),
  taxPercentage: z
    .string()
    .refine(
      (v) => PRICE_REGEX.test(v) && Number(v) >= 0,
      "Enter a valid GST %",
    ),
  isActive: z.boolean(),
});

export interface PackageFormData {
  id: string;
  subcategoryId: string;
  name: string;
  description: string | null;
  durationMinutes: number;
  basePrice: string;
  discountPrice: string | null;
  taxPercentage: string;
  isActive: boolean;
  image: string | null;
}

interface DraftFeature {
  title: string;
  displayOrder: number;
}

interface DraftAddon {
  name: string;
  price: string;
}

/** A validated package from the editor, not saved yet. */
export interface PackageDraft {
  name: string;
  description: string | null;
  durationMinutes: number;
  basePrice: string;
  discountPrice: string | null;
  taxPercentage: string;
  isActive: boolean;
  /** undefined = image left unchanged (edit), null = no image / removed. */
  image: string | null | undefined;
  features: DraftFeature[];
  addons: DraftAddon[];
}

/** Creates a package and then its features and addons. */
export const createPackageWithExtras = async (
  subcategoryId: string,
  { features, addons, image, ...fields }: PackageDraft,
) => {
  const created = await rpc.services.packages.create.call({
    subcategoryId,
    ...fields,
    image: image ?? null,
  });
  await Promise.all([
    ...features.map(
      async (feature) =>
        await rpc.services.packages.features.create.call({
          packageId: created.id,
          ...feature,
        }),
    ),
    ...addons.map(
      async (addon) =>
        await rpc.services.packages.addons.create.call({
          packageId: created.id,
          ...addon,
          isActive: true,
        }),
    ),
  ]);
  return created;
};

interface PackageFormModalProps {
  subcategoryId: string;
  initialData?: PackageFormData;
  onClose: () => void;
}

const PackageFormModal = ({
  subcategoryId,
  initialData,
  onClose,
}: PackageFormModalProps) => {
  const queryClient = useQueryClient();
  const isEdit = !!initialData;

  const invalidate = async () => {
    await queryClient.invalidateQueries({
      queryKey: rpc.services.packages.list.queryKey({ input: {} }),
    });
  };

  const createMutation = useMutation({
    mutationFn: async (draft: PackageDraft) =>
      await createPackageWithExtras(subcategoryId, draft),
    meta: { successMessage: "Package created!" },
    onSuccess: async () => {
      await invalidate();
      onClose();
    },
  });

  const updateMutation = useMutation(
    rpc.services.packages.update.mutationOptions({
      meta: { successMessage: "Package updated!" },
      onSuccess: async () => {
        await invalidate();
        onClose();
      },
    }),
  );

  const isPending = createMutation.isPending || updateMutation.isPending;

  const handleSubmit = (draft: PackageDraft) => {
    if (isEdit) {
      const { features: _f, addons: _a, image, ...fields } = draft;
      updateMutation.mutate({
        id: initialData.id,
        ...fields,
        ...(image === undefined ? {} : { image }),
      });
    } else {
      createMutation.mutate(draft);
    }
  };

  let submitLabel = "Create Package";
  if (isPending) {
    submitLabel = "Saving...";
  } else if (isEdit) {
    submitLabel = "Update Package";
  }

  return (
    <AdminModal
      title={isEdit ? "Edit Package" : "Add Package"}
      onClose={onClose}
    >
      <PackageEditor
        initialData={initialData}
        withExtras={!isEdit}
        submitLabel={submitLabel}
        isPending={isPending}
        error={(createMutation.error ?? updateMutation.error)?.message}
        onSubmit={handleSubmit}
      />

      {/* Edit mode: existing features/addons save on their own */}
      {isEdit && (
        <>
          <PackageFeaturesSection packageId={initialData.id} />
          <PackageAddonsSection packageId={initialData.id} />
        </>
      )}
    </AdminModal>
  );
};

interface PackageEditorProps {
  initialData?: PackageFormData;
  /** Show the draft features/addons lists (new packages only). */
  withExtras: boolean;
  submitLabel: string;
  isPending?: boolean;
  error?: string;
  onSubmit: (draft: PackageDraft) => void;
  onCancel?: () => void;
}

/**
 * Package fields without a <form> element, so it can also sit inside the
 * sub-category form. Enter in an input submits this editor only.
 */
export const PackageEditor = ({
  initialData,
  withExtras,
  submitLabel,
  isPending = false,
  error,
  onSubmit,
  onCancel,
}: PackageEditorProps) => {
  const [imageValue, setImageValue] = useState<string | null | undefined>();
  const [name, setName] = useState(initialData?.name ?? "");
  const [description, setDescription] = useState(
    initialData?.description ?? "",
  );
  const [durationMinutes, setDurationMinutes] = useState(
    initialData?.durationMinutes ?? 30,
  );
  const [basePrice, setBasePrice] = useState(initialData?.basePrice ?? "");
  const [discountPrice, setDiscountPrice] = useState(
    initialData?.discountPrice ?? "",
  );
  const [taxPercentage, setTaxPercentage] = useState(
    initialData?.taxPercentage ?? "0",
  );
  const [isActive, setIsActive] = useState(initialData?.isActive ?? true);
  const [features, setFeatures] = useState<DraftFeature[]>([]);
  const [addons, setAddons] = useState<DraftAddon[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = () => {
    setErrors({});
    const result = packageSchema.safeParse({
      name,
      description,
      durationMinutes,
      basePrice,
      discountPrice,
      taxPercentage,
      isActive,
    });
    if (!result.success) {
      const errObj: Record<string, string> = {};
      for (const issue of result.error.issues) {
        errObj[String(issue.path[0])] = issue.message;
      }
      setErrors(errObj);
      return;
    }

    onSubmit({
      name: result.data.name,
      description: result.data.description ?? null,
      durationMinutes: result.data.durationMinutes,
      basePrice: result.data.basePrice,
      discountPrice:
        result.data.discountPrice === "" ? null : result.data.discountPrice,
      taxPercentage: result.data.taxPercentage,
      isActive: result.data.isActive,
      image: imageValue,
      features,
      addons,
    });
  };

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="package-name" className={labelClass}>
          Package Name
        </label>
        <input
          id="package-name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
          }}
          onKeyDown={onEnter(submit)}
          className={inputClass(!!errors.name)}
        />
        {errors.name && <ErrorText>{errors.name}</ErrorText>}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="package-description" className={labelClass}>
          Description
        </label>
        <textarea
          id="package-description"
          rows={2}
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
          }}
          className={inputClass(false)}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label htmlFor="package-duration" className={labelClass}>
            Duration (mins)
          </label>
          <input
            id="package-duration"
            type="number"
            value={durationMinutes}
            onChange={(e) => {
              setDurationMinutes(Number(e.target.value));
            }}
            onKeyDown={onEnter(submit)}
            className={inputClass(!!errors.durationMinutes)}
          />
          {errors.durationMinutes && (
            <ErrorText>{errors.durationMinutes}</ErrorText>
          )}
        </div>
        <div className="space-y-1.5">
          <label htmlFor="package-base-price" className={labelClass}>
            Base Price <span className="text-red-500">*</span>
          </label>
          <input
            id="package-base-price"
            inputMode="decimal"
            placeholder="e.g. 499"
            value={basePrice}
            onChange={(e) => {
              setBasePrice(e.target.value);
            }}
            onKeyDown={onEnter(submit)}
            className={inputClass(!!errors.basePrice)}
          />
          {errors.basePrice && <ErrorText>{errors.basePrice}</ErrorText>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label htmlFor="package-discount-price" className={labelClass}>
            Discount Price (optional)
          </label>
          <input
            id="package-discount-price"
            value={discountPrice}
            onChange={(e) => {
              setDiscountPrice(e.target.value);
            }}
            onKeyDown={onEnter(submit)}
            className={inputClass(!!errors.discountPrice)}
          />
          {errors.discountPrice && (
            <ErrorText>{errors.discountPrice}</ErrorText>
          )}
        </div>
        <div className="space-y-1.5">
          <label htmlFor="package-tax-percentage" className={labelClass}>
            GST % (included in price)
          </label>
          <input
            id="package-tax-percentage"
            value={taxPercentage}
            onChange={(e) => {
              setTaxPercentage(e.target.value);
            }}
            onKeyDown={onEnter(submit)}
            className={inputClass(!!errors.taxPercentage)}
          />
          {errors.taxPercentage && (
            <ErrorText>{errors.taxPercentage}</ErrorText>
          )}
        </div>
      </div>

      <ImageUploadField
        label="Package Image"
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

      {withExtras && (
        <>
          <DraftFeaturesField items={features} onChange={setFeatures} />
          <DraftAddonsField items={addons} onChange={setAddons} />
        </>
      )}

      {error !== undefined && <ErrorText>{error}</ErrorText>}

      <div className="flex gap-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 border border-slate-200 text-slate-600 hover:bg-slate-50 font-bold py-2.5 rounded-xl text-sm transition"
          >
            Cancel
          </button>
        )}
        <button
          type="button"
          onClick={submit}
          disabled={isPending}
          className="flex-1 bg-[#ff8f00] hover:bg-[#e68000] text-white font-bold py-2.5 rounded-xl text-sm transition disabled:opacity-50"
        >
          {submitLabel}
        </button>
      </div>
    </div>
  );
};

const labelClass =
  "text-xs font-semibold text-slate-400 uppercase tracking-wider";
const sectionLabelClass =
  "text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5";
const smallInputClass =
  "text-sm font-medium bg-slate-50/50 px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#ff8f00]";
const addButtonClass =
  "flex items-center gap-1 bg-[#ff8f00] hover:bg-[#e68000] text-white font-bold px-4 rounded-xl text-sm transition";

// Enter runs the given action instead of submitting a surrounding form.
const onEnter =
  (action: () => void) => (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      action();
    }
  };

const DraftRow = ({
  children,
  onRemove,
}: {
  children: React.ReactNode;
  onRemove: () => void;
}) => (
  <div className="flex items-center justify-between bg-slate-50/50 border border-slate-100 rounded-lg px-3 py-2">
    <span className="text-sm text-slate-700">{children}</span>
    <button
      type="button"
      aria-label="Remove"
      onClick={onRemove}
      className="text-slate-400 hover:text-red-500"
    >
      <X size={14} />
    </button>
  </div>
);

const DraftFeaturesField = ({
  items,
  onChange,
}: {
  items: DraftFeature[];
  onChange: (items: DraftFeature[]) => void;
}) => {
  const [title, setTitle] = useState("");
  const [displayOrder, setDisplayOrder] = useState(items.length);
  const [error, setError] = useState("");

  const add = () => {
    if (!title.trim()) {
      setError("Title is required");
      return;
    }
    setError("");
    onChange([...items, { title: title.trim(), displayOrder }]);
    setTitle("");
    setDisplayOrder(displayOrder + 1);
  };

  return (
    <div className="space-y-2 border-t border-slate-100 pt-4">
      <p className={sectionLabelClass}>
        <ListPlus size={14} className="text-[#ff8f00]" /> Features (optional)
      </p>
      <div className="flex gap-2">
        <input
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
          }}
          onKeyDown={onEnter(add)}
          placeholder="Feature title"
          className={`flex-1 min-w-0 ${smallInputClass}`}
        />
        <input
          type="number"
          value={displayOrder}
          onChange={(e) => {
            setDisplayOrder(Number(e.target.value));
          }}
          onKeyDown={onEnter(add)}
          placeholder="Order"
          aria-label="Display order"
          className={`w-20 ${smallInputClass}`}
        />
        <button
          type="button"
          aria-label="Add feature"
          onClick={add}
          className={addButtonClass}
        >
          <Plus size={14} />
        </button>
      </div>
      {error && <ErrorText>{error}</ErrorText>}
      {items
        .map((item, index) => ({ item, index }))
        .toSorted((a, b) => a.item.displayOrder - b.item.displayOrder)
        .map(({ item, index }) => (
          <DraftRow
            key={`${item.title}-${index}`}
            onRemove={() => {
              onChange(items.filter((_, i) => i !== index));
            }}
          >
            <span className="text-slate-400 font-mono mr-2">
              #{item.displayOrder}
            </span>
            {item.title}
          </DraftRow>
        ))}
    </div>
  );
};

const DraftAddonsField = ({
  items,
  onChange,
}: {
  items: DraftAddon[];
  onChange: (items: DraftAddon[]) => void;
}) => {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [error, setError] = useState("");

  const add = () => {
    if (!name.trim()) {
      setError("Name is required");
      return;
    }
    if (!PRICE_REGEX.test(price)) {
      setError("Enter a valid non-negative price");
      return;
    }
    setError("");
    onChange([...items, { name: name.trim(), price }]);
    setName("");
    setPrice("");
  };

  return (
    <div className="space-y-2 border-t border-slate-100 pt-4">
      <p className={sectionLabelClass}>
        <PackagePlus size={14} className="text-[#ff8f00]" /> Addons (optional)
      </p>
      <div className="flex gap-2">
        <input
          value={name}
          onChange={(e) => {
            setName(e.target.value);
          }}
          onKeyDown={onEnter(add)}
          placeholder="Addon name"
          className={`flex-1 min-w-0 ${smallInputClass}`}
        />
        <input
          value={price}
          onChange={(e) => {
            setPrice(e.target.value);
          }}
          onKeyDown={onEnter(add)}
          placeholder="Price"
          className={`w-24 ${smallInputClass}`}
        />
        <button
          type="button"
          aria-label="Add addon"
          onClick={add}
          className={addButtonClass}
        >
          <Plus size={14} />
        </button>
      </div>
      {error && <ErrorText>{error}</ErrorText>}
      {items.map((item, index) => (
        <DraftRow
          key={`${item.name}-${index}`}
          onRemove={() => {
            onChange(items.filter((_, i) => i !== index));
          }}
        >
          {item.name} <span className="text-slate-400">— ₹{item.price}</span>
        </DraftRow>
      ))}
    </div>
  );
};

export default PackageFormModal;
