import type { BannerOutput } from "@repo/schemas/banner";
import { rpc } from "@shared/lib/rpc";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  Edit2,
  Loader2,
  Megaphone,
  Plus,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { EmptyState, LoadingState } from "@/components/shared/empty-state";
import { FranchiseModal } from "@/components/shared/franchise-modal";
import { ImageUploadField } from "@/components/shared/image-upload-field";
import { PageHeader } from "@/components/shared/page-header";

const fieldClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 placeholder-slate-400 focus:border-[#ff8c00] focus:outline-none";
const labelClass =
  "block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1";

function BannerFormModal({
  initialData,
  onClose,
}: {
  initialData: BannerOutput | null;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const isEdit = initialData !== null;

  const [title, setTitle] = useState(initialData?.title ?? "");
  const [subtitle, setSubtitle] = useState(initialData?.subtitle ?? "");
  const [subCategoryId, setSubCategoryId] = useState(
    initialData?.subCategoryId ?? "",
  );
  const [sortOrder, setSortOrder] = useState(
    String(initialData?.sortOrder ?? 0),
  );
  const [isActive, setIsActive] = useState(initialData?.isActive ?? true);
  const [imageValue, setImageValue] = useState<string | null | undefined>();
  const [error, setError] = useState<string | null>(null);

  const subsQuery = useQuery(
    rpc.services.subCategories.list.queryOptions({
      input: { page: 1, pageSize: 100 },
    }),
  );
  const subCategories = subsQuery.data?.items ?? [];

  const done = async () => {
    await queryClient.invalidateQueries({ queryKey: rpc.banners.key() });
    onClose();
  };

  const createMutation = useMutation(
    rpc.banners.create.mutationOptions({
      meta: { successMessage: "Banner created" },
      onSuccess: done,
      onError: (err) => {
        setError(err.message);
      },
    }),
  );

  const updateMutation = useMutation(
    rpc.banners.update.mutationOptions({
      meta: { successMessage: "Banner updated" },
      onSuccess: done,
      onError: (err) => {
        setError(err.message);
      },
    }),
  );

  const isPending = createMutation.isPending || updateMutation.isPending;

  const handleSubmit = (e: React.SyntheticEvent) => {
    e.preventDefault();
    setError(null);
    if (title.trim().length < 2) {
      setError("Banner title must be at least 2 characters.");
      return;
    }

    const parsedOrder = Number.parseInt(sortOrder, 10);
    const safeOrder = Number.isNaN(parsedOrder) ? 0 : parsedOrder;
    const cleanSubtitle = subtitle.trim() === "" ? null : subtitle.trim();
    const cleanSubCat = subCategoryId === "" ? null : subCategoryId;

    if (isEdit) {
      updateMutation.mutate({
        id: initialData.id,
        title: title.trim(),
        subtitle: cleanSubtitle,
        subCategoryId: cleanSubCat,
        sortOrder: safeOrder,
        isActive,
        ...(imageValue === undefined ? {} : { image: imageValue }),
      });
    } else {
      createMutation.mutate({
        title: title.trim(),
        subtitle: cleanSubtitle,
        subCategoryId: cleanSubCat,
        image: imageValue ?? null,
        sortOrder: safeOrder,
        isActive,
      });
    }
  };

  return (
    <FranchiseModal
      title={isEdit ? "Edit Franchise Banner" : "Create Franchise Banner"}
      subtitle="Shown to customers browsing services in your franchise service pincodes."
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="banner-title" className={labelClass}>
            Title
          </label>
          <input
            id="banner-title"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
            }}
            placeholder="e.g. Summer AC Tune-Up Offer"
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="banner-subtitle" className={labelClass}>
            Subtitle (optional)
          </label>
          <input
            id="banner-subtitle"
            value={subtitle}
            onChange={(e) => {
              setSubtitle(e.target.value);
            }}
            placeholder="Flat ₹150 off this week"
            className={fieldClass}
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="banner-sub" className={labelClass}>
              Target Service
            </label>
            <select
              id="banner-sub"
              value={subCategoryId}
              onChange={(e) => {
                setSubCategoryId(e.target.value);
              }}
              className={fieldClass}
            >
              <option value="">All service pages</option>
              {subCategories.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="banner-order" className={labelClass}>
              Sort Order
            </label>
            <input
              id="banner-order"
              type="number"
              value={sortOrder}
              onChange={(e) => {
                setSortOrder(e.target.value);
              }}
              className={fieldClass}
            />
          </div>
        </div>

        <ImageUploadField
          label="Banner Image"
          existingUrl={initialData?.image ?? null}
          onChange={setImageValue}
        />

        <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => {
              setIsActive(e.target.checked);
            }}
            className="h-4 w-4 rounded border-slate-300 accent-[#ff8c00]"
          />
          Active
        </label>

        {error !== null && (
          <p className="flex items-center gap-1.5 rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600">
            <AlertCircle size={14} />
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#ff8c00] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#e67300] disabled:opacity-50"
          >
            {isPending && <Loader2 size={13} className="animate-spin" />}
            <span>{isEdit ? "Save Changes" : "Create Banner"}</span>
          </button>
        </div>
      </form>
    </FranchiseModal>
  );
}

export function FranchiseBannersView() {
  const queryClient = useQueryClient();
  const [modalTarget, setModalTarget] = useState<BannerOutput | "add" | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = useState<BannerOutput | null>(null);

  const bannersQuery = useQuery(rpc.banners.list.queryOptions());
  const subsQuery = useQuery(
    rpc.services.subCategories.list.queryOptions({
      input: { page: 1, pageSize: 100 },
    }),
  );

  const subNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const sub of subsQuery.data?.items ?? []) {
      map.set(sub.id, sub.name);
    }
    return map;
  }, [subsQuery.data]);

  const deleteMutation = useMutation(
    rpc.banners.delete.mutationOptions({
      meta: { successMessage: "Banner deleted" },
      onSuccess: async () => {
        setDeleteTarget(null);
        await queryClient.invalidateQueries({ queryKey: rpc.banners.key() });
      },
    }),
  );

  const items = bannersQuery.data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Megaphone}
        title="Banners"
        description="Manage promotional banners shown exclusively within your franchise territory."
        actions={
          <button
            type="button"
            onClick={() => {
              setModalTarget("add");
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#ff8c00] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#e67300]"
          >
            <Plus size={15} />
            <span>Add Banner</span>
          </button>
        }
      />

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        {bannersQuery.isLoading && <LoadingState label="Loading banners…" />}
        {!bannersQuery.isLoading && items.length === 0 && (
          <EmptyState
            icon={Megaphone}
            title="No banners yet"
            description="Create banners to highlight seasonal deals on your franchise service pages."
          />
        )}
        {!bannersQuery.isLoading && items.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full whitespace-nowrap text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-6 py-3">Banner</th>
                  <th className="px-4 py-3">Placement</th>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((banner) => (
                  <tr key={banner.id} className="hover:bg-slate-50/60">
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-3">
                        {banner.image !== null && banner.image !== "" && (
                          <img
                            src={banner.image}
                            alt={banner.title}
                            className="h-10 w-16 rounded-lg border border-slate-200 object-cover"
                          />
                        )}
                        <div>
                          <p className="font-bold text-slate-800">
                            {banner.title}
                          </p>
                          {banner.subtitle !== null && (
                            <p className="text-xs text-slate-500">
                              {banner.subtitle}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-slate-600">
                      {banner.subCategoryId === null
                        ? "All pages"
                        : (subNameById.get(banner.subCategoryId) ?? "Service")}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-500">
                      #{banner.sortOrder}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          banner.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {banner.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          aria-label={`Edit ${banner.title}`}
                          onClick={() => {
                            setModalTarget(banner);
                          }}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                        >
                          <Edit2 size={15} />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${banner.title}`}
                          onClick={() => {
                            setDeleteTarget(banner);
                          }}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalTarget !== null && (
        <BannerFormModal
          initialData={modalTarget === "add" ? null : modalTarget}
          onClose={() => {
            setModalTarget(null);
          }}
        />
      )}

      {deleteTarget !== null && (
        <FranchiseModal
          title="Delete Banner"
          subtitle={`Remove "${deleteTarget.title}" permanently?`}
          maxWidthClass="max-w-md"
          onClose={() => {
            setDeleteTarget(null);
          }}
        >
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setDeleteTarget(null);
              }}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={deleteMutation.isPending}
              onClick={() => {
                deleteMutation.mutate({ id: deleteTarget.id });
              }}
              className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50"
            >
              Delete Banner
            </button>
          </div>
        </FranchiseModal>
      )}
    </div>
  );
}
