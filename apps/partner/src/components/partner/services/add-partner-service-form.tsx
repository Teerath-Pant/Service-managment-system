// import { useState } from "react";
// import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
// import { rpc } from "@shared/lib/rpc";
// import { PackagePlus, AlertCircle, X } from "lucide-react";
// import { z } from "zod";

// const addServiceSchema = z.object({
//   packageId: z.string().min(1, "Please select a package"),
//   customPrice: z
//     .string()
//     .refine(
//       (v) => v === "" || (/^\d+(\.\d{1,2})?$/u.test(v) && Number(v) >= 0),
//       "Enter a valid non-negative price with up to 2 decimal places",
//     ),
//   isActive: z.boolean(),
// });

// interface AddPartnerServiceFormProps {
//   isOpen: boolean;
//   onClose: () => void;
// }

// const AddPartnerServiceForm = ({
//   isOpen,
//   onClose,
// }: AddPartnerServiceFormProps) => {
//   const queryClient = useQueryClient();

//   const [packageId, setPackageId] = useState("");
//   const [customPrice, setCustomPrice] = useState("");
//   const [isActive, setIsActive] = useState(true);
//   const [errors, setErrors] = useState<Record<string, string>>({});

//   const packagesQuery = useQuery(
//     rpc.services.packages.list.queryOptions({
//       input: { page: 1, pageSize: 100 },
//     }),
//   );

//   const addMutation = useMutation(
//     rpc.partners.services.add.mutationOptions({
//       meta: { successMessage: "Service added to your profile!" },
//       onSuccess: async () => {
//         await queryClient.invalidateQueries({
//           queryKey: rpc.partners.services.list.queryKey({ input: {} }),
//         });
//         setPackageId("");
//         setCustomPrice("");
//         setIsActive(true);
//         setErrors({});
//         onClose();
//       },
//     }),
//   );

//   if (!isOpen) {
//     return null;
//   }
//   // eslint-disable-next-line typescript/no-deprecated
//   const handleSubmit = (e: React.FormEvent) => {
//     e.preventDefault();
//     setErrors({});

//     const result = addServiceSchema.safeParse({
//       packageId,
//       customPrice,
//       isActive,
//     });

//     if (!result.success) {
//       const errObj: Record<string, string> = {};
//       for (const issue of result.error.issues) {
//         errObj[String(issue.path[0])] = issue.message;
//       }
//       setErrors(errObj);
//       return;
//     }

//     addMutation.mutate({
//       packageId: result.data.packageId,
//       customPrice:
//         result.data.customPrice === "" ? null : result.data.customPrice,
//       isActive: result.data.isActive,
//     });
//   };

//   return (
//     <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
//       <div className="bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto p-6 space-y-4">
//         <div className="flex items-center justify-between border-b border-slate-100 pb-3">
//           <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
//             <PackagePlus size={18} className="text-[#ff8f00]" /> Add a Service
//           </h3>
//           <button
//             onClick={onClose}
//             className="text-slate-400 hover:text-slate-600"
//           >
//             <X size={18} />
//           </button>
//         </div>

//         <form onSubmit={handleSubmit} className="space-y-4">
//           <div className="space-y-1.5">
//             <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
//               Select Package
//             </label>
//             <select
//               value={packageId}
//               onChange={(e) => {
//                 setPackageId(e.target.value);
//               }}
//               className={selectClass(!!errors.packageId)}
//             >
//               <option value="">-- Choose a package --</option>
//               {packagesQuery.data?.items.map((pkg) => (
//                 <option key={pkg.id} value={pkg.id}>
//                   {pkg.name} (₹{pkg.basePrice})
//                 </option>
//               ))}
//             </select>
//             {packagesQuery.isLoading && (
//               <p className="text-xs text-slate-400">Loading packages...</p>
//             )}
//             {errors.packageId && <ErrorText>{errors.packageId}</ErrorText>}
//           </div>

//           <div className="space-y-1.5">
//             <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
//               Custom Price (optional)
//             </label>
//             <input
//               type="text"
//               inputMode="decimal"
//               placeholder="Leave empty to use package's default price"
//               value={customPrice}
//               onChange={(e) => {
//                 setCustomPrice(e.target.value);
//               }}
//               className={inputClass(!!errors.customPrice)}
//             />
//             {errors.customPrice && <ErrorText>{errors.customPrice}</ErrorText>}
//           </div>

//           <label className="flex items-center gap-2 text-sm font-semibold text-slate-600">
//             <input
//               type="checkbox"
//               checked={isActive}
//               onChange={(e) => {
//                 setIsActive(e.target.checked);
//               }}
//             />
//             Make this service active immediately
//           </label>

//           {addMutation.isError && (
//             <p className="text-red-600 text-xs font-medium flex items-center gap-1">
//               <AlertCircle size={12} /> {addMutation.error.message}
//             </p>
//           )}

//           <div className="flex gap-2 pt-2">
//             <button
//               type="button"
//               onClick={onClose}
//               className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 rounded-xl text-sm transition"
//             >
//               Cancel
//             </button>
//             <button
//               type="submit"
//               disabled={addMutation.isPending}
//               className="flex-1 bg-[#ff8f00] hover:bg-[#e68000] text-white font-bold py-2.5 rounded-xl text-sm transition disabled:opacity-50"
//             >
//               {addMutation.isPending ? "Adding..." : "Add Service"}
//             </button>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// };

// const selectClass = (hasError: boolean) =>
//   `w-full text-sm font-medium text-slate-800 bg-slate-50/50 px-3 py-2.5 rounded-xl border focus:outline-none transition-all ${
//     hasError
//       ? "border-red-300 focus:border-red-500"
//       : "border-slate-200 focus:border-[#ff8f00]"
//   }`;

// const inputClass = selectClass;

// const ErrorText = ({ children }: { children: React.ReactNode }) => (
//   <p className="text-red-500 text-xs font-medium flex items-center gap-1 mt-1">
//     <AlertCircle size={12} /> {children}
//   </p>
// );

// export default AddPartnerServiceForm;

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { PackagePlus, AlertCircle, X } from "lucide-react";
import { z } from "zod";

const PRICE_REGEX = /^\d+(?<decimals>\.\d{1,2})?$/u;

const addServiceSchema = z.object({
  packageId: z.string().min(1, "Please select a package"),
  customPrice: z
    .string()
    .refine(
      (v) => v === "" || (PRICE_REGEX.test(v) && Number(v) >= 0),
      "Enter a valid non-negative price with up to 2 decimal places",
    ),
  isActive: z.boolean(),
});

interface AddPartnerServiceFormProps {
  isOpen: boolean;
  onClose: () => void;
}

const AddPartnerServiceForm = ({
  isOpen,
  onClose,
}: AddPartnerServiceFormProps) => {
  const queryClient = useQueryClient();

  const [packageId, setPackageId] = useState("");
  const [customPrice, setCustomPrice] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const packagesQuery = useQuery(
    rpc.services.packages.list.queryOptions({
      input: { page: 1, pageSize: 100 },
    }),
  );

  const addMutation = useMutation(
    rpc.partners.services.add.mutationOptions({
      meta: { successMessage: "Service added to your profile!" },
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: rpc.partners.services.list.queryKey({ input: {} }),
        });
        setPackageId("");
        setCustomPrice("");
        setIsActive(true);
        setErrors({});
        onClose();
      },
    }),
  );

  if (!isOpen) {
    return null;
  }
  // eslint-disable-next-line typescript/no-deprecated
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = addServiceSchema.safeParse({
      packageId,
      customPrice,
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

    addMutation.mutate({
      packageId: result.data.packageId,
      customPrice:
        result.data.customPrice === "" ? null : result.data.customPrice,
      isActive: result.data.isActive,
    });
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <PackagePlus size={18} className="text-[#ff8f00]" /> Add a Service
          </h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="service-package"
              className="text-xs font-semibold text-slate-400 uppercase tracking-wider"
            >
              Select Package
            </label>
            <select
              id="service-package"
              value={packageId}
              onChange={(e) => {
                setPackageId(e.target.value);
              }}
              className={selectClass(!!errors.packageId)}
            >
              <option value="">-- Choose a package --</option>
              {packagesQuery.data?.items.map((pkg) => (
                <option key={pkg.id} value={pkg.id}>
                  {pkg.name} (₹{pkg.basePrice})
                </option>
              ))}
            </select>
            {packagesQuery.isLoading && (
              <p className="text-xs text-slate-400">Loading packages...</p>
            )}
            {errors.packageId && <ErrorText>{errors.packageId}</ErrorText>}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="service-custom-price"
              className="text-xs font-semibold text-slate-400 uppercase tracking-wider"
            >
              Custom Price (optional)
            </label>
            <input
              id="service-custom-price"
              type="text"
              inputMode="decimal"
              placeholder="Leave empty to use package's default price"
              value={customPrice}
              onChange={(e) => {
                setCustomPrice(e.target.value);
              }}
              className={inputClass(!!errors.customPrice)}
            />
            {errors.customPrice && <ErrorText>{errors.customPrice}</ErrorText>}
          </div>

          <label className="flex items-center gap-2 text-sm font-semibold text-slate-600">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => {
                setIsActive(e.target.checked);
              }}
            />
            Make this service active immediately
          </label>

          {addMutation.isError && (
            <p className="text-red-600 text-xs font-medium flex items-center gap-1">
              <AlertCircle size={12} /> {addMutation.error.message}
            </p>
          )}

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 rounded-xl text-sm transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={addMutation.isPending}
              className="flex-1 bg-[#ff8f00] hover:bg-[#e68000] text-white font-bold py-2.5 rounded-xl text-sm transition disabled:opacity-50"
            >
              {addMutation.isPending ? "Adding..." : "Add Service"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const selectClass = (hasError: boolean) =>
  `w-full text-sm font-medium text-slate-800 bg-slate-50/50 px-3 py-2.5 rounded-xl border focus:outline-none transition-all ${
    hasError
      ? "border-red-300 focus:border-red-500"
      : "border-slate-200 focus:border-[#ff8f00]"
  }`;

const inputClass = selectClass;

const ErrorText = ({ children }: { children: React.ReactNode }) => (
  <p className="text-red-500 text-xs font-medium flex items-center gap-1 mt-1">
    <AlertCircle size={12} /> {children}
  </p>
);

export default AddPartnerServiceForm;