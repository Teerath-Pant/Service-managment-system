import { rpc } from "@shared/lib/rpc";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Edit2, Loader2, Plus, Sparkles, X } from "lucide-react";
import { useState } from "react";
import type { SyntheticEvent } from "react";

export default function PackageAddonsSection({
  packageId,
}: {
  packageId: string;
}) {
  const [newName, setNewName] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editPrice, setEditPrice] = useState("");

  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery(
    rpc.services.packages.addons.list.queryOptions({
      input: { package: { id: packageId }, page: 1, pageSize: 50 },
    }),
  );

  const addons = data?.items ?? [];

  const invalidate = async () => {
    await queryClient.invalidateQueries({
      queryKey: rpc.services.packages.addons.key(),
    });
  };

  const createMutation = useMutation(
    rpc.services.packages.addons.create.mutationOptions({
      meta: { successMessage: "Add-on created" },
      onSuccess: async () => {
        setNewName("");
        setNewPrice("");
        await invalidate();
      },
    }),
  );

  const updateMutation = useMutation(
    rpc.services.packages.addons.update.mutationOptions({
      meta: { successMessage: "Add-on updated" },
      onSuccess: async () => {
        setEditingId(null);
        await invalidate();
      },
    }),
  );

  const handleAdd = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newName.trim() || !newPrice.trim()) {
      return;
    }
    createMutation.mutate({
      packageId,
      name: newName.trim(),
      price: newPrice.trim(),
      isActive: true,
    });
  };

  return (
    <div className="space-y-4 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
            <Sparkles size={16} />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Optional Add-ons
            </h3>
            <p className="text-xs text-slate-400">
              Extra upgrades customers can toggle during checkout.
            </p>
          </div>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
          {addons.length} add-ons
        </span>
      </div>

      <form onSubmit={handleAdd} className="flex flex-wrap gap-2">
        <input
          type="text"
          value={newName}
          onChange={(e) => {
            setNewName(e.target.value);
          }}
          placeholder="e.g. Chimney Exhaust Cleaning"
          className="min-w-44 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-800 focus:border-[#ff8c00] focus:outline-none"
        />
        <input
          type="number"
          step="0.01"
          min="0"
          value={newPrice}
          onChange={(e) => {
            setNewPrice(e.target.value);
          }}
          placeholder="₹ Price"
          className="w-28 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 focus:border-[#ff8c00] focus:outline-none"
        />
        <button
          type="submit"
          disabled={
            createMutation.isPending || !newName.trim() || !newPrice.trim()
          }
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#ff8c00] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#e67e00] disabled:opacity-50"
        >
          <Plus size={14} /> Add
        </button>
      </form>

      <div className="space-y-2">
        {isLoading && (
          <div className="flex items-center justify-center py-6 text-xs text-slate-400">
            <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#ff8c00]" />
            Loading add-ons...
          </div>
        )}
        {!isLoading && addons.length === 0 && (
          <p className="rounded-xl border border-dashed border-slate-200 py-6 text-center text-xs text-slate-400">
            No optional add-ons yet.
          </p>
        )}
        {!isLoading &&
          addons.map((addon) => (
            <div
              key={addon.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
            >
              {editingId === addon.id ? (
                <div className="flex flex-1 items-center gap-2">
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => {
                      setEditName(e.target.value);
                    }}
                    className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm text-slate-800 focus:border-[#ff8c00] focus:outline-none"
                  />
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={editPrice}
                    onChange={(e) => {
                      setEditPrice(e.target.value);
                    }}
                    className="w-24 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm text-slate-800 focus:border-[#ff8c00] focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label="Save add-on"
                    disabled={
                      updateMutation.isPending ||
                      !editName.trim() ||
                      !editPrice.trim()
                    }
                    onClick={() => {
                      updateMutation.mutate({
                        id: addon.id,
                        name: editName.trim(),
                        price: editPrice.trim(),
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
                  <div className="flex items-center gap-2.5">
                    <span className="text-sm font-semibold text-slate-700">
                      {addon.name}
                    </span>
                    <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-mono text-xs font-bold text-emerald-700">
                      +₹{Number(addon.price).toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={addon.isActive}
                      aria-label={`Toggle ${addon.name} status`}
                      onClick={() => {
                        updateMutation.mutate({
                          id: addon.id,
                          isActive: !addon.isActive,
                        });
                      }}
                      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                        addon.isActive ? "bg-emerald-500" : "bg-slate-200"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition ${
                          addon.isActive ? "translate-x-4" : "translate-x-0"
                        }`}
                      />
                    </button>
                    <button
                      type="button"
                      aria-label={`Edit ${addon.name}`}
                      onClick={() => {
                        setEditingId(addon.id);
                        setEditName(addon.name);
                        setEditPrice(addon.price);
                      }}
                      className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-orange-50 hover:text-[#ff8c00]"
                    >
                      <Edit2 size={13} />
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
      </div>
    </div>
  );
}
