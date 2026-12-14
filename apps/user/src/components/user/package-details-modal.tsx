import {
  CalendarCheck,
  Clock,
  IndianRupee,
  PackageSearch,
  Percent,
  ShoppingBag,
} from "lucide-react";

export interface PackageDetailsData {
  id: string;
  name: string;
  description: string | null;
  durationMinutes: number;
  basePrice: string;
  discountPrice: string | null;
  taxPercentage: string;
}

interface PackageDetailsModalProps {
  pkg: PackageDetailsData;
  imageSrc?: string | null;
  quantity: number;
  onAdd: () => void;
  onDecrease: () => void;
  onBook: () => void;
}

const PackageDetailsModal = ({
  pkg,
  imageSrc,
  quantity,
  onAdd,
  onDecrease,
  onBook,
}: PackageDetailsModalProps) => {
  const price = Number(pkg.discountPrice ?? pkg.basePrice);
  const hasDiscount = pkg.discountPrice !== null && pkg.discountPrice !== "";

  return (
    <div className="space-y-6">
      <div className="w-full h-48 rounded-xl overflow-hidden bg-slate-50 border border-slate-100 flex items-center justify-center">
        {imageSrc !== null && imageSrc !== undefined ? (
          <img
            src={imageSrc}
            alt={pkg.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <PackageSearch className="w-12 h-12 text-slate-300" />
        )}
      </div>

      <div>
        <h2 className="text-2xl font-bold text-slate-900">{pkg.name}</h2>
        {pkg.description !== null && (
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

      <div className="pt-2 border-t border-slate-100 space-y-2">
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
        <button
          type="button"
          onClick={onBook}
          className="w-full flex items-center justify-center gap-2 bg-[#ff8c00] hover:bg-orange-600 text-white font-bold py-3 rounded-xl transition-all active:scale-[0.98]"
        >
          <CalendarCheck size={16} /> Book Now
        </button>
      </div>
    </div>
  );
};

export default PackageDetailsModal;
