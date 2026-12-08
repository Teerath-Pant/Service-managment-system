import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { PackagePlus, Plus } from "lucide-react";

interface PackageAddonsSectionProps {
  packageId: string;
}

const PackageAddonsSection = ({ packageId }: PackageAddonsSectionProps) => {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [error, setError] = useState("");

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

  const handleSubmit = () => {
    setError("");
    if (!name.trim()) {
      setError("Name is required");
      return;
    }
    // if (!/^\d+(\.\d{1,2})?$/u.test(price) || Number(price) < 0) {
    if (!/^\d+(?<decimal>\.\d{1,2})?$/u.test(price) || Number(price) < 0) {
      setError("Enter a valid non-negative price");
      return;
    }
    addMutation.mutate({ packageId, name: name.trim(), price, isActive: true });
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
      <h3 className="text-base font-bold text-slate-800 flex items-center gap-2 border-b border-slate-50 pb-3">
        <PackagePlus size={18} className="text-[#ff8f00]" /> Addons
      </h3>

      <div className="flex gap-2">
        <input
          value={name}
          onChange={(e) => {
            setName(e.target.value);
          }}
          placeholder="Addon name"
          className="flex-1 text-sm font-medium bg-slate-50/50 px-3 py-2.5 rounded-xl border border-slate-200"
        />
        <input
          value={price}
          onChange={(e) => {
            setPrice(e.target.value);
          }}
          placeholder="Price"
          className="w-24 text-sm font-medium bg-slate-50/50 px-3 py-2.5 rounded-xl border border-slate-200"
        />
        <button
          onClick={handleSubmit}
          disabled={addMutation.isPending}
          className="flex items-center gap-1 bg-[#ff8f00] hover:bg-[#e68000] text-white font-bold px-4 rounded-xl text-sm transition disabled:opacity-50"
        >
          <Plus size={14} />
        </button>
      </div>
      {error && <p className="text-red-500 text-xs font-medium">{error}</p>}

      {isLoading && <p className="text-xs text-slate-400">Loading addons...</p>}

      <div className="space-y-1.5">
        {data?.items.map((addon) => (
          <div
            key={addon.id}
            className="flex items-center justify-between bg-slate-50/50 border border-slate-100 rounded-lg px-3 py-2"
          >
            <span className="text-sm text-slate-700">
              {addon.name}{" "}
              <span className="text-slate-400">— ₹{addon.price}</span>
            </span>
            <button
              onClick={() => {
                toggleMutation.mutate({
                  id: addon.id,
                  isActive: !addon.isActive,
                });
              }}
              className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                addon.isActive
                  ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                  : "bg-slate-100 text-slate-500 border-slate-200"
              }`}
            >
              {addon.isActive ? "Active" : "Inactive"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PackageAddonsSection;
