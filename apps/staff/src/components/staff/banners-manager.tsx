import type {
  BannerOutput,
  CreateBannerInput,
  UpdateBannerInput,
} from "@repo/schemas/banner";
import { rpc } from "@shared/lib/rpc";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Building2,
  Edit2,
  Eye,
  Globe,
  ImageOff,
  Loader2,
  Megaphone,
  Plus,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import type { SyntheticEvent } from "react";
import { z } from "zod";
import { ErrorText, inputClass } from "@/components/staff/shared/form-controls";
import { ConfirmDeleteDialog } from "./shared/confirm-delete-dialog";
import ImageUploadField from "./shared/image-upload-field";
import { PageHeader } from "./shared/page-header";
import StaffModal from "./shared/staff-modal";

const bannerFormSchema = z.object({
  title: z.string().trim().min(1, "Banner title is required"),
  subtitle: z.string().nullable(),
  image: z.string().nullable().optional(),
  subCategoryId: z.string().nullable(),
  sortOrder: z.number().int().min(0, "Sort order must be 0 or greater"),
  isActive: z.boolean(),
});

type BannerFormData = z.infer<typeof bannerFormSchema>;

const getBannerSubmitLabel = (isPending: boolean, isEditing: boolean) => {
  if (isPending) {
    return "Saving...";
  }
  return isEditing ? "Save Changes" : "Create Banner";
};

function BannerCustomerPreview({
  title,
  subtitle,
  image,
  targetLabel,
}: {
  title: string;
  subtitle: string | null;
  image: string | null | undefined;
  targetLabel: string;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Customer Page Preview
        </span>
        <span className="text-[11px] font-semibold text-[#e67300]">
          {targetLabel}
        </span>
      </div>
      <div className="relative overflow-hidden rounded-2xl border border-orange-100 bg-orange-50">
        <div className="absolute inset-y-0 right-0 hidden w-1/2 bg-orange-100/60 sm:block" />
        <div className="relative flex flex-col-reverse items-stretch sm:flex-row sm:items-center">
          <div className="space-y-2 p-4 sm:w-1/2 sm:p-5">
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
              <ShieldCheck size={11} /> 100% Verified
            </span>
            <p className="text-base font-extrabold leading-snug text-slate-900">
              {title.trim() === "" ? "Banner Headline" : title}
            </p>
            {subtitle !== null && subtitle.trim() !== "" && (
              <p className="line-clamp-2 text-xs text-slate-600">{subtitle}</p>
            )}
          </div>
          <div className="flex h-28 items-center justify-center p-2.5 sm:h-36 sm:w-1/2">
            {image === null || image === undefined || image === "" ? (
              <ImageOff className="h-12 w-12 text-orange-200" />
            ) : (
              <img
                src={image}
                alt={title || "Banner preview"}
                className="h-full w-full rounded-xl object-cover"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function BannerModal({
  initial,
  onClose,
}: {
  initial?: BannerOutput | null;
  onClose: () => void;
}) {
  const isEditing = initial !== undefined && initial !== null;
  const [form, setForm] = useState<BannerFormData>({
    title: initial?.title ?? "",
    subtitle: initial?.subtitle ?? null,
    image: initial?.image ?? null,
    subCategoryId: initial?.subCategoryId ?? null,
    sortOrder: initial?.sortOrder ?? 0,
    isActive: initial?.isActive ?? true,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const queryClient = useQueryClient();

  const subCategoriesQuery = useQuery(
    rpc.services.subCategories.list.queryOptions({
      input: { page: 1, pageSize: 100 },
    }),
  );
  const subCategories = subCategoriesQuery.data?.items ?? [];

  const onMutationSuccess = async () => {
    await queryClient.invalidateQueries({ queryKey: rpc.banners.key() });
    onClose();
  };

  const createMutation = useMutation(
    rpc.banners.create.mutationOptions({
      meta: { successMessage: "Banner added" },
      onSuccess: onMutationSuccess,
    }),
  );

  const updateMutation = useMutation(
    rpc.banners.update.mutationOptions({
      meta: { successMessage: "Banner updated" },
      onSuccess: onMutationSuccess,
    }),
  );

  const isPending = createMutation.isPending || updateMutation.isPending;

  const handleSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = bannerFormSchema.safeParse(form);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    if (initial !== undefined && initial !== null) {
      const payload: UpdateBannerInput = {
        id: initial.id,
        title: parsed.data.title,
        subtitle: parsed.data.subtitle,
        image: parsed.data.image ?? null,
        subCategoryId: parsed.data.subCategoryId,
        sortOrder: parsed.data.sortOrder,
        isActive: parsed.data.isActive,
      };
      updateMutation.mutate(payload);
      return;
    }

    const createPayload: CreateBannerInput = {
      title: parsed.data.title,
      subtitle: parsed.data.subtitle,
      image: parsed.data.image ?? null,
      subCategoryId: parsed.data.subCategoryId,
      sortOrder: parsed.data.sortOrder,
      isActive: parsed.data.isActive,
    };
    createMutation.mutate(createPayload);
  };

  return (
    <StaffModal
      title={isEditing ? "Edit Promotional Banner" : "Add Promotional Banner"}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="staff-banner-title"
            className="text-xs font-bold uppercase tracking-wider text-slate-400"
          >
            Title
          </label>
          <input
            id="staff-banner-title"
            type="text"
            value={form.title}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, title: e.target.value }));
            }}
            placeholder="e.g. Summer AC Servicing Deal"
            className={inputClass}
          />
          <ErrorText message={errors.title} />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="staff-banner-subtitle"
            className="text-xs font-bold uppercase tracking-wider text-slate-400"
          >
            Subtitle
          </label>
          <input
            id="staff-banner-subtitle"
            type="text"
            value={form.subtitle ?? ""}
            onChange={(e) => {
              const val = e.target.value;
              setForm((prev) => ({
                ...prev,
                subtitle: val.length > 0 ? val : null,
              }));
            }}
            placeholder="e.g. Flat 20% off on deep foam jet wash"
            className={inputClass}
          />
        </div>

        <ImageUploadField
          label="Banner Artwork"
          existingUrl={initial?.image ?? null}
          onChange={(val) => {
            setForm((prev) => ({ ...prev, image: val ?? null }));
          }}
        />

        <div className="space-y-1.5">
          <label
            htmlFor="staff-banner-subcat"
            className="text-xs font-bold uppercase tracking-wider text-slate-400"
          >
            Target Sub-category (optional)
          </label>
          <select
            id="staff-banner-subcat"
            value={form.subCategoryId ?? ""}
            onChange={(e) => {
              setForm((prev) => ({
                ...prev,
                subCategoryId: e.target.value || null,
              }));
            }}
            className={inputClass}
          >
            <option value="">All Service Pages (Global)</option>
            {subCategories.map((sc) => (
              <option key={sc.id} value={sc.id}>
                {sc.name}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label
              htmlFor="staff-banner-order"
              className="text-xs font-bold uppercase tracking-wider text-slate-400"
            >
              Sort Order
            </label>
            <input
              id="staff-banner-order"
              type="number"
              min={0}
              value={form.sortOrder}
              onChange={(e) => {
                setForm((prev) => ({
                  ...prev,
                  sortOrder: Number(e.target.value || 0),
                }));
              }}
              className={inputClass}
            />
            <ErrorText message={errors.sortOrder} />
          </div>

          <label className="mt-5 flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-bold text-slate-700">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, isActive: e.target.checked }));
              }}
              className="h-4 w-4 rounded accent-[#ff8c00]"
            />
            <span>Active</span>
          </label>
        </div>

        <BannerCustomerPreview
          title={form.title}
          subtitle={form.subtitle}
          image={form.image}
          targetLabel={
            form.subCategoryId !== null && form.subCategoryId !== ""
              ? (subCategories.find((s) => s.id === form.subCategoryId)?.name ??
                "Sub-category")
              : "All Service Pages"
          }
        />

        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-2 text-xs font-bold text-slate-500 transition-colors hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="rounded-xl bg-[#ff8c00] px-5 py-2.5 text-xs font-bold text-white shadow-sm shadow-orange-500/20 transition-colors hover:bg-[#e67e00] disabled:opacity-50"
          >
            {getBannerSubmitLabel(isPending, isEditing)}
          </button>
        </div>
      </form>
    </StaffModal>
  );
}

export default function BannersManager() {
  const [modalTarget, setModalTarget] = useState<"add" | BannerOutput | null>(
    null,
  );
  const [previewTarget, setPreviewTarget] = useState<BannerOutput | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BannerOutput | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const queryClient = useQueryClient();

  const bannersQuery = useQuery(
    rpc.banners.list.queryOptions({ input: undefined }),
  );
  const subCategoriesQuery = useQuery(
    rpc.services.subCategories.list.queryOptions({
      input: { page: 1, pageSize: 100 },
    }),
  );

  const banners = bannersQuery.data ?? [];
  const subCategoryNames = new Map(
    (subCategoriesQuery.data?.items ?? []).map((sc) => [sc.id, sc.name]),
  );

  const toggleMutation = useMutation(
    rpc.banners.update.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries({ queryKey: rpc.banners.key() });
        setTogglingId(null);
      },
      onError: () => {
        setTogglingId(null);
      },
    }),
  );

  const deleteMutation = useMutation(
    rpc.banners.delete.mutationOptions({
      meta: { successMessage: "Banner deleted" },
      onSuccess: async () => {
        await queryClient.invalidateQueries({ queryKey: rpc.banners.key() });
        setDeleteTarget(null);
        setDeleteError(null);
      },
      onError: (err) => {
        setDeleteError(
          err instanceof Error ? err.message : "Failed to delete banner",
        );
      },
    }),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Promotional Banners"
        description="Manage hero carousel and service-page campaign banners."
        icon={Megaphone}
        badge={
          <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-slate-600 shadow-xs ring-1 ring-slate-200/80">
            {banners.length} {banners.length === 1 ? "banner" : "banners"}
          </span>
        }
        actions={
          <button
            type="button"
            onClick={() => {
              setModalTarget("add");
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-[#ff8c00] px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-orange-500/20 transition hover:bg-[#e67e00]"
          >
            <Plus size={16} /> Add Banner
          </button>
        }
      />

      {bannersQuery.isLoading && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-100 bg-white py-16 text-slate-400">
          <Loader2 className="mb-2 h-6 w-6 animate-spin text-[#ff8c00]" />
          <span className="text-xs font-medium">Loading banners...</span>
        </div>
      )}
      {!bannersQuery.isLoading && banners.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-16 text-center text-sm font-medium text-slate-400">
          No banners created yet. Click Add Banner to publish a promotion.
        </div>
      )}
      {!bannersQuery.isLoading && banners.length > 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {banners.map((banner) => {
            const targetLabel =
              banner.subCategoryId !== null && banner.subCategoryId !== ""
                ? (subCategoryNames.get(banner.subCategoryId) ?? "Sub-category")
                : "All Service Pages";
            const isGlobal = banner.franchiseId === null;
            return (
              <div
                key={banner.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm"
              >
                <div className="relative aspect-16/9 w-full bg-slate-100">
                  {banner.image !== null && banner.image !== "" ? (
                    <img
                      src={banner.image}
                      alt={banner.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-slate-300">
                      <ImageOff size={28} />
                    </div>
                  )}
                  <span className="absolute top-3 left-3 rounded-lg bg-slate-900/75 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-xs">
                    Order #{banner.sortOrder}
                  </span>
                  <span
                    className={`absolute top-3 right-3 inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold backdrop-blur-xs ${
                      isGlobal
                        ? "bg-slate-900/75 text-white"
                        : "bg-orange-500/90 text-white"
                    }`}
                  >
                    {isGlobal ? (
                      <>
                        <Globe size={10} /> Global
                      </>
                    ) : (
                      <>
                        <Building2 size={10} /> Franchise
                      </>
                    )}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between gap-4 p-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#ff8c00]">
                      {targetLabel}
                    </p>
                    <h3 className="mt-1 text-base font-bold text-slate-900">
                      {banner.title}
                    </h3>
                    {banner.subtitle !== null && banner.subtitle !== "" && (
                      <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                        {banner.subtitle}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                    {isGlobal ? (
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-500">
                        {banner.isActive ? "Active" : "Inactive"} · View only
                      </span>
                    ) : (
                      <button
                        type="button"
                        role="switch"
                        aria-checked={banner.isActive}
                        aria-label={`Toggle ${banner.title}`}
                        disabled={togglingId === banner.id}
                        onClick={() => {
                          setTogglingId(banner.id);
                          toggleMutation.mutate({
                            id: banner.id,
                            isActive: !banner.isActive,
                          });
                        }}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none disabled:opacity-50 ${
                          banner.isActive ? "bg-emerald-500" : "bg-slate-200"
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition ${
                            banner.isActive ? "translate-x-5" : "translate-x-0"
                          }`}
                        />
                      </button>
                    )}

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label={`Preview ${banner.title}`}
                        onClick={() => {
                          setPreviewTarget(banner);
                        }}
                        className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-orange-50 hover:text-[#e67300]"
                      >
                        <Eye size={15} />
                      </button>
                      {!isGlobal && (
                        <>
                          <button
                            type="button"
                            aria-label={`Edit ${banner.title}`}
                            onClick={() => {
                              setModalTarget(banner);
                            }}
                            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                          >
                            <Edit2 size={15} />
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete ${banner.title}`}
                            onClick={() => {
                              setDeleteError(null);
                              setDeleteTarget(banner);
                            }}
                            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={15} />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modalTarget !== null && (
        <BannerModal
          initial={modalTarget === "add" ? null : modalTarget}
          onClose={() => {
            setModalTarget(null);
          }}
        />
      )}

      {previewTarget !== null && (
        <StaffModal
          title="Customer Banner Preview"
          onClose={() => {
            setPreviewTarget(null);
          }}
        >
          <div className="space-y-4">
            <BannerCustomerPreview
              title={previewTarget.title}
              subtitle={previewTarget.subtitle}
              image={previewTarget.image}
              targetLabel={
                previewTarget.subCategoryId !== null &&
                previewTarget.subCategoryId !== ""
                  ? (subCategoryNames.get(previewTarget.subCategoryId) ??
                    "Sub-category")
                  : "All Service Pages"
              }
            />
            <p className="text-xs text-slate-500">
              {previewTarget.franchiseId === null
                ? "Managed by Super Admin globally across the platform."
                : "Shown on your franchise area's customer service pages."}
            </p>
          </div>
        </StaffModal>
      )}

      {deleteTarget !== null && (
        <ConfirmDeleteDialog
          title={`Delete "${deleteTarget.title}"?`}
          description="This promotional banner will be permanently removed from customer pages."
          pending={deleteMutation.isPending}
          error={deleteError}
          onConfirm={() => {
            deleteMutation.mutate({ id: deleteTarget.id });
          }}
          onClose={() => {
            setDeleteTarget(null);
            setDeleteError(null);
          }}
        />
      )}
    </div>
  );
}
