import { fileToBase64 } from "@shared/lib/file-to-base64";
import { ImagePlus, Trash2 } from "lucide-react";
import { useState } from "react";
import type { ChangeEvent } from "react";

interface ImageUploadFieldProps {
  label: string;
  existingUrl: string | null;
  onChange: (value: string | null | undefined) => void;
}

export function ImageUploadField({
  label,
  existingUrl,
  onChange,
}: ImageUploadFieldProps) {
  const [preview, setPreview] = useState<string | null>(existingUrl);
  const [removed, setRemoved] = useState(false);

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }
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
      <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
        {label}
      </span>
      {preview !== null && !removed ? (
        <div className="flex items-center gap-3">
          <img
            src={preview}
            alt="Preview"
            className="h-16 w-16 rounded-xl border border-slate-200 object-cover"
          />
          <button
            type="button"
            aria-label={`Remove ${label}`}
            onClick={handleRemove}
            className="rounded-lg p-2 text-rose-500 transition-colors hover:bg-rose-50"
          >
            <Trash2 size={14} />
          </button>
        </div>
      ) : (
        <label className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-xl bg-orange-50 px-3.5 py-2.5 text-xs font-semibold text-orange-700 transition hover:bg-orange-100">
          <ImagePlus size={14} />
          <span>Upload Image</span>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              void handleFile(e);
            }}
            className="hidden"
          />
        </label>
      )}
    </div>
  );
}
