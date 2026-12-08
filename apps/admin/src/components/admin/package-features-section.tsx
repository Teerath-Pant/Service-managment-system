import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { ListPlus, Plus } from "lucide-react";

interface PackageFeaturesSectionProps {
  packageId: string;
}

const PackageFeaturesSection = ({ packageId }: PackageFeaturesSectionProps) => {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [displayOrder, setDisplayOrder] = useState(0);
  const [error, setError] = useState("");

  const listQuery = rpc.services.packages.features.list.queryOptions({
    input: { page: 1, pageSize: 50, package: { id: packageId } },
  });
  const { data, isLoading } = useQuery(listQuery);

  const invalidate = async() =>{
    await queryClient.invalidateQueries({ queryKey: listQuery.queryKey });}

  const addMutation = useMutation(
    rpc.services.packages.features.create.mutationOptions({
      meta: { successMessage: "Feature added!" },
      onSuccess: async () => {
        await invalidate();
        setTitle("");
        setDisplayOrder(0);
      },
    }),
  );

  // const removeMutation = useMutation(
  //   // there's no delete route — "remove" here disables via title clearing isn't ideal;
  //   // instead we only support add + reorder via update. If you need real deletion,
  //   // add a `remove` procedure on the backend contract.
  //   rpc.services.packages.features.update.mutationOptions({
  //     meta: { successMessage: "Feature updated!" },
  //     onSuccess: invalidate,
  //   }),
  // );

  const handleSubmit = () => {
    setError("");
    if (!title.trim()) {
      setError("Title is required");
      return;
    }
    addMutation.mutate({
      packageId,
      title: title.trim(),
      displayOrder,
    });
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
      <h3 className="text-base font-bold text-slate-800 flex items-center gap-2 border-b border-slate-50 pb-3">
        <ListPlus size={18} className="text-[#ff8f00]" /> Features
      </h3>

      <div className="flex gap-2">
        <input
          value={title}
          onChange={(e) => {setTitle(e.target.value)}}
          placeholder="Feature title"
          className="flex-1 text-sm font-medium bg-slate-50/50 px-3 py-2.5 rounded-xl border border-slate-200"
        />
        <input
          type="number"
          value={displayOrder}
          onChange={(e) => {setDisplayOrder(Number(e.target.value))}}
          placeholder="Order"
          className="w-20 text-sm font-medium bg-slate-50/50 px-3 py-2.5 rounded-xl border border-slate-200"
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

      {isLoading && (
        <p className="text-xs text-slate-400">Loading features...</p>
      )}

      <div className="space-y-1.5">
        {data?.items
          .toSorted((a, b) => a.displayOrder - b.displayOrder)
          .map((feature) => (
            <div
              key={feature.id}
              className="flex items-center justify-between bg-slate-50/50 border border-slate-100 rounded-lg px-3 py-2"
            >
              <span className="text-sm text-slate-700">
                <span className="text-slate-400 font-mono mr-2">
                  #{feature.displayOrder}
                </span>
                {feature.title}
              </span>
            </div>
          ))}
      </div>
    </div>
  );
};

export default PackageFeaturesSection;
