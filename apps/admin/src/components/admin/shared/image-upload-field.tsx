import { useState } from "react";
import { fileToBase64 } from "@shared/lib/file-to-base64";
import { ImagePlus, Trash2 } from "lucide-react";

interface ImageUploadFieldProps {
  label: string;
  existingUrl: string | null;
  onChange: (value: string | null | undefined) => void;
}

const ImageUploadField = ({ label, existingUrl, onChange }: ImageUploadFieldProps) => {
  const [preview, setPreview] = useState<string | null>(existingUrl);
  const [removed, setRemoved] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {return;}
    const base64 = await fileToBase64(file);
    setPreview(base64);
    setRemoved(false);
    onChange(base64);
  };

  const handleRemove = () => {
    setPreview(null);
    setRemoved(true);
    onChange(null);
  };

  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{label}</label>
      {preview !== null && !removed ? (
        <div className="flex items-center gap-3">
          <img src={preview} alt="preview" className="w-16 h-16 rounded-xl object-cover border border-slate-200" />
          <button type="button" onClick={handleRemove} className="text-rose-500 hover:bg-rose-50 p-2 rounded-lg">
            <Trash2 size={14} />
          </button>
        </div>
      ) : (
        <label className="flex items-center gap-2 text-xs font-semibold text-orange-600 bg-orange-50 hover:bg-orange-100 px-3 py-2.5 rounded-xl cursor-pointer w-fit transition">
          <ImagePlus size={14} /> Upload Image
          <input type="file" accept="image/*" onChange={(e)=>{void handleFile(e)}} className="hidden" />
        </label>
      )}
    </div>
  );
};

export default ImageUploadField;