import { X } from "lucide-react";
import type { ReactNode } from "react";

interface StaffModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

const StaffModal = ({ title, onClose, children }: StaffModalProps) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
    <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
      <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-6 py-4">
        <h3 className="text-base font-bold text-slate-800">{title}</h3>
        <button
          type="button"
          aria-label="Close modal"
          onClick={onClose}
          className="text-slate-400 hover:text-slate-600"
        >
          <X size={18} />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-6 space-y-4">{children}</div>
    </div>
  </div>
);

export default StaffModal;
