import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { AlertCircle, ImagePlus, X } from "lucide-react";
import { fileToBase64 } from "@shared/lib/file-to-base64";
import StarRating from "@shared/components/review/star-rating";

interface ReviewFormProps {
  bookingId: string;
  onSuccess: () => void;
  onCancel: () => void;
}

const ReviewForm = ({ bookingId, onSuccess, onCancel }: ReviewFormProps) => {
  const queryClient = useQueryClient();
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [error, setError] = useState("");

  const createMutation = useMutation(
    rpc.reviews.create.mutationOptions({
      meta: { successMessage: "Thanks for your feedback!" },
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: rpc.reviews.getMyReviews.queryKey({ input: {} }),
        });
        onSuccess();
      },
    }),
  );

  const handleAddImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {return;}
    const base64 = await fileToBase64(file);
    setImages((prev) => [...prev, base64]);
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  // eslint-disable-next-line typescript/no-deprecated
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (rating < 1) {
      setError("Please select a rating");
      return;
    }

    createMutation.mutate({
      bookingId,
      rating,
      review: reviewText.trim() || undefined,
      images: images.length > 0 ? images : undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-base font-bold text-slate-800">
        Rate your experience
      </h3>

      <div className="flex flex-col items-center gap-2 py-2">
        <StarRating value={rating} onChange={setRating} size={32} />
        <span className="text-xs text-slate-400">
          {rating === 0 ? "Tap a star to rate" : `${rating} out of 5`}
        </span>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="review" className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
          Write a review (optional)
        </label>
        <textarea
          id="review"
          rows={4}
          value={reviewText}
          onChange={(e) => {
            setReviewText(e.target.value);
          }}
          placeholder="How was the service?"
          className="w-full text-sm font-medium text-slate-800 bg-slate-50/50 px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#ff8f00]"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="images" className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
          Add photos (optional)
        </label>
        <div className="flex flex-wrap gap-2">
          {images.map((img, i) => (
            <div key={i} className="relative w-16 h-16">
              <img
                src={img}
                alt=""
                className="w-full h-full object-cover rounded-lg border border-slate-200"
              />
              <button
                type="button"
                onClick={() => {
                  handleRemoveImage(i);
                }}
                className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white rounded-full p-0.5"
              >
                <X size={10} />
              </button>
            </div>
          ))}
          <label className="w-16 h-16 flex items-center justify-center border-2 border-dashed border-slate-200 rounded-lg cursor-pointer hover:border-[#ff8f00] transition">
            <ImagePlus size={18} className="text-slate-400" />
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                void handleAddImage(e);
              }}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {(error || createMutation.isError) && (
        <p className="text-red-600 text-xs font-medium flex items-center gap-1">
          <AlertCircle size={12} /> {error || createMutation.error?.message}
        </p>
      )}

      <div className="flex gap-2 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 rounded-xl text-sm transition"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={createMutation.isPending}
          className="flex-1 bg-[#ff8f00] hover:bg-[#e68000] text-white font-bold py-2.5 rounded-xl text-sm transition disabled:opacity-50"
        >
          {createMutation.isPending ? "Submitting..." : "Submit Review"}
        </button>
      </div>
    </form>
  );
};

export default ReviewForm;
