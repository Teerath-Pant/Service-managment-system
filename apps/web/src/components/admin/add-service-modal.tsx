import { X, Upload, Image as ImageIcon } from "lucide-react";
import { useState } from "react";
import type { FormEventHandler } from "react";

export type AdminService = {
  id: string;
  name: string;
  description: string;
  status: "Active" | "Inactive";
  image?: string;
};

type Props = {
  onClose: () => void;
  onSave: (service: Omit<AdminService, "id">) => void;
  initialData?: AdminService | null;
};

export default function AddServiceModal({
  onClose,
  onSave,
  initialData,
}: Props) {
  const [name, setName] = useState(initialData?.name ?? "");
  const [description, setDescription] = useState(
    initialData?.description ?? "",
  );
  const [status, setStatus] = useState<"Active" | "Inactive">(
    initialData?.status ?? "Active",
  );
  const [imagePreview, setImagePreview] = useState(initialData?.image ?? "");

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setImagePreview(url);
    }
  };
// eslint-disable-next-line typescript/no-deprecated
  const handleSubmit: FormEventHandler<HTMLFormElement> = (e) => {
    e.preventDefault();
    if (!name.trim() || !description.trim()) {return;}
    onSave({
      name,
      description,
      status,
      image: imagePreview,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md my-8">
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-xl font-semibold text-[#1f2937]">
            {initialData ? "Edit Service" : "Add New Service"}
          </h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label htmlFor="service-name" className="block text-sm font-medium text-gray-700 mb-1">
              Service Name
            </label>
            <input
              id="service-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
              }}
              placeholder="e.g., Home Services"
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ff8c00] focus:border-transparent transition-all"
              required
            />
          </div>

          <div>
            <label htmlFor="service-image" className="block text-sm font-medium text-gray-700 mb-1">
              Service Image
            </label>
            <div className="flex items-center space-x-4">
              <div className="h-16 w-16 rounded-lg bg-gray-50 border border-gray-200 flex items-center justify-center overflow-hidden shrink-0">
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <ImageIcon className="w-6 h-6 text-gray-400" />
                )}
              </div>
              <label className="flex-1 cursor-pointer">
                <div className="flex items-center justify-center px-4 py-2 border border-dashed border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                  <Upload className="w-4 h-4 mr-2 text-gray-500" />
                  <span className="text-sm text-gray-600 font-medium">
                    Choose file...
                  </span>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
            id="description"
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
              }}
              placeholder="Detailed description of the service..."
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ff8c00] focus:border-transparent transition-all min-h-20 resize-y"
              required
            />
          </div>

          <div>
            <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              value={status}
              // onChange={(e) => setStatus(e.target.value as "Active" | "Inactive")}
              onChange={(e) => {
                const {value} = e.target;

                if (value === "Active" || value === "Inactive") {
                  setStatus(value);
                }
              }}
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ff8c00] focus:border-transparent transition-all bg-white"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          <div className="pt-4 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-[#ff8c00] hover:bg-orange-600 rounded-lg transition-colors shadow-sm"
            >
              {initialData ? "Save Changes" : "Save Service"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
