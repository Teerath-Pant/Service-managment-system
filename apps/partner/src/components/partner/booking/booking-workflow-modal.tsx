import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import {
  Camera,
  Check,
  CheckCircle2,
  Loader2,
  MapPin,
  PlayCircle,
  Send,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@shared/components/ui/dialog";
import { fileToBase64 } from "@shared/lib/file-to-base64";
import { truncateId } from "@/components/partner/booking/booking-format";

const MIN_BEFORE_PHOTOS = 1;
const MAX_BEFORE_PHOTOS = 10;
const MIN_DESCRIPTION = 10;
const MAX_DESCRIPTION = 1000;

type JobImageType = "before" | "after";

const STEPS = [
  { status: "partner_arrived", label: "Arrived", icon: MapPin },
  { status: "in_progress", label: "Job Started", icon: PlayCircle },
  { status: "completed", label: "Completed", icon: CheckCircle2 },
] as const;

// How many steps are done for each booking status.
const STEPS_DONE: Record<string, number> = {
  accepted: 0,
  partner_arrived: 1,
  in_progress: 2,
  completed: 3,
};

type BookingWorkflowModalProps = {
  bookingId: string;
  onClose: () => void;
};

const BookingWorkflowModal = ({
  bookingId,
  onClose,
}: BookingWorkflowModalProps) => {
  const queryClient = useQueryClient();
  const [uploadingType, setUploadingType] = useState<JobImageType | null>(null);
  const [description, setDescription] = useState("");
  const beforeInput = useRef<HTMLInputElement | null>(null);
  const afterInput = useRef<HTMLInputElement | null>(null);

  const jobQuery = useQuery(
    rpc.bookings.getPartnerBookingById.queryOptions({ input: { id: bookingId } }),
  );
  const job = jobQuery.data;

  const refresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: rpc.bookings.getPartnerBookingById.key(),
      }),
      queryClient.invalidateQueries({
        queryKey: rpc.bookings.getMyAssignments.key(),
      }),
    ]);
  };

  const statusMutation = useMutation(
    rpc.bookings.updateStatus.mutationOptions({
      meta: { successMessage: "Status updated" },
      onSuccess: refresh,
    }),
  );

  const imageMutation = useMutation(
    rpc.bookings.updateImage.mutationOptions({
      meta: { successMessage: "Photo uploaded" },
      onSuccess: refresh,
      onSettled: () => {
        setUploadingType(null);
      },
    }),
  );

  const reportMutation = useMutation(
    rpc.bookings.submitReport.mutationOptions({
      meta: { successMessage: "Sent to admin. You can start the job now." },
      onSuccess: refresh,
    }),
  );

  const status = job?.status ?? "accepted";
  const done = STEPS_DONE[status] ?? 0;
  const beforeImages = (job?.images ?? []).filter((i) => i.type === "before");
  const issueImages = (job?.images ?? []).filter((i) => i.type === "issue");
  const afterImages = (job?.images ?? []).filter((i) => i.type === "after");
  const reportSent = job?.partnerReportSentAt != null;
  const trimmed = description.trim();
  const canSend =
    beforeImages.length >= MIN_BEFORE_PHOTOS &&
    trimmed.length >= MIN_DESCRIPTION &&
    !reportMutation.isPending;

  const upload = async (type: JobImageType, files: FileList | null) => {
    if (!files || files.length === 0) {return;}
    // A multi-select can't push the job past the 10 photo limit.
    const room =
      type === "before"
        ? MAX_BEFORE_PHOTOS - beforeImages.length
        : files.length;
    setUploadingType(type);
    try {
      for (const file of [...files].slice(0, Math.max(room, 0))) {
        const image = await fileToBase64(file);
        await imageMutation.mutateAsync({ bookingId, type, image });
      }
    } catch {
      // The failed upload shows its message under the photos.
    } finally {
      setUploadingType(null);
    }
  };

  const nextStep =
    status === "accepted"
      ? STEPS[0]
      : status === "partner_arrived" && reportSent
        ? STEPS[1]
        : status === "in_progress"
          ? STEPS[2]
          : null;

  const error =
    statusMutation.error?.message ??
    imageMutation.error?.message ??
    reportMutation.error?.message;

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) {onClose();}
      }}
    >
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-slate-900 font-bold">
            Manage Job
          </DialogTitle>
          <DialogDescription className="text-slate-400 text-sm font-mono">
            Booking {job?.bookingNumber ?? truncateId(bookingId)}
          </DialogDescription>
        </DialogHeader>

        {!job ? (
          <div className="flex justify-center py-10 text-slate-400">
            <Loader2 size={20} className="animate-spin" />
          </div>
        ) : (
          <div className="space-y-5">
            {/* Progress: arrived -> job started -> completed */}
            <ol className="flex items-start rounded-2xl border border-slate-100 bg-slate-50/60 px-2 py-4">
              {STEPS.map((step, i) => {
                const finished = i < done;
                const current = i === done;
                const Icon = step.icon;
                return (
                  <li key={step.status} className="flex-1 flex flex-col items-center gap-2">
                    <div className="flex items-center self-stretch">
                      <span
                        className={`h-0.5 flex-1 ${i === 0 ? "bg-transparent" : i <= done ? "bg-emerald-500" : "bg-slate-200"}`}
                      />
                      <span
                        className={`flex h-8 w-8 items-center justify-center rounded-full text-white ${
                          finished
                            ? "bg-emerald-500"
                            : current
                              ? "bg-[#ff8f00]"
                              : "bg-slate-200 text-slate-400"
                        }`}
                      >
                        {finished ? (
                          <Check size={16} className="stroke-[3]" />
                        ) : (
                          <Icon size={15} />
                        )}
                      </span>
                      <span
                        className={`h-0.5 flex-1 ${i === STEPS.length - 1 ? "bg-transparent" : i < done ? "bg-emerald-500" : "bg-slate-200"}`}
                      />
                    </div>
                    <span
                      className={`text-[11px] font-bold ${finished || current ? "text-slate-800" : "text-slate-400"}`}
                    >
                      {step.label}
                    </span>
                  </li>
                );
              })}
            </ol>

            {/* What the customer reported */}
            {(job.notes ?? issueImages.length > 0) && (
              <section className="space-y-2 rounded-2xl border border-slate-100 p-4">
                <p className="text-sm font-bold text-slate-800">
                  Customer&apos;s problem
                </p>
                {job.notes && (
                  <p className="whitespace-pre-wrap text-sm text-slate-600">
                    {job.notes}
                  </p>
                )}
                <PhotoGrid
                  images={issueImages}
                  label="customer"
                  uploading={false}
                  canAdd={false}
                  onAdd={() => undefined}
                  showBadge={false}
                />
              </section>
            )}

            {/* Before work: 1-10 photos and the problem, sent to admin */}
            {status === "partner_arrived" && (
              <section className="space-y-3 rounded-2xl border border-slate-100 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-slate-800">
                    Before work
                  </p>
                  {reportSent ? (
                    <span className="flex items-center gap-1 text-xs font-bold text-emerald-600">
                      <CheckCircle2 size={14} /> Sent to admin
                    </span>
                  ) : (
                    <span className="text-xs font-bold text-slate-400">
                      {beforeImages.length}/{MAX_BEFORE_PHOTOS} photos
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500">
                  {reportSent
                    ? "The admin has your photos and note. You can start the job."
                    : `Add ${MIN_BEFORE_PHOTOS} to ${MAX_BEFORE_PHOTOS} photos of the problem, describe it, then send it to the admin to start the job.`}
                </p>

                <PhotoGrid
                  images={beforeImages}
                  label="before"
                  uploading={uploadingType === "before"}
                  canAdd={!reportSent && beforeImages.length < MAX_BEFORE_PHOTOS}
                  onAdd={() => beforeInput.current?.click()}
                />
                <input
                  ref={beforeInput}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    void upload("before", e.target.files);
                    e.target.value = "";
                  }}
                />

                {reportSent ? (
                  <p className="whitespace-pre-wrap rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
                    {job.partnerReport}
                  </p>
                ) : (
                  <>
                    <div>
                      <textarea
                        value={description}
                        onChange={(e) => {
                          setDescription(e.target.value);
                        }}
                        rows={4}
                        maxLength={MAX_DESCRIPTION}
                        placeholder="What is the problem? What did you find on site?"
                        className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2.5 text-sm text-slate-800 focus:border-[#ff8f00] focus:bg-white focus:outline-none"
                      />
                      <p className="mt-1 text-right text-[11px] text-slate-400">
                        {description.length}/{MAX_DESCRIPTION}
                      </p>
                    </div>
                    {!canSend && !reportMutation.isPending && (
                      <p className="text-xs font-semibold text-amber-600">
                        {beforeImages.length < MIN_BEFORE_PHOTOS
                          ? "Add at least 1 photo of the problem."
                          : `Describe the problem (${MIN_DESCRIPTION}+ characters).`}
                      </p>
                    )}
                    <button
                      type="button"
                      disabled={!canSend}
                      onClick={() => {
                        reportMutation.mutate({
                          bookingId,
                          description: trimmed,
                        });
                      }}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#ff8f00] px-4 py-2.5 text-sm font-bold text-white transition-all hover:bg-[#e68000] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {reportMutation.isPending ? (
                        <Loader2 size={15} className="animate-spin" />
                      ) : (
                        <Send size={15} />
                      )}
                      Send to admin
                    </button>
                  </>
                )}
              </section>
            )}

            {/* After work photos: the slot shows from the start, uploads open once the job runs */}
            {status !== "cancelled" && (
              <section className="space-y-3 rounded-2xl border border-slate-100 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-slate-800">After work</p>
                  {afterImages.length > 0 && (
                    <span className="text-xs font-bold text-slate-400">
                      {afterImages.length} photo{afterImages.length === 1 ? "" : "s"}
                    </span>
                  )}
                </div>
                {done < 2 && (
                  <p className="text-xs text-slate-500">
                    Add the after-work photos once the job has started.
                  </p>
                )}
                <PhotoGrid
                  images={afterImages}
                  label="after"
                  uploading={uploadingType === "after"}
                  canAdd={status === "in_progress"}
                  locked={done < 2}
                  onAdd={() => afterInput.current?.click()}
                />
                <input
                  ref={afterInput}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    void upload("after", e.target.files);
                    e.target.value = "";
                  }}
                />
              </section>
            )}

            {error && (
              <p className="text-xs font-semibold text-red-600">{error}</p>
            )}

            <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <button
                onClick={onClose}
                className="rounded-xl px-4 py-2.5 text-xs font-bold text-slate-500 transition-all hover:text-slate-700"
              >
                Close
              </button>
              {nextStep ? (
                <button
                  disabled={statusMutation.isPending}
                  onClick={() => {
                    statusMutation.mutate({
                      bookingId,
                      status: nextStep.status,
                    });
                  }}
                  className="flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white transition-all hover:bg-slate-700 disabled:opacity-50"
                >
                  {statusMutation.isPending ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <nextStep.icon size={15} />
                  )}
                  {nextStep.status === "partner_arrived"
                    ? "I've Arrived"
                    : nextStep.status === "in_progress"
                      ? "Start Job"
                      : "Mark Completed"}
                </button>
              ) : status === "partner_arrived" ? (
                <span className="text-xs font-semibold text-slate-400">
                  Send the before report to start the job
                </span>
              ) : (
                <span className="text-xs font-bold text-emerald-600">
                  Job completed
                </span>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

type PhotoGridProps = {
  images: { id: string; imageUrl: string }[];
  label: string;
  uploading: boolean;
  canAdd: boolean;
  onAdd: () => void;
  showBadge?: boolean;
  // A greyed-out slot for photos that can't be added yet.
  locked?: boolean;
};

// Every photo carries an "Uploaded" tick so the partner can see it reached the server.
const PhotoGrid = ({
  images,
  label,
  uploading,
  canAdd,
  onAdd,
  showBadge = true,
  locked = false,
}: PhotoGridProps) => (
  <div className="flex flex-wrap gap-2.5">
    {images.map((img) => (
      <div key={img.id} className="relative h-24 w-24 overflow-hidden rounded-xl bg-slate-100">
        <img
          src={img.imageUrl}
          alt={`${label} photo`}
          className="h-full w-full object-cover"
        />
        {showBadge && (
          <span className="absolute bottom-1 left-1 flex items-center gap-0.5 rounded-full bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
            <CheckCircle2 size={10} /> Uploaded
          </span>
        )}
      </div>
    ))}
    {uploading && (
      <div className="flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-500">
        <Loader2 size={18} className="animate-spin" />
        Uploading…
      </div>
    )}
    {locked && images.length === 0 && (
      <div className="flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-300">
        <Camera size={20} />
        After photo
      </div>
    )}
    {canAdd && !uploading && (
      <button
        type="button"
        onClick={onAdd}
        className="flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 text-[11px] font-bold text-slate-600 transition-all hover:border-[#ff8f00] hover:text-[#e68000]"
      >
        <Camera size={20} />
        Add photo
      </button>
    )}
  </div>
);

export default BookingWorkflowModal;
