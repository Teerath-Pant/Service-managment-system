interface BookingPhoto {
  id: string;
  imageUrl: string;
  type: "before" | "after" | "completion" | "issue";
}

interface BookingPhotosProps {
  images: BookingPhoto[];
  /** Heading for the customer's own problem photos. */
  issueLabel: string;
}

/**
 * Booking photos in three groups: the customer's problem photos, and the
 * partner's before / after photos of the job. Empty groups are hidden.
 */
const BookingPhotos = ({ images, issueLabel }: BookingPhotosProps) => {
  const groups = [
    { type: "issue", label: issueLabel, tone: "text-slate-400" },
    { type: "before", label: "Before service", tone: "text-amber-600" },
    { type: "after", label: "After service", tone: "text-emerald-600" },
    { type: "completion", label: "Job completed", tone: "text-emerald-600" },
  ] as const;

  return (
    <>
      {groups.map(({ type, label, tone }) => {
        const photos = images.filter((img) => img.type === type);
        if (photos.length === 0) {
          return null;
        }
        return (
          <div key={type} className="space-y-1.5">
            <p
              className={`text-[10px] font-bold uppercase tracking-wider ${tone}`}
            >
              {label} ({photos.length})
            </p>
            <div className="flex flex-wrap gap-2.5">
              {photos.map((img) => (
                <a
                  key={img.id}
                  href={img.imageUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="h-24 w-24 overflow-hidden rounded-xl bg-slate-100"
                >
                  <img
                    src={img.imageUrl}
                    alt={label}
                    className="h-full w-full object-cover"
                  />
                </a>
              ))}
            </div>
          </div>
        );
      })}
    </>
  );
};

export default BookingPhotos;
