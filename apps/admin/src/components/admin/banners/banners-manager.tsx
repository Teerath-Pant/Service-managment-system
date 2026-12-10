import { useState } from "react";
import {
  CheckCircle2,
  Edit2,
  ExternalLink,
  Image as ImageIcon,
  Layers,
  Megaphone,
  Plus,
  Tag,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import BannerFormModal from "@/components/admin/banners/banner-form-modal";
import {
  loadStoredBanners,
  saveStoredBanners,
} from "@/components/admin/banners/banner-types";
import type {
  BannerItem,
  BannerKind,
} from "@/components/admin/banners/banner-types";
import { PageHeader } from "@/components/admin/shared/page-header";
import { StatCard } from "@/components/admin/shared/stat-card";

type KindFilter = "all" | BannerKind;

export default function BannersManager() {
  const [items, setItems] = useState<BannerItem[]>(() => loadStoredBanners());
  const [filter, setFilter] = useState<KindFilter>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<BannerItem>();
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const persist = (next: BannerItem[]) => {
    const sorted = next.toSorted((a, b) => a.sortOrder - b.sortOrder);
    setItems(sorted);
    saveStoredBanners(sorted);
  };

  const handleSave = (item: BannerItem) => {
    const exists = items.some((x) => x.id === item.id);
    const next = exists
      ? items.map((x) => (x.id === item.id ? item : x))
      : [item, ...items];
    persist(next);
    setModalOpen(false);
    setEditing(undefined);
    toast.success(
      exists ? "Banner / offer updated" : "Banner / offer added",
    );
  };

  const handleToggleActive = (id: string) => {
    const next = items.map((x) =>
      x.id === id ? { ...x, isActive: !x.isActive } : x,
    );
    persist(next);
    toast.success("Visibility updated");
  };

  const handleDelete = (id: string) => {
    persist(items.filter((x) => x.id !== id));
    setConfirmDeleteId(null);
    toast.success("Banner / offer removed");
  };

  const visibleItems =
    filter === "all" ? items : items.filter((item) => item.kind === filter);
  const offersCount = items.filter((i) => i.kind === "offer").length;
  const adsCount = items.filter((i) => i.kind === "advertisement").length;

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Megaphone}
        title="Banners & Offers"
        description="Manage multiple promotional offers, discounts, and advertisement banners."
        badge={
          <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
            {items.length} total
          </span>
        }
        actions={
          <button
            type="button"
            onClick={() => {
              setEditing(undefined);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#ff8c00] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition-all hover:bg-[#e67e00] active:scale-[0.98]"
          >
            <Plus size={14} className="stroke-[2.5]" />
            <span>Add Banner / Offer</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Banners & Offers"
          value={items.length}
          note={`${items.filter((i) => i.isActive).length} currently active`}
          badge="All"
          icon={Layers}
          tone="orange"
        />
        <StatCard
          label="Offers & Discounts"
          value={offersCount}
          note="Promotional discount cards"
          badge="Offers"
          icon={Tag}
          tone="emerald"
        />
        <StatCard
          label="Advertisements"
          value={adsCount}
          note="Promotional ad banners"
          badge="Ads"
          icon={Megaphone}
          tone="indigo"
        />
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1.5 rounded-xl border border-slate-200/80 bg-white p-1 shadow-xs">
          {(
            [
              { key: "all", label: "All" },
              { key: "offer", label: "Offers & Discounts" },
              { key: "advertisement", label: "Advertisements" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setFilter(tab.key);
              }}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                filter === tab.key
                  ? "bg-[#ff8c00] text-white"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold text-slate-500">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
          Saved locally in Admin UI
        </span>
      </div>

      {/* Cards Grid */}
      {visibleItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-[#ff8c00]">
            <Megaphone className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800">
              No banners or offers added yet
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Click &ldquo;Add Banner / Offer&rdquo; to create promotional offers, discounts, or advertisements.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditing(undefined);
              setModalOpen(true);
            }}
            className="mt-1 inline-flex items-center gap-1.5 rounded-xl bg-[#ff8c00] px-4 py-2 text-xs font-bold text-white hover:bg-[#e67e00]"
          >
            <Plus size={14} />
            <span>Create First Banner / Offer</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {visibleItems.map((item) => (
            <div
              key={item.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              {/* Banner visual preview */}
              <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                {item.image !== null && item.image !== "" ? (
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-linear-to-br from-orange-50 to-amber-50 text-orange-300">
                    <ImageIcon className="h-8 w-8" />
                    <span className="text-[11px] font-semibold">No image</span>
                  </div>
                )}

                <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide shadow-xs ${
                      item.kind === "offer"
                        ? "bg-emerald-600 text-white"
                        : "bg-indigo-600 text-white"
                    }`}
                  >
                    {item.kind === "offer" ? "Offer" : "Advertisement"}
                  </span>
                  {item.label !== "" && (
                    <span className="rounded-full bg-[#ff8c00] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white shadow-xs">
                      {item.label}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    handleToggleActive(item.id);
                  }}
                  className={`absolute top-3 right-3 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide shadow-xs ${
                    item.isActive
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-slate-200 bg-white text-slate-500"
                  }`}
                >
                  {item.isActive ? "Active" : "Inactive"}
                </button>
              </div>

              {/* Card Body */}
              <div className="flex flex-1 flex-col justify-between p-5">
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-slate-900">
                      {item.title}
                    </h3>
                    <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-500">
                      #{item.sortOrder}
                    </span>
                  </div>
                  {item.priceText !== "" && (
                    <p className="text-xs font-extrabold text-[#e67300]">
                      {item.priceText}
                    </p>
                  )}
                  {item.description !== "" && (
                    <p className="line-clamp-2 text-xs leading-relaxed text-slate-500">
                      {item.description}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                    <span className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-slate-700">
                      {item.ctaText}
                    </span>
                    {item.ctaLink !== "" && (
                      <span className="inline-flex max-w-32 items-center gap-1 truncate text-slate-400">
                        <ExternalLink size={11} />
                        {item.ctaLink}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {confirmDeleteId === item.id ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            handleDelete(item.id);
                          }}
                          className="rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-rose-700"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmDeleteId(null);
                          }}
                          className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-200"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          aria-label="Edit banner"
                          onClick={() => {
                            setEditing(item);
                            setModalOpen(true);
                          }}
                          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-orange-50 hover:text-[#ff8c00]"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          type="button"
                          aria-label="Delete banner"
                          onClick={() => {
                            setConfirmDeleteId(item.id);
                          }}
                          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 size={14} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <BannerFormModal
          initialData={editing}
          onSave={handleSave}
          onClose={() => {
            setModalOpen(false);
            setEditing(undefined);
          }}
        />
      )}
    </div>
  );
}
