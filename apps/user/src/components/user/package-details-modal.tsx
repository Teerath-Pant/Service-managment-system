import { useQuery } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  IndianRupee,
  Loader2,
  PackageSearch,
  Percent,
  ShoppingBag,
} from "lucide-react";

export interface PackageDetailsData {
  id: string;
  name: string;
  description: string | null;
  image?: string | null;
  durationMinutes: number;
  basePrice: string;
  discountPrice: string | null;
  taxPercentage: string;
}

interface PackageDetailsModalProps {
  pkg: PackageDetailsData;
  imageSrc?: string | null;
  categoryName?: string;
  subCategoryName?: string;
  quantity: number;
  /** Add-ons currently picked for this package (in the cart or about to be). */
  selectedAddonIds: string[];
  onToggleAddon: (addon: { addonId: string; name: string; price: string }) => void;
  onAdd: () => void;
  onDecrease: () => void;
  onBook?: () => void;
}

const PackageDetailsModal = ({
  pkg,
  imageSrc,
  categoryName,
  subCategoryName,
  quantity,
  selectedAddonIds,
  onToggleAddon,
  onAdd,
  onDecrease,
  onBook,
}: PackageDetailsModalProps) => {
  const basePrice = Number(pkg.basePrice);
  const price = Number(pkg.discountPrice ?? pkg.basePrice);
  const hasDiscount =
    pkg.discountPrice !== null &&
    pkg.discountPrice !== "" &&
    price < basePrice;
  const resolvedImage = imageSrc ?? pkg.image ?? null;

  const { data: featuresData, isLoading: featuresLoading } = useQuery(
    rpc.services.packages.features.list.queryOptions({
      input: { page: 1, pageSize: 50, package: { id: pkg.id } },
    }),
  );
  const { data: addonsData, isLoading: addonsLoading } = useQuery(
    rpc.services.packages.addons.list.queryOptions({
      input: { page: 1, pageSize: 50, package: { id: pkg.id } },
    }),
  );
  const features = (featuresData?.items ?? []).toSorted(
    (a, b) => a.displayOrder - b.displayOrder,
  );
  const addons = (addonsData?.items ?? []).filter((a) => a.isActive);
  // Same as the cart and the server: add-ons are added once, not per unit.
  let addonsTotal = 0;
  for (const addon of addons) {
    if (selectedAddonIds.includes(addon.id)) {
      addonsTotal += Number(addon.price);
    }
  }
  const total = price * Math.max(quantity, 1) + addonsTotal;

  return (
    <div className="space-y-6">
      <div className="w-full h-48 sm:h-52 rounded-2xl overflow-hidden bg-slate-50 border border-slate-100 flex items-center justify-center">
        {resolvedImage !== null && resolvedImage !== "" ? (
          <img
            src={resolvedImage}
            alt={pkg.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <PackageSearch className="w-12 h-12 text-slate-300" />
        )}
      </div>

      <div>
        {(categoryName !== undefined && categoryName !== "") ||
        (subCategoryName !== undefined && subCategoryName !== "") ? (
          <div className="mb-2 flex flex-wrap items-center gap-1.5">
            {categoryName !== undefined && categoryName !== "" && (
              <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-bold text-[#e67300] ring-1 ring-orange-200/70">
                {categoryName}
              </span>
            )}
            {subCategoryName !== undefined && subCategoryName !== "" && (
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                {subCategoryName}
              </span>
            )}
            {hasDiscount && (
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                Save ₹{basePrice - price}
              </span>
            )}
          </div>
        ) : (
          hasDiscount && (
            <span className="mb-2 inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
              Save ₹{basePrice - price}
            </span>
          )
        )}
        <h2 className="text-2xl font-bold text-slate-900">{pkg.name}</h2>
        {pkg.description !== null && pkg.description !== "" && (
          <p className="text-sm text-slate-500 mt-2 leading-relaxed">
            {pkg.description}
          </p>
        )}
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="bg-slate-50 rounded-xl p-3 text-center">
          <IndianRupee size={16} className="mx-auto text-[#ff8c00] mb-1" />
          <p className="text-sm font-bold text-slate-800">₹{price}</p>
          {hasDiscount && (
            <p className="text-[11px] text-slate-400 line-through">
              ₹{pkg.basePrice}
            </p>
          )}
          <p className="text-[10px] text-slate-400 mt-0.5">Price</p>
        </div>
        <div className="bg-slate-50 rounded-xl p-3 text-center">
          <Clock size={16} className="mx-auto text-[#ff8c00] mb-1" />
          <p className="text-sm font-bold text-slate-800">
            {pkg.durationMinutes} mins
          </p>
          <p className="text-[10px] text-slate-400 mt-0.5">Duration</p>
        </div>
        <div className="bg-slate-50 rounded-xl p-3 text-center">
          <Percent size={16} className="mx-auto text-[#ff8c00] mb-1" />
          <p className="text-sm font-bold text-slate-800">
            {Number(pkg.taxPercentage)}%
          </p>
          <p className="text-[10px] text-slate-400 mt-0.5">GST included</p>
        </div>
      </div>

      {(featuresLoading || features.length > 0) && (
        <div className="space-y-2">
          <h3 className="text-sm font-bold text-slate-900">What&apos;s included</h3>
          {featuresLoading ? (
            <div className="flex items-center gap-2 text-xs text-slate-400 py-1">
              <Loader2 size={14} className="animate-spin text-[#ff8c00]" />
              Loading inclusions...
            </div>
          ) : (
            <ul className="space-y-1.5">
              {features.map((feature) => (
                <li
                  key={feature.id}
                  className="flex gap-2 text-sm text-slate-600"
                >
                  <CheckCircle2
                    size={16}
                    className="mt-0.5 shrink-0 text-emerald-500"
                  />
                  {feature.title}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {(addonsLoading || addons.length > 0) && (
        <div className="space-y-2">
          <h3 className="text-sm font-bold text-slate-900">Add-ons</h3>
          {addonsLoading ? (
            <div className="flex items-center gap-2 text-xs text-slate-400 py-1">
              <Loader2 size={14} className="animate-spin text-[#ff8c00]" />
              Loading add-ons...
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
              {addons.map((addon) => {
                const checked = selectedAddonIds.includes(addon.id);
                return (
                  <li key={addon.id}>
                    <label className="flex cursor-pointer items-center gap-3 px-3 py-2 text-sm hover:bg-slate-50">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {
                          onToggleAddon({
                            addonId: addon.id,
                            name: addon.name,
                            price: addon.price,
                          });
                        }}
                        className="h-4 w-4 accent-[#ff8c00]"
                      />
                      <span className="min-w-0 flex-1 text-slate-700">
                        {addon.name}
                      </span>
                      <span className="font-semibold text-slate-900">
                        +₹{Number(addon.price)}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      <div className="pt-2 border-t border-slate-100 space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold text-slate-600">
            Total
            {quantity > 1 ? ` (${quantity} × ₹${price}` : ""}
            {quantity > 1 && addonsTotal > 0 ? " + add-ons)" : ""}
            {quantity > 1 && addonsTotal === 0 ? ")" : ""}
          </span>
          <span className="text-lg font-extrabold text-slate-900">
            ₹{total}
          </span>
        </div>
        {quantity > 0 ? (
          <div className="w-full flex items-center justify-between bg-slate-50 border border-slate-200 rounded-xl p-2">
            <button
              type="button"
              onClick={onDecrease}
              className="w-9 h-9 flex items-center justify-center bg-white border border-slate-200 rounded-lg text-[#ff8c00] font-bold hover:bg-slate-100"
            >
              -
            </button>
            <span className="font-bold text-slate-800">{quantity} in cart</span>
            <button
              type="button"
              onClick={onAdd}
              className="w-9 h-9 flex items-center justify-center bg-white border border-slate-200 rounded-lg text-[#ff8c00] font-bold hover:bg-slate-100"
            >
              +
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onAdd}
            className="w-full flex items-center justify-center gap-2 bg-white border border-[#ff8c00] text-[#ff8c00] hover:bg-orange-50 font-bold py-3 rounded-xl transition-all active:scale-[0.98]"
          >
            <ShoppingBag size={16} /> Add to Cart
          </button>
        )}
        {onBook && (
          <button
            type="button"
            onClick={onBook}
            className="w-full flex items-center justify-center gap-2 bg-[#ff8c00] hover:bg-orange-600 text-white font-bold py-3 rounded-xl transition-all active:scale-[0.98]"
          >
            <CalendarCheck size={16} /> Book Now
          </button>
        )}
      </div>
    </div>
  );
};

export default PackageDetailsModal;
