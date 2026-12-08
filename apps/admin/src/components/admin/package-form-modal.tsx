// import { useState } from "react";
// import type { FormEventHandler } from "react";
// import { useMutation, useQueryClient } from "@tanstack/react-query";
// import { rpc } from "@shared/lib/rpc";
// import { z } from "zod";
// import AdminModal from "@/components/admin/shared/admin-modal";
// import { inputClass, ErrorText } from "@/components/admin/add-category-modal";
// import ImageUploadField from "@/components/admin/shared/image-upload-field";

// const packageSchema = z.object({
//   name: z.string().min(2, "Name is required").max(150),
//   description: z.string().max(1000).optional(),
//   durationMinutes: z
//     .number()
//     .int()
//     .min(1, "Duration must be at least 1 minute"),
//   basePrice: z
//     .string()
//     .refine(
//       (v) => /^\d+(\.\d{1,2})?$/u.test(v) && Number(v) >= 0,
//       "Enter a valid price",
//     ),
//   discountPrice: z
//     .string()
//     .refine(
//       (v) => v === "" || (/^\d+(\.\d{1,2})?$/u.test(v) && Number(v) >= 0),
//       "Enter a valid discount price",
//     ),
//   taxPercentage: z
//     .string()
//     .refine(
//       (v) => /^\d+(\.\d{1,2})?$/u.test(v) && Number(v) >= 0,
//       "Enter a valid tax %",
//     ),
//   isActive: z.boolean(),
// });

// export interface PackageFormData {
//   id: string;
//   subcategoryId: string;
//   name: string;
//   description: string | null;
//   durationMinutes: number;
//   basePrice: string;
//   discountPrice: string | null;
//   taxPercentage: string;
//   isActive: boolean;
//   image: string | null;
// }

// interface PackageFormModalProps {
//   subcategoryId: string;
//   initialData?: PackageFormData;
//   onClose: () => void;
// }

// const PackageFormModal = ({
//   subcategoryId,
//   initialData,
//   onClose,
// }: PackageFormModalProps) => {
//   const queryClient = useQueryClient();
//   const isEdit = !!initialData;

//   const [imageValue, setImageValue] = useState<string | null | undefined>();

//   const [name, setName] = useState(initialData?.name ?? "");
//   const [description, setDescription] = useState(
//     initialData?.description ?? "",
//   );
//   const [durationMinutes, setDurationMinutes] = useState(
//     initialData?.durationMinutes ?? 30,
//   );
//   const [basePrice, setBasePrice] = useState(initialData?.basePrice ?? "");
//   const [discountPrice, setDiscountPrice] = useState(
//     initialData?.discountPrice ?? "",
//   );
//   const [taxPercentage, setTaxPercentage] = useState(
//     initialData?.taxPercentage ?? "0",
//   );
//   const [isActive, setIsActive] = useState(initialData?.isActive ?? true);
//   const [errors, setErrors] = useState<Record<string, string>>({});

//   const invalidate = async () => {
//     await queryClient.invalidateQueries({
//       queryKey: rpc.services.packages.list.queryKey({ input: {} }),
//     });
//   };

//   const createMutation = useMutation(
//     rpc.services.packages.create.mutationOptions({
//       meta: { successMessage: "Package created!" },
//       onSuccess: async () => {
//         await invalidate();
//         onClose();
//       },
//     }),
//   );

//   const updateMutation = useMutation(
//     rpc.services.packages.update.mutationOptions({
//       meta: { successMessage: "Package updated!" },
//       onSuccess: async () => {
//         await invalidate();
//         onClose();
//       },
//     }),
//   );

//   const isPending = createMutation.isPending || updateMutation.isPending;

//   // eslint-disable-next-line typescript/no-deprecated
//   const handleSubmit: FormEventHandler<HTMLFormElement> = (e) => {
//     e.preventDefault();
//     setErrors({});
//     const result = packageSchema.safeParse({
//       name,
//       description,
//       durationMinutes,
//       basePrice,
//       discountPrice,
//       taxPercentage,
//       isActive,
//     });
//     if (!result.success) {
//       const errObj: Record<string, string> = {};
//       for(const issue of result.error.issues){
//         errObj[String(issue.path[0])] = issue.message;
//       };
//       setErrors(errObj);
//       return;
//     }

//     const basePayload = {
//       name: result.data.name,
//       description: result.data.description ?? null,
//       durationMinutes: result.data.durationMinutes,
//       basePrice: result.data.basePrice,
//       discountPrice:
//         result.data.discountPrice === "" ? null : result.data.discountPrice,
//       taxPercentage: result.data.taxPercentage,
//       isActive: result.data.isActive,
//     };

//     if (isEdit) {
//       updateMutation.mutate({
//         id: initialData.id,
//         ...basePayload,
//         ...(imageValue === undefined ? {} : { image: imageValue }),
//       });
//     } else {
//       createMutation.mutate({
//         subcategoryId,
//         ...basePayload,
//         image: imageValue ?? null,
//       });
//     }
//   };

//   let buttonLabel = "Create Package";
// if (isPending) {
//   buttonLabel = "Saving...";
// } else if (isEdit) {
//   buttonLabel = "Update Package";
// }

//   return (
//     <AdminModal
//       title={isEdit ? "Edit Package" : "Add Package"}
//       onClose={onClose}
//     >
//       <form onSubmit={handleSubmit} className="space-y-4">
//         <div className="space-y-1.5">
//           <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
//             Name
//           </label>
//           <input
//             value={name}
//             onChange={(e) => {
//               setName(e.target.value);
//             }}
//             className={inputClass(!!errors.name)}
//           />
//           {errors.name && <ErrorText>{errors.name}</ErrorText>}
//         </div>

//         <div className="space-y-1.5">
//           <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
//             Description
//           </label>
//           <textarea
//             rows={2}
//             value={description}
//             onChange={(e) => {
//               setDescription(e.target.value);
//             }}
//             className={inputClass(false)}
//           />
//         </div>

//         <div className="grid grid-cols-2 gap-3">
//           <div className="space-y-1.5">
//             <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
//               Duration (mins)
//             </label>
//             <input
//               type="number"
//               value={durationMinutes}
//               onChange={(e) => {
//                 setDurationMinutes(Number(e.target.value));
//               }}
//               className={inputClass(!!errors.durationMinutes)}
//             />
//             {errors.durationMinutes && (
//               <ErrorText>{errors.durationMinutes}</ErrorText>
//             )}
//           </div>
//           <div className="space-y-1.5">
//             <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
//               Base Price
//             </label>
//             <input
//               value={basePrice}
//               onChange={(e) => {
//                 setBasePrice(e.target.value);
//               }}
//               className={inputClass(!!errors.basePrice)}
//             />
//             {errors.basePrice && <ErrorText>{errors.basePrice}</ErrorText>}
//           </div>
//         </div>

//         <div className="grid grid-cols-2 gap-3">
//           <div className="space-y-1.5">
//             <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
//               Discount Price (optional)
//             </label>
//             <input
//               value={discountPrice}
//               onChange={(e) => {
//                 setDiscountPrice(e.target.value);
//               }}
//               className={inputClass(!!errors.discountPrice)}
//             />
//             {errors.discountPrice && (
//               <ErrorText>{errors.discountPrice}</ErrorText>
//             )}
//           </div>
//           <div className="space-y-1.5">
//             <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
//               Tax %
//             </label>
//             <input
//               value={taxPercentage}
//               onChange={(e) => {
//                 setTaxPercentage(e.target.value);
//               }}
//               className={inputClass(!!errors.taxPercentage)}
//             />
//             {errors.taxPercentage && (
//               <ErrorText>{errors.taxPercentage}</ErrorText>
//             )}
//           </div>
//         </div>
//         <ImageUploadField
//           label="Package Image"
//           existingUrl={initialData?.image ?? null}
//           onChange={setImageValue}
//         />
//         <label className="flex items-center gap-2 text-sm font-semibold text-slate-600">
//           <input
//             type="checkbox"
//             checked={isActive}
//             onChange={(e) => {
//               setIsActive(e.target.checked);
//             }}
//           />
//           Active
//         </label>

//         {(createMutation.isError || updateMutation.isError) && (
//           <ErrorText>
//             {(createMutation.error ?? updateMutation.error)?.message}
//           </ErrorText>
//         )}

//         <button
//           type="submit"
//           disabled={isPending}
//           className="w-full bg-[#ff8f00] hover:bg-[#e68000] text-white font-bold py-2.5 rounded-xl text-sm transition disabled:opacity-50"
//         >
//           {buttonLabel}
//         </button>
//       </form>
//     </AdminModal>
//   );
// };

// export default PackageFormModal;

import { useState } from "react";
import type { FormEventHandler } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { z } from "zod";
import AdminModal from "@/components/admin/shared/admin-modal";
import { inputClass, ErrorText } from "@/components/admin/add-category-modal";
import ImageUploadField from "@/components/admin/shared/image-upload-field";

const PRICE_REGEX = /^\d+(?<decimals>\.\d{1,2})?$/u;

const packageSchema = z.object({
  name: z.string().min(2, "Name is required").max(150),
  description: z.string().max(1000).optional(),
  durationMinutes: z
    .number()
    .int()
    .min(1, "Duration must be at least 1 minute"),
  basePrice: z
    .string()
    .refine(
      (v) => PRICE_REGEX.test(v) && Number(v) >= 0,
      "Enter a valid price",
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
      "Enter a valid tax %",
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
  const [errors, setErrors] = useState<Record<string, string>>({});

  const invalidate = async () => {
    await queryClient.invalidateQueries({
      queryKey: rpc.services.packages.list.queryKey({ input: {} }),
    });
  };

  const createMutation = useMutation(
    rpc.services.packages.create.mutationOptions({
      meta: { successMessage: "Package created!" },
      onSuccess: async () => {
        await invalidate();
        onClose();
      },
    }),
  );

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

  // eslint-disable-next-line typescript/no-deprecated
  const handleSubmit: FormEventHandler<HTMLFormElement> = (e) => {
    e.preventDefault();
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

    const basePayload = {
      name: result.data.name,
      description: result.data.description ?? null,
      durationMinutes: result.data.durationMinutes,
      basePrice: result.data.basePrice,
      discountPrice:
        result.data.discountPrice === "" ? null : result.data.discountPrice,
      taxPercentage: result.data.taxPercentage,
      isActive: result.data.isActive,
    };

    if (isEdit) {
      updateMutation.mutate({
        id: initialData.id,
        ...basePayload,
        ...(imageValue === undefined ? {} : { image: imageValue }),
      });
    } else {
      createMutation.mutate({
        subcategoryId,
        ...basePayload,
        image: imageValue ?? null,
      });
    }
  };

  let buttonLabel = "Create Package";
  if (isPending) {
    buttonLabel = "Saving...";
  } else if (isEdit) {
    buttonLabel = "Update Package";
  }

  return (
    <AdminModal
      title={isEdit ? "Edit Package" : "Add Package"}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="package-name"
            className="text-xs font-semibold text-slate-400 uppercase tracking-wider"
          >
            Name
          </label>
          <input
            id="package-name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
            }}
            className={inputClass(!!errors.name)}
          />
          {errors.name && <ErrorText>{errors.name}</ErrorText>}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="package-description"
            className="text-xs font-semibold text-slate-400 uppercase tracking-wider"
          >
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
            <label
              htmlFor="package-duration"
              className="text-xs font-semibold text-slate-400 uppercase tracking-wider"
            >
              Duration (mins)
            </label>
            <input
              id="package-duration"
              type="number"
              value={durationMinutes}
              onChange={(e) => {
                setDurationMinutes(Number(e.target.value));
              }}
              className={inputClass(!!errors.durationMinutes)}
            />
            {errors.durationMinutes && (
              <ErrorText>{errors.durationMinutes}</ErrorText>
            )}
          </div>
          <div className="space-y-1.5">
            <label
              htmlFor="package-base-price"
              className="text-xs font-semibold text-slate-400 uppercase tracking-wider"
            >
              Base Price
            </label>
            <input
              id="package-base-price"
              value={basePrice}
              onChange={(e) => {
                setBasePrice(e.target.value);
              }}
              className={inputClass(!!errors.basePrice)}
            />
            {errors.basePrice && <ErrorText>{errors.basePrice}</ErrorText>}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label
              htmlFor="package-discount-price"
              className="text-xs font-semibold text-slate-400 uppercase tracking-wider"
            >
              Discount Price (optional)
            </label>
            <input
              id="package-discount-price"
              value={discountPrice}
              onChange={(e) => {
                setDiscountPrice(e.target.value);
              }}
              className={inputClass(!!errors.discountPrice)}
            />
            {errors.discountPrice && (
              <ErrorText>{errors.discountPrice}</ErrorText>
            )}
          </div>
          <div className="space-y-1.5">
            <label
              htmlFor="package-tax-percentage"
              className="text-xs font-semibold text-slate-400 uppercase tracking-wider"
            >
              Tax %
            </label>
            <input
              id="package-tax-percentage"
              value={taxPercentage}
              onChange={(e) => {
                setTaxPercentage(e.target.value);
              }}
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
        </button>
      </form>
    </AdminModal>
  );
};

export default PackageFormModal;
