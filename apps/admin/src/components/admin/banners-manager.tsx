import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { z } from "zod";
import { AlertCircle, Edit2, Loader2, Megaphone, Plus, Trash2 } from "lucide-react";
import AdminModal from "@/components/admin/shared/admin-modal";
import ImageUploadField from "@/components/admin/shared/image-upload-field";
import { ConfirmDeleteDialog } from "@/components/admin/shared/confirm-delete-dialog";
import { PageHeader } from "@/components/admin/shared/page-header";
import { inputClass, ErrorText } from "@/components/admin/add-category-modal";

type BannerRow = {
  id: string;
  title: string;
  subtitle: string | null;
  image: string | null;
  subCategoryId: string | null;
  sortOrder: number;
  isActive: boolean;
};

const bannerSchema = z.object({
  title: z.string().min(2, "Title is required").max(120),
  subtitle: z.string().max(300).optional(),
  sortOrder: z.number().int(),
});

const labelClass =
  "text-xs font-semibold text-slate-400 uppercase tracking-wider";

const BannerModal = ({
  initialData,
  onClose,
}: {
  initialData: BannerRow | null;
  onClose: () => void;
}) => {
  const queryClient = useQueryClient();
  const isEdit = initialData !== null;

  const [title, setTitle] = useState(initialData?.title ?? "");
  const [subtitle, setSubtitle] = useState(initialData?.subtitle ?? "");
  const [subCategoryId, setSubCategoryId] = useState(
    initialData?.subCategoryId ?? "",
  );
  const [sortOrder, setSortOrder] = useState(initialData?.sortOrder ?? 0);
  const [isActive, setIsActive] = useState(initialData?.isActive ?? true);
  const [imageValue, setImageValue] = useState<string | null | undefined>();
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { data: subs } = useQuery(
    rpc.services.subCategories.list.queryOptions({
      input: { page: 1, pageSize: 100 },
    }),
  );

  const done = async () => {
    await queryClient.invalidateQueries({ queryKey: rpc.banners.key() });
    onClose();
  };

  const createMutation = useMutation(
    rpc.banners.create.mutationOptions({
      meta: { successMessage: "Banner created!" },
      onSuccess: done,
    }),
  );
  const updateMutation = useMutation(
    rpc.banners.update.mutationOptions({
      meta: { successMessage: "Banner updated!" },
      onSuccess: done,
    }),
  );
  const isPending = createMutation.isPending || updateMutation.isPending;

  const handleSubmit = (e: React.SyntheticEvent) => {
    e.preventDefault();
    setErrors({});
    const result = bannerSchema.safeParse({ title, subtitle, sortOrder });
    if (!result.success) {
      const errObj: Record<string, string> = {};
      for (const issue of result.error.issues) {
        errObj[String(issue.path[0])] = issue.message;
      }
      setErrors(errObj);
      return;
    }

    const fields = {
      title: result.data.title,
      subtitle:
        result.data.subtitle === undefined || result.data.subtitle === ""
          ? null
          : result.data.subtitle,
      subCategoryId: subCategoryId === "" ? null : subCategoryId,
      sortOrder: result.data.sortOrder,
      isActive,
    };

    if (isEdit) {
      updateMutation.mutate({
        id: initialData.id,
        ...fields,
        ...(imageValue === undefined ? {} : { image: imageValue }),
      });
    } else {
      createMutation.mutate({ ...fields, image: imageValue ?? null });
    }
  };

  let buttonLabel = "Create Banner";
  if (isPending) {
    buttonLabel = "Saving...";
  } else if (isEdit) {
    buttonLabel = "Update Banner";
  }

  const error = createMutation.error ?? updateMutation.error;

  return (
    <AdminModal title={isEdit ? "Edit Banner" : "Add Banner"} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="banner-title" className={labelClass}>
            Title
          </label>
          <input
            id="banner-title"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
            }}
            className={inputClass(!!errors.title)}
          />
          {errors.title && <ErrorText>{errors.title}</ErrorText>}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="banner-subtitle" className={labelClass}>
            Sub text (optional)
          </label>
          <textarea
            id="banner-subtitle"
            rows={2}
            value={subtitle}
            onChange={(e) => {
              setSubtitle(e.target.value);
            }}
            className={inputClass(!!errors.subtitle)}
          />
          {errors.subtitle && <ErrorText>{errors.subtitle}</ErrorText>}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="banner-sub" className={labelClass}>
            Show on
          </label>
          <select
            id="banner-sub"
            value={subCategoryId}
            onChange={(e) => {
              setSubCategoryId(e.target.value);
            }}
            className={inputClass(false)}
          >
            <option value="">All service pages</option>
            {(subs?.items ?? []).map((sub) => (
              <option key={sub.id} value={sub.id}>
                {sub.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="banner-sort" className={labelClass}>
            Sort order
          </label>
          <input
            id="banner-sort"
            type="number"
            value={sortOrder}
            onChange={(e) => {
              setSortOrder(Number(e.target.value));
            }}
            className={inputClass(false)}
          />
        </div>

        <ImageUploadField
          label="Banner image"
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

        {error !== null && (
          <p className="flex items-center gap-1 text-xs font-medium text-red-600">
            <AlertCircle size={12} /> {error.message}
          </p>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-xl bg-[#ff8f00] py-2.5 text-sm font-bold text-white transition hover:bg-[#e68000] disabled:opacity-50"
        >
          {buttonLabel}
        </button>
      </form>
    </AdminModal>
  );
};

const BannersManager = () => {
  const queryClient = useQueryClient();
  const [modal, setModal] = useState<{ banner: BannerRow | null } | null>(null);
  const [deleting, setDeleting] = useState<BannerRow | null>(null);

  const { data: banners, isLoading } = useQuery(
    rpc.banners.list.queryOptions({ input: undefined }),
  );
  const { data: subs } = useQuery(
    rpc.services.subCategories.list.queryOptions({
      input: { page: 1, pageSize: 100 },
    }),
  );
  const subName = (id: string | null) =>
    id === null
      ? "All service pages"
      : (subs?.items.find((s) => s.id === id)?.name ?? "—");

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: rpc.banners.key() });
  };

  const toggleMutation = useMutation(
    rpc.banners.update.mutationOptions({ onSuccess: refresh }),
  );
  const deleteMutation = useMutation(
    rpc.banners.delete.mutationOptions({
      meta: { successMessage: "Banner deleted" },
      onSuccess: async () => {
        await refresh();
        setDeleting(null);
      },
    }),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Megaphone}
        title="Banners"
        description="Banners shown at the top of the customer service pages."
        actions={
          <button
            type="button"
            onClick={() => {
              setModal({ banner: null });
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#ff8c00] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition-all hover:bg-[#e67e00] active:scale-[0.98]"
          >
            <Plus size={14} className="stroke-[2.5]" />
            <span>Add Banner</span>
          </button>
        }
      />

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="w-full overflow-x-auto">
          <table className="w-full border-collapse whitespace-nowrap text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                <th className="w-28 px-6 py-3">Image</th>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Shown on</th>
                <th className="px-4 py-3">Sort</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {isLoading && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <Loader2 size={20} className="mx-auto animate-spin" />
                  </td>
                </tr>
              )}
              {!isLoading && (banners ?? []).length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="py-12 text-center text-xs font-bold tracking-wide text-slate-400"
                  >
                    No banners yet. Without one, the service page shows its
                    own sub-category.
                  </td>
                </tr>
              )}
              {(banners ?? []).map((banner) => (
                <tr key={banner.id} className="hover:bg-slate-50/50">
                  <td className="px-6 py-3">
                    <div className="flex h-12 w-24 items-center justify-center overflow-hidden rounded-lg bg-slate-100">
                      {banner.image === null ? (
                        <Megaphone size={16} className="text-slate-300" />
                      ) : (
                        <img
                          src={banner.image}
                          alt={banner.title}
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-bold text-slate-800">{banner.title}</p>
                    {banner.subtitle !== null && (
                      <p className="max-w-xs truncate text-xs text-slate-400">
                        {banner.subtitle}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {subName(banner.subCategoryId)}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {banner.sortOrder}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      disabled={toggleMutation.isPending}
                      onClick={() => {
                        toggleMutation.mutate({
                          id: banner.id,
                          isActive: !banner.isActive,
                        });
                      }}
                      className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                        banner.isActive
                          ? "border-emerald-200/70 bg-emerald-50 text-emerald-700"
                          : "border-slate-200 bg-slate-100 text-slate-500"
                      }`}
                    >
                      {banner.isActive ? "Active" : "Inactive"}
                    </button>
                  </td>
                  <td className="px-6 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        aria-label="Edit banner"
                        onClick={() => {
                          setModal({ banner });
                        }}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-orange-50 hover:text-[#ff8c00]"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        type="button"
                        aria-label="Delete banner"
                        onClick={() => {
                          deleteMutation.reset();
                          setDeleting(banner);
                        }}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal !== null && (
        <BannerModal
          initialData={modal.banner}
          onClose={() => {
            setModal(null);
          }}
        />
      )}

      {deleting !== null && (
        <ConfirmDeleteDialog
          title="Delete banner?"
          description={`"${deleting.title}" will be removed from the service pages.`}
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

export default BannersManager;
