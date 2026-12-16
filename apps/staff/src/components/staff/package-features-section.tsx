import { rpc } from "@shared/lib/rpc";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Edit2, ListChecks, Loader2, Plus, X } from "lucide-react";
import { useState } from "react";
import type { SyntheticEvent } from "react";

export default function PackageFeaturesSection({
  packageId,
}: {
  packageId: string;
}) {
  const [newTitle, setNewTitle] = useState("");
  const [newOrder, setNewOrder] = useState(0);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editOrder, setEditOrder] = useState(0);

  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery(
    rpc.services.packages.features.list.queryOptions({
      input: { package: { id: packageId }, page: 1, pageSize: 50 },
    }),
  );

  const features = data?.items ?? [];

  const invalidate = async () => {
    await queryClient.invalidateQueries({
      queryKey: rpc.services.packages.features.key(),
    });
  };

  const createMutation = useMutation(
    rpc.services.packages.features.create.mutationOptions({
      meta: { successMessage: "Feature added" },
      onSuccess: async () => {
        setNewTitle("");
        setNewOrder((n) => n + 1);
        await invalidate();
      },
    }),
  );

  const updateMutation = useMutation(
    rpc.services.packages.features.update.mutationOptions({
      meta: { successMessage: "Feature updated" },
      onSuccess: async () => {
        setEditingId(null);
        await invalidate();
      },
    }),
  );

  const handleAdd = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      return;
    }
    createMutation.mutate({
      packageId,
      title: newTitle.trim(),
      displayOrder: newOrder,
    });
  };

  return (
    <div className="space-y-4 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 text-[#ff8c00]">
            <ListChecks size={16} />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Included Features
            </h3>
            <p className="text-xs text-slate-400">
              Checklist points shown on the customer service page.
            </p>
          </div>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
          {features.length} items
        </span>
      </div>

      <form onSubmit={handleAdd} className="flex flex-wrap gap-2">
        <input
          type="text"
          value={newTitle}
          onChange={(e) => {
            setNewTitle(e.target.value);
          }}
          placeholder="e.g. Deep steam sanitization of all surfaces"
          className="min-w-48 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-800 focus:border-[#ff8c00] focus:outline-none"
        />
        <input
          type="number"
          min={0}
          value={newOrder}
          onChange={(e) => {
            setNewOrder(Number(e.target.value || 0));
          }}
          aria-label="Display order"
          className="w-20 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 focus:border-[#ff8c00] focus:outline-none"
        />
        <button
          type="submit"
          disabled={createMutation.isPending || !newTitle.trim()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#ff8c00] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#e67e00] disabled:opacity-50"
        >
          <Plus size={14} /> Add
        </button>
      </form>

      <div className="space-y-2">
        {isLoading && (
          <div className="flex items-center justify-center py-6 text-xs text-slate-400">
            <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#ff8c00]" />
            Loading features...
          </div>
        )}
        {!isLoading && features.length === 0 && (
          <p className="rounded-xl border border-dashed border-slate-200 py-6 text-center text-xs text-slate-400">
            No features added yet.
          </p>
        )}
        {!isLoading &&
          features.map((feature) => (
            <div
              key={feature.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
            >
              {editingId === feature.id ? (
                <div className="flex flex-1 items-center gap-2">
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => {
                      setEditTitle(e.target.value);
                    }}
                    className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm text-slate-800 focus:border-[#ff8c00] focus:outline-none"
                  />
                  <input
                    type="number"
                    min={0}
                    value={editOrder}
                    onChange={(e) => {
                      setEditOrder(Number(e.target.value || 0));
                    }}
                    className="w-16 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm text-slate-800 focus:border-[#ff8c00] focus:outline-none"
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
                </>
              )}
            </div>
          ))}
      </div>
    </div>
  );
}
