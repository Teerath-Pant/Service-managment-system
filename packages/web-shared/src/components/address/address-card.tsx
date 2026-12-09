import {
  Edit2,
  Home,
  Trash2,
} from "lucide-react";
import type { AddressFormData } from "@shared/components/address/address-form";

interface AddressCardProps {
  address: AddressFormData;
  onEdit: (address: AddressFormData) => void;
  onDelete?: (address: AddressFormData) => void;
  distance?: string;
}

const AddressCard = ({
  address,
  onEdit,
  onDelete,
  distance = "Local",
}: AddressCardProps) => (
  <div className="bg-white border border-slate-100 rounded-2xl p-5 flex gap-4 shadow-sm hover:shadow-md transition-shadow duration-200 relative w-full max-w-2xl mx-auto">
    <div className="flex flex-col items-center justify-start pt-1 min-w-12.5 shrink-0 select-none">
      <div className="p-2 bg-slate-50 rounded-full border border-slate-100">
        <Home size={20} className="text-slate-600" />
      </div>
      <span className="text-[11px] font-bold text-slate-500 mt-2 text-center leading-tight">
        {distance}
      </span>
    </div>

  
    <div className="flex-1 space-y-1.5 pr-8">
      <div className="flex items-center gap-2">
        <h4 className="text-base font-bold text-slate-800 capitalize">
          {address.label ?? "Home"}
        </h4>
        {address.isDefault && (
          <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-100">
            Default
          </span>
        )}
      </div>

      <p className="text-sm font-medium text-slate-600 leading-relaxed">
        <span className="font-semibold text-slate-800 block mb-0.5">
          {address.fullName}
        </span>
        {address.addressLine1}
        {address.addressLine2 === null ? "" : `, ${address.addressLine2}`}
        {address.landmark === null ? "" : `, Near ${address.landmark}`},{" "}
        {address.city}, {address.state}
      </p>

      <p className="text-xs font-medium text-slate-500 flex items-center gap-1 pt-0.5">
        Phone number:{" "}
        <span className="text-slate-700 font-semibold">{address.phone}</span>
      </p>
    </div>

    <button
      onClick={() => {
        onEdit(address);
      }}
      className="p-2 border border-slate-200 absolute top-4 right-4 rounded-full text-slate-500 hover:bg-slate-50 hover:text-orange-600 transition-colors"
      title="Edit Address"
    >
      <Edit2 size={14} />
    </button>
    {onDelete && (
      <button
        onClick={() => {
          onDelete(address);
        }}
        className="p-2 border border-slate-200 absolute bottom-4 right-4 rounded-full text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors"
        title="Delete Address"
      >
        <Trash2 size={14} />
      </button>
    )}
  </div>
);
export default AddressCard;
