import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { PackagePlus, Plus, Trash2 } from "lucide-react";
import { ConfirmDeleteDialog } from "@/components/admin/shared/confirm-delete-dialog";

interface PackageAddonsSectionProps {
  packageId: string;
}

const PackageAddonsSection = ({ packageId }: PackageAddonsSectionProps) => {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState<{ id: string; name: string } | null>(
    null,
  );

  const listQuery = rpc.services.packages.addons.list.queryOptions({
    input: { page: 1, pageSize: 50, package: { id: packageId } },
  });
  const { data, isLoading } = useQuery(listQuery);

  const invalidate = async () => {
    await queryClient.invalidateQueries({ queryKey: listQuery.queryKey });
  };

  const addMutation = useMutation(
    rpc.services.packages.addons.create.mutationOptions({
      meta: { successMessage: "Addon added!" },
      onSuccess: async () => {
        await invalidate();
        setName("");
        setPrice("");
      },
    }),
  );

  const toggleMutation = useMutation(
    rpc.services.packages.addons.update.mutationOptions({
      meta: { successMessage: "Addon updated!" },
      onSuccess: invalidate,
    }),
  );

  const deleteMutation = useMutation(
    rpc.services.packages.addons.delete.mutationOptions({
      meta: { successMessage: "Addon deleted" },
      onSuccess: async () => {
        await invalidate();
        setDeleting(null);
      },
    }),
  );

  const handleSubmit = () => {
    setError("");
    if (!name.trim()) {
      setError("Name is required");
      return;
    }
    if (!/^\d+(?<decimal>\.\d{1,2})?$/u.test(price) || Number(price) < 0) {
      setError("Enter a valid non-negative price");
      return;
    }
    addMutation.mutate({ packageId, name: name.trim(), price, isActive: true });
  };

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <PackagePlus size={18} className="text-[#ff8c00]" /> Addons
        </h3>
        {data !== undefined && (
          <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
            {data.items.length} items
          </span>
        )}
      </div>

      <div className="flex gap-2">
        <input
          value={name}
          onChange={(e) => {
            setName(e.target.value);
          }}
          placeholder="Addon name"
          className="flex-1 rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2.5 text-sm font-medium focus:border-[#ff8c00] focus:bg-white focus:outline-none"
        />
        <input
          value={price}
          onChange={(e) => {
            setPrice(e.target.value);
          }}
          placeholder="Price (₹)"
          className="w-26 rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2.5 text-sm font-medium focus:border-[#ff8c00] focus:bg-white focus:outline-none"
        />
        <button
          type="button"
          aria-label="Add addon"
          onClick={handleSubmit}
          disabled={addMutation.isPending}
          className="flex items-center gap-1 rounded-xl bg-[#ff8c00] px-4 text-sm font-bold text-white transition hover:bg-[#e67e00] disabled:opacity-50"
        >
          <Plus size={15} />
        </button>
      </div>
      {error && <p className="text-xs font-medium text-rose-500">{error}</p>}

      {isLoading && <p className="text-xs text-slate-400">Loading addons…</p>}

      <div className="space-y-2">
        {data?.items.map((addon) => (
          <div
            key={addon.id}
            className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/70 bg-slate-50/50 px-3.5 py-2.5"
          >
            <span className="flex-1 text-sm font-semibold text-slate-800">
              {addon.name}{" "}
              <span className="ml-1 font-bold text-[#e67300] tabular-nums">
                ₹{addon.price}
              </span>
            </span>
            <button
              type="button"
              onClick={() => {
                toggleMutation.mutate({
                  id: addon.id,
                  isActive: !addon.isActive,
                });
              }}
              className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                addon.isActive
                  ? "border-emerald-200/70 bg-emerald-50 text-emerald-700"
                  : "border-slate-200 bg-slate-100 text-slate-500"
              }`}
            >
              {addon.isActive ? "Active" : "Inactive"}
            </button>
            <button
              type="button"
              aria-label="Delete addon"
              onClick={() => {
                deleteMutation.reset();
                setDeleting({ id: addon.id, name: addon.name });
              }}
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
            >
              <Trash2 size={13} />
            </button>
          </div>
        ))}
      </div>

      {deleting !== null && (
        <ConfirmDeleteDialog
          title="Delete addon?"
          description={`"${deleting.name}" will be removed from this service. An addon that is part of a booking cannot be deleted; turn it inactive instead.`}
          pending={deleteMutation.isPending}
          error={deleteMutation.error?.message ?? null}
          onConfirm={() => {
            deleteMutation.mutate({ id: deleting.id });
          }}
          onClose={() => {
            setDeleting(null);
          }}
        />
      )}
    </div>
  );
};

export default PackageAddonsSection;
