import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { Check, Edit2, ListPlus, Plus, Trash2, X } from "lucide-react";
import { ConfirmDeleteDialog } from "@/components/admin/shared/confirm-delete-dialog";

interface PackageFeaturesSectionProps {
  packageId: string;
}

const PackageFeaturesSection = ({ packageId }: PackageFeaturesSectionProps) => {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [displayOrder, setDisplayOrder] = useState(0);
  const [error, setError] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editOrder, setEditOrder] = useState(0);
  const [deleting, setDeleting] = useState<{ id: string; title: string } | null>(
    null,
  );

  const listQuery = rpc.services.packages.features.list.queryOptions({
    input: { page: 1, pageSize: 50, package: { id: packageId } },
  });
  const { data, isLoading } = useQuery(listQuery);

  const invalidate = async () => {
    await queryClient.invalidateQueries({ queryKey: listQuery.queryKey });
  };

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

  const updateMutation = useMutation(
    rpc.services.packages.features.update.mutationOptions({
      meta: { successMessage: "Feature updated!" },
      onSuccess: async () => {
        await invalidate();
        setEditingId(null);
      },
    }),
  );

  const deleteMutation = useMutation(
    rpc.services.packages.features.delete.mutationOptions({
      meta: { successMessage: "Feature deleted" },
      onSuccess: async () => {
        await invalidate();
        setDeleting(null);
      },
    }),
  );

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
    <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <ListPlus size={18} className="text-[#ff8c00]" /> Features
        </h3>
        {data !== undefined && (
          <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
            {data.items.length} items
          </span>
        )}
      </div>

      <div className="flex gap-2">
        <input
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
          }}
          placeholder="Feature title"
          className="flex-1 rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2.5 text-sm font-medium focus:border-[#ff8c00] focus:bg-white focus:outline-none"
        />
        <input
          type="number"
          value={displayOrder}
          onChange={(e) => {
            setDisplayOrder(Number(e.target.value));
          }}
          placeholder="Order"
          className="w-20 rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2.5 text-sm font-medium focus:border-[#ff8c00] focus:bg-white focus:outline-none"
        />
        <button
          type="button"
          aria-label="Add feature"
          onClick={handleSubmit}
          disabled={addMutation.isPending}
          className="flex items-center gap-1 rounded-xl bg-[#ff8c00] px-4 text-sm font-bold text-white transition hover:bg-[#e67e00] disabled:opacity-50"
        >
          <Plus size={15} />
        </button>
      </div>
      {error && <p className="text-xs font-medium text-rose-500">{error}</p>}

      {isLoading && (
        <p className="text-xs text-slate-400">Loading features…</p>
      )}

      <div className="space-y-2">
        {data?.items
          .toSorted((a, b) => a.displayOrder - b.displayOrder)
          .map((feature) => (
            <div
              key={feature.id}
              className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/70 bg-slate-50/50 px-3.5 py-2.5"
            >
              {editingId === feature.id ? (
                <div className="flex flex-1 items-center gap-2">
                  <input
                    value={editTitle}
                    onChange={(e) => {
                      setEditTitle(e.target.value);
                    }}
                    className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium focus:border-[#ff8c00] focus:outline-none"
                  />
                  <input
                    type="number"
                    value={editOrder}
                    onChange={(e) => {
                      setEditOrder(Number(e.target.value));
                    }}
                    className="w-16 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-medium focus:border-[#ff8c00] focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label="Save feature"
                    disabled={updateMutation.isPending || !editTitle.trim()}
                    onClick={() => {
                      updateMutation.mutate({
                        id: feature.id,
                        title: editTitle.trim(),
                        displayOrder: editOrder,
                      });
                    }}
                    className="rounded-lg bg-emerald-600 p-1.5 text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <Check size={13} />
                  </button>
                  <button
                    type="button"
                    aria-label="Cancel editing"
                    onClick={() => {
                      setEditingId(null);
                    }}
                    className="rounded-lg bg-slate-200 p-1.5 text-slate-600 hover:bg-slate-300"
                  >
                    <X size={13} />
                  </button>
                </div>
              ) : (
                <>
                  <span className="text-sm font-medium text-slate-700">
                    <span className="mr-2 rounded bg-white px-1.5 py-0.5 font-mono text-xs font-bold text-slate-400 ring-1 ring-slate-200/70">
                      #{feature.displayOrder}
                    </span>
                    {feature.title}
                  </span>
                  <button
                    type="button"
                    aria-label="Edit feature"
                    onClick={() => {
                      setEditingId(feature.id);
                      setEditTitle(feature.title);
                      setEditOrder(feature.displayOrder);
                    }}
                    className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-orange-50 hover:text-[#ff8c00]"
                  >
                    <Edit2 size={13} />
                  </button>
                  <button
                    type="button"
                    aria-label="Delete feature"
                    onClick={() => {
                      deleteMutation.reset();
                      setDeleting({ id: feature.id, title: feature.title });
                    }}
                    className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 size={13} />
                  </button>
                </>
              )}
            </div>
          ))}
      </div>

      {deleting !== null && (
        <ConfirmDeleteDialog
          title="Delete feature?"
          description={`"${deleting.title}" will be removed from this service.`}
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

export default PackageFeaturesSection;
