import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { PackagePlus, AlertCircle, X } from "lucide-react";
import type { ReactNode } from "react";
import { z } from "zod";

const addServiceSchema = z.object({
  packageId: z.string().min(1, "Please select a package"),
  isActive: z.boolean(),
});

// Prices are fixed by OdyNow: what the customer pays for a package is its
// selling price, not something a partner sets.
const sellingPrice = (pkg: { basePrice: string; discountPrice?: string | null }) =>
  pkg.discountPrice ?? pkg.basePrice;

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
  const [isActive, setIsActive] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const packagesQuery = useQuery(
    rpc.services.packages.list.queryOptions({
      input: { page: 1, pageSize: 100 },
      enabled: isOpen,
    }),
  );

  const myServicesQuery = useQuery(
    rpc.partners.services.list.queryOptions({
      input: { page: 1, pageSize: 100 },
      enabled: isOpen,
    }),
  );

  const addedPackageIds = new Set(
    (myServicesQuery.data?.items ?? []).map((s) => s.packageId),
  );
  const availablePackages = (packagesQuery.data?.items ?? []).filter(
    (pkg) => !addedPackageIds.has(pkg.id),
  );
  const isFetchingPackages =
    packagesQuery.isLoading || myServicesQuery.isLoading;
  const noAvailablePackages =
    !isFetchingPackages && availablePackages.length === 0;

  const addMutation = useMutation(
    rpc.partners.services.add.mutationOptions({
      meta: { successMessage: "Service added to your profile!" },
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: rpc.partners.services.key(),
        });
        setPackageId("");
        setIsActive(true);
        setErrors({});
        onClose();
      },
    }),
  );

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-md space-y-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-800">
            <PackagePlus size={18} className="text-[#2B49F8]" /> Add a Service
          </h3>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600"
          >
            <X size={18} />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setErrors({});

            const result = addServiceSchema.safeParse({
              packageId,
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
              customPrice: null,
              isActive: result.data.isActive,
            });
          }}
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <label
              htmlFor="service-package"
              className="text-xs font-semibold uppercase tracking-wider text-slate-400"
            >
              Select Package
            </label>
            <select
              id="service-package"
              value={packageId}
              disabled={isFetchingPackages || noAvailablePackages}
              onChange={(e) => {
                setPackageId(e.target.value);
              }}
              className={selectClass(errors.packageId !== undefined)}
            >
              <option value="">
                {noAvailablePackages
                  ? "All available packages already added"
                  : "-- Choose a package --"}
              </option>
              {availablePackages.map((pkg) => (
                <option key={pkg.id} value={pkg.id}>
                  {pkg.name} (₹{sellingPrice(pkg)})
                </option>
              ))}
            </select>
            {isFetchingPackages && (
              <p className="text-xs text-slate-400">Loading packages...</p>
            )}
            {noAvailablePackages && (
              <p className="text-xs font-medium text-amber-600">
                You have already added every available service package.
              </p>
            )}
            {errors.packageId !== undefined && (
              <ErrorText>{errors.packageId}</ErrorText>
            )}
          </div>

          <p className="rounded-xl bg-slate-50 px-3 py-2.5 text-xs text-slate-500">
            The price is fixed by OdyNow, so customers see the same price
            everywhere. You earn your share of it on every completed job.
          </p>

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
            <p className="flex items-center gap-1 text-xs font-medium text-red-600">
              <AlertCircle size={12} /> {addMutation.error.message}
            </p>
          )}

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl bg-slate-100 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={addMutation.isPending || noAvailablePackages}
              className="flex-1 rounded-xl bg-[#2B49F8] py-2.5 text-sm font-bold text-white transition hover:bg-[#1E37D4] disabled:opacity-50"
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
  `w-full rounded-xl border bg-slate-50/50 px-3 py-2.5 text-sm font-medium text-slate-800 transition-all focus:outline-none ${
    hasError
      ? "border-red-300 focus:border-red-500"
      : "border-slate-200 focus:border-[#2B49F8]"
  }`;

const inputClass = selectClass;

const ErrorText = ({ children }: { children: ReactNode }) => (
  <p className="mt-1 flex items-center gap-1 text-xs font-medium text-red-500">
    <AlertCircle size={12} /> {children}
  </p>
);

export default AddPartnerServiceForm;
