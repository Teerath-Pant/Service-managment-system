import { useState } from "react";
import { fileToBase64 } from "@shared/lib/file-to-base64";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@shared/components/ui/dialog";
import {
  AlertCircle,
  ImagePlus,
  Link2,
  Megaphone,
  Tag,
  Trash2,
} from "lucide-react";
import type {
  BannerItem,
  BannerKind,
} from "@/components/admin/banners/banner-types";

type BannerFormModalProps = {
  initialData?: BannerItem;
  onSave: (item: BannerItem) => void;
  onClose: () => void;
};

export default function BannerFormModal({
  initialData,
  onSave,
  onClose,
}: BannerFormModalProps) {
  const [kind, setKind] = useState<BannerKind>(initialData?.kind ?? "offer");
  const [label, setLabel] = useState(initialData?.label ?? "");
  const [title, setTitle] = useState(initialData?.title ?? "");
  const [priceText, setPriceText] = useState(initialData?.priceText ?? "");
  const [description, setDescription] = useState(
    initialData?.description ?? "",
  );
  const [ctaText, setCtaText] = useState(initialData?.ctaText ?? "Book now");
  const [ctaLink, setCtaLink] = useState(initialData?.ctaLink ?? "");
  const [image, setImage] = useState<string | null>(initialData?.image ?? null);
  const [imageUrlInput, setImageUrlInput] = useState(
    initialData?.image !== null &&
      initialData?.image !== undefined &&
      initialData.image.startsWith("http")
      ? initialData.image
      : "",
  );
  const [sortOrder, setSortOrder] = useState(
    String(initialData?.sortOrder ?? 0),
  );
  const [isActive, setIsActive] = useState(initialData?.isActive ?? true);
  const [error, setError] = useState("");

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }
    const base64 = await fileToBase64(file);
    setImage(base64);
    setImageUrlInput("");
  };

  // eslint-disable-next-line typescript/no-deprecated
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!title.trim()) {
      setError("Title is required");
      return;
    }

    const parsedOrder = Number.parseInt(sortOrder, 10);
    const resolvedImage =
      imageUrlInput.trim() === "" ? image : imageUrlInput.trim();

    onSave({
      id: initialData?.id ?? crypto.randomUUID(),
      kind,
      label: label.trim(),
      title: title.trim(),
      description: description.trim(),
      priceText: priceText.trim(),
      ctaText: ctaText.trim() === "" ? "Book now" : ctaText.trim(),
      ctaLink: ctaLink.trim(),
      image: resolvedImage,
      sortOrder: Number.isNaN(parsedOrder) ? 0 : Math.max(0, parsedOrder),
      isActive,
      createdAt: initialData?.createdAt ?? new Date().toISOString(),
    });
  };

  const previewImage =
    imageUrlInput.trim() === "" ? image : imageUrlInput.trim();

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-bold text-slate-900">
            <Megaphone size={18} className="text-[#ff8c00]" />
            <span>
              {initialData ? "Edit Banner / Offer" : "Add Banner or Offer"}
            </span>
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Add promotional offers, discounts, or advertisement banners with custom labels and pricing.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-1">
          {/* Type selector */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Type
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setKind("offer");
                }}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                  kind === "offer"
                    ? "border-[#ff8c00] bg-orange-50 text-[#e67300]"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Tag size={14} />
                <span>Offer / Discount</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setKind("advertisement");
                }}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                  kind === "advertisement"
                    ? "border-[#ff8c00] bg-orange-50 text-[#e67300]"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Megaphone size={14} />
                <span>Advertisement / Banner</span>
              </button>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Label / Badge (optional)">
              <input
                value={label}
                onChange={(e) => {
                  setLabel(e.target.value);
                }}
                placeholder="e.g. 40% OFF or SPONSORED"
                className={inputClass}
              />
            </Field>
            <Field label="Price / Offer Text (optional)">
              <input
                value={priceText}
                onChange={(e) => {
                  setPriceText(e.target.value);
                }}
                placeholder="e.g. Starting at ₹569"
                className={inputClass}
              />
            </Field>
          </div>

          <Field label="Title">
            <input
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
              }}
              placeholder="e.g. Sofa Deep Cleaning"
              className={inputClass}
            />
          </Field>

          <Field label="Description (optional)">
            <textarea
              rows={2}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
              }}
              placeholder="Short details about the offer, discount, or advertisement..."
              className={inputClass}
            />
          </Field>

          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Button Text">
              <input
                value={ctaText}
                onChange={(e) => {
                  setCtaText(e.target.value);
                }}
                placeholder="Book now"
                className={inputClass}
              />
            </Field>
            <Field label="Target Link (optional)">
              <input
                value={ctaLink}
                onChange={(e) => {
                  setCtaLink(e.target.value);
                }}
                placeholder="/service?slug=ac"
                className={inputClass}
              />
            </Field>
            <Field label="Display Order">
              <input
                type="number"
                min={0}
                value={sortOrder}
                onChange={(e) => {
                  setSortOrder(e.target.value);
                }}
                className={inputClass}
              />
            </Field>
          </div>

          {/* Image Upload or URL */}
          <div className="space-y-2 rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Banner / Offer Image
            </span>

            <div className="flex flex-wrap items-center gap-2.5">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-orange-50 px-3 py-2 text-xs font-bold text-[#e67300] ring-1 ring-orange-200/80 transition hover:bg-orange-100">
                <ImagePlus size={14} />
                <span>Upload Image</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    void handleFileChange(e);
                  }}
                  className="hidden"
                />
              </label>
              <span className="text-xs font-semibold text-slate-400">or</span>
              <div className="relative min-w-48 flex-1">
                <Link2
                  size={14}
                  className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
                />
                <input
                  value={imageUrlInput}
                  onChange={(e) => {
                    setImageUrlInput(e.target.value);
                  }}
                  placeholder="Paste image URL (https://...)"
                  className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-8 text-xs font-medium text-slate-800 focus:border-[#ff8c00] focus:outline-none"
                />
              </div>
              {previewImage !== null && previewImage !== "" && (
                <button
                  type="button"
                  aria-label="Remove image"
                  onClick={() => {
                    setImage(null);
                    setImageUrlInput("");
                  }}
                  className="rounded-lg border border-rose-200 bg-rose-50 p-2 text-rose-600 hover:bg-rose-100"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>

            {previewImage !== null && previewImage !== "" && (
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <img
                  src={previewImage}
                  alt="Banner preview"
                  className="h-32 w-full object-cover"
                />
              </div>
            )}
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-sm font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => {
                setIsActive(e.target.checked);
              }}
              className="h-4 w-4 accent-[#ff8c00]"
            />
            Show as active
          </label>

          {error !== "" && (
            <p className="flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
              <AlertCircle size={13} />
              <span>{error}</span>
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#ff8c00] px-5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#e67e00]"
            >
              {initialData ? "Save Changes" : "Add Item"}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 text-sm font-medium text-slate-800 focus:border-[#ff8c00] focus:bg-white focus:outline-none transition-all";

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
        {label}
      </label>
      {children}
    </div>
  );
}
