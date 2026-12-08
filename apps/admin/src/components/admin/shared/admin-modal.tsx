import { X } from "lucide-react";

interface AdminModalProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

const AdminModal = ({ title, onClose, children }: AdminModalProps) => (
  <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
    <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <h3 className="text-base font-bold text-slate-800">{title}</h3>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-slate-600"
        >
          <X size={18} />
        </button>
      </div>
      {children}
    </div>
  </div>
);

export default AdminModal;
