import { useState } from "react";
import type { FormEventHandler } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { z } from "zod";
import AdminModal from "@/components/admin/shared/admin-modal";
import ImageUploadField from "@/components/admin/shared/image-upload-field";
import { inputClass, ErrorText } from "@/components/admin/add-category-modal";
import { IndianRupee } from "lucide-react";

type CreateSubInput = Parameters<
  typeof rpc.services.subCategories.create.call
>[0];
type UpdateSubInput = Parameters<
  typeof rpc.services.subCategories.update.call
>[0];

const PRICE_REGEX = /^\d+(?<decimals>\.\d{1,2})?$/u;

const subCategorySchema = z
  .object({
    name: z.string().min(2, "Name is required").max(100),
    description: z.string().max(500).optional(),
    isActive: z.boolean(),
    durationMinutes: z
      .number()
      .int()
      .min(1, "Duration must be at least 1 minute"),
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
  })
  .refine(
    (v) => v.discountPrice === "" || Number(v.discountPrice) < Number(v.basePrice),
    { path: ["discountPrice"], message: "Must be less than the base price" },
  );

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

interface Pricing {
  durationMinutes: number;
  basePrice: string;
  discountPrice: string;
  taxPercentage: string;
}

const EMPTY_PRICING: Pricing = {
  durationMinutes: 30,
  basePrice: "",
  discountPrice: "",
  taxPercentage: "18",
};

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

  // The price of a sub-category lives in one package behind the scenes: the
  // customer picks it when sending a request. In edit mode the first package
  // is loaded and its price fields are filled in.
  const existingQuery = useQuery({
    ...rpc.services.packages.list.queryOptions({
      input: {
        page: 1,
        pageSize: 100,
        subCategory: { id: initialData?.id ?? "" },
      },
    }),
    enabled: isEdit,
  });
  const existing = existingQuery.data?.items[0];
  const extraPackages = Math.max(
    (existingQuery.data?.items.length ?? 0) - 1,
    0,
  );

  const [edits, setEdits] = useState<Partial<Pricing>>({});
  const saved: Pricing = existing
    ? {
        durationMinutes: existing.durationMinutes,
        basePrice: existing.basePrice,
        discountPrice: existing.discountPrice ?? "",
        taxPercentage: existing.taxPercentage,
      }
    : EMPTY_PRICING;
  const pricing: Pricing = { ...saved, ...edits };
  const setField = <K extends keyof Pricing>(key: K, value: Pricing[K]) => {
    setEdits((current) => ({ ...current, [key]: value }));
  };

  // Kept after a partial failure so a retry does not create things twice.
  const [savedSubId, setSavedSubId] = useState<string | null>(null);
  const [priceSaved, setPriceSaved] = useState(false);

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

  const createMutation = useMutation({
    mutationFn: async ({
      sub,
      price,
    }: {
      sub: CreateSubInput;
      price: PriceFields;
    }) => {
      let subId = savedSubId;
      if (subId === null) {
        const created = await rpc.services.subCategories.create.call(sub);
        subId = created.id;
        setSavedSubId(subId);
      }
      if (!priceSaved) {
        await rpc.services.packages.create.call({
          subcategoryId: subId,
          name: sub.name,
          description: sub.description ?? null,
          isActive: true,
          image: null,
          ...price,
        });
        setPriceSaved(true);
      }
    },
    meta: { successMessage: "Sub-category created!" },
    onSuccess: async () => {
      await invalidate();
      onClose();
    },
    onError: invalidate,
  });

  const updateMutation = useMutation({
    mutationFn: async ({
      sub,
      price,
    }: {
      sub: UpdateSubInput;
      price: PriceFields;
    }) => {
      await rpc.services.subCategories.update.call(sub);
      if (priceSaved) {
        return;
      }
      await (existing
        ? rpc.services.packages.update.call({
            id: existing.id,
            // Follows the sub-category name while they were the same.
            ...(existing.name === initialData?.name && sub.name !== undefined
              ? { name: sub.name }
              : {}),
            ...price,
          })
        : rpc.services.packages.create.call({
            subcategoryId: sub.id,
            name: sub.name ?? initialData?.name ?? "",
            description: sub.description ?? null,
            isActive: true,
            image: null,
            ...price,
          }));
      setPriceSaved(true);
    },
    meta: { successMessage: "Sub-category updated!" },
    onSuccess: async () => {
      await invalidate();
      onClose();
    },
    onError: invalidate,
  });

  const isPending = createMutation.isPending || updateMutation.isPending;
  const isLoadingPrice = isEdit && existingQuery.isLoading;

  // eslint-disable-next-line typescript/no-deprecated
  const handleSubmit: FormEventHandler<HTMLFormElement> = (e) => {
    e.preventDefault();
    setErrors({});
    const result = subCategorySchema.safeParse({
      name,
      description,
      isActive,
      ...pricing,
    });
    if (!result.success) {
      const errObj: Record<string, string> = {};
      for (const issue of result.error.issues) {
        errObj[String(issue.path[0])] = issue.message;
      }
      setErrors(errObj);
      return;
    }

    const price: PriceFields = {
      durationMinutes: result.data.durationMinutes,
      basePrice: result.data.basePrice,
      discountPrice:
        result.data.discountPrice === "" ? null : result.data.discountPrice,
      taxPercentage: result.data.taxPercentage,
    };

    if (isEdit) {
      updateMutation.mutate({
        sub: {
          id: initialData.id,
          name: result.data.name,
          description: result.data.description ?? null,
          isActive: result.data.isActive,
          ...(imageValue === undefined ? {} : { image: imageValue }),
        },
        price,
      });
    } else {
      createMutation.mutate({
        sub: {
          categoryId,
          name: result.data.name,
          description: result.data.description ?? null,
          isActive: result.data.isActive,
          image: imageValue ?? null,
        },
        price,
      });
    }
  };

  let buttonLabel = isEdit ? "Update" : "Create";
  if (isPending) {
    buttonLabel = "Saving...";
  }

  return (
    <AdminModal
      title={isEdit ? "Edit Sub-Category" : "Add Sub-Category"}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="name" className={labelClass}>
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
          <label htmlFor="description" className={labelClass}>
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

        <div className="space-y-3 border-t border-slate-100 pt-4">
          <p className={`${labelClass} flex items-center gap-1.5`}>
            <IndianRupee size={14} className="text-[#ff8f00]" /> Pricing
          </p>

          {isLoadingPrice ? (
            <p className="text-xs text-slate-400">Loading price...</p>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="sub-duration" className={labelClass}>
                    Duration (mins)
                  </label>
                  <input
                    id="sub-duration"
                    type="number"
                    value={pricing.durationMinutes}
                    onChange={(e) => {
                      setField("durationMinutes", Number(e.target.value));
                    }}
                    className={inputClass(!!errors.durationMinutes)}
                  />
                  {errors.durationMinutes && (
                    <ErrorText>{errors.durationMinutes}</ErrorText>
                  )}
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="sub-base-price" className={labelClass}>
                    Base Price <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="sub-base-price"
                    inputMode="decimal"
                    placeholder="e.g. 499"
                    value={pricing.basePrice}
                    onChange={(e) => {
                      setField("basePrice", e.target.value);
                    }}
                    className={inputClass(!!errors.basePrice)}
                  />
                  {errors.basePrice && <ErrorText>{errors.basePrice}</ErrorText>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="sub-discount-price" className={labelClass}>
                    Discount Price (optional)
                  </label>
                  <input
                    id="sub-discount-price"
                    inputMode="decimal"
                    value={pricing.discountPrice}
                    onChange={(e) => {
                      setField("discountPrice", e.target.value);
                    }}
                    className={inputClass(!!errors.discountPrice)}
                  />
                  {errors.discountPrice && (
                    <ErrorText>{errors.discountPrice}</ErrorText>
                  )}
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="sub-gst" className={labelClass}>
                    GST % (included in price)
                  </label>
                  <input
                    id="sub-gst"
                    inputMode="decimal"
                    value={pricing.taxPercentage}
                    onChange={(e) => {
                      setField("taxPercentage", e.target.value);
                    }}
                    className={inputClass(!!errors.taxPercentage)}
                  />
                  {errors.taxPercentage && (
                    <ErrorText>{errors.taxPercentage}</ErrorText>
                  )}
                </div>
              </div>

              {extraPackages > 0 && (
                <p className="text-xs font-medium text-amber-700">
                  This sub-category has {extraPackages} more package
                  {extraPackages === 1 ? "" : "s"} from before. They are not
                  changed here.
                </p>
              )}
            </>
          )}
        </div>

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
          disabled={isPending || isLoadingPrice}
          className="w-full bg-[#ff8f00] hover:bg-[#e68000] text-white font-bold py-2.5 rounded-xl text-sm transition disabled:opacity-50"
        >
          {buttonLabel}
        </button>
      </form>
    </AdminModal>
  );
};

interface PriceFields {
  durationMinutes: number;
  basePrice: string;
  discountPrice: string | null;
  taxPercentage: string;
}

const labelClass =
  "text-xs font-semibold text-slate-400 uppercase tracking-wider";

export default AddSubcategoryModal;
