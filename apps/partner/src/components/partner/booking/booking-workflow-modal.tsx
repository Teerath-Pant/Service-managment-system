import { useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import {
  CheckCircle2,
  Loader2,
  MapPin,
  PlayCircle,
  Upload,
} from "lucide-react";
import { BookingImageType } from "@repo/shared/enums";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@shared/components/ui/dialog";
import { fileToBase64, truncateId } from "@/components/partner/booking/booking-format";

const IMAGE_TYPE_LABELS: Record<BookingImageType, string> = {
  before: "Before",
  after: "After",
  issue: "Issue",
  completion: "Completion",
};

const STATUS_STEPS = [
  { value: "partner_arrived" as const, label: "Mark Arrived", icon: MapPin },
  { value: "in_progress" as const, label: "Start Job", icon: PlayCircle },
  { value: "completed" as const, label: "Mark Completed", icon: CheckCircle2 },
];

type BookingWorkflowModalProps = {
  bookingId: string;
  onClose: () => void;
};

const BookingWorkflowModal = ({
  bookingId,
  onClose,
}: BookingWorkflowModalProps) => {
  const queryClient = useQueryClient();
  const [uploadingType, setUploadingType] = useState<BookingImageType | null>(
    null,
  );
  const fileInputRefs = useRef<
    Partial<Record<BookingImageType, HTMLInputElement | null>>
  >({});

  const statusMutation = useMutation(
    rpc.bookings.updateStatus.mutationOptions({
      meta: { successMessage: "Status updated" },
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: rpc.bookings.getMyAssignments.key(),
        });
      },
    }),
  );

  const imageMutation = useMutation(
    rpc.bookings.updateImage.mutationOptions({
      meta: { successMessage: "Image uploaded" },
      onSettled: () => {
        setUploadingType(null);
      },
    }),
  );

  const handleFileSelected = async (
    type: BookingImageType,
    file: File | undefined,
  ) => {
    if (!file) {return;}
    setUploadingType(type);
    const base64 = await fileToBase64(file);
    imageMutation.mutate({ bookingId, type, image: base64 });
  };

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) {onClose();}
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-slate-900 font-bold">
            Manage Job
          </DialogTitle>
          <DialogDescription className="text-slate-400 text-sm font-mono">
            Booking {truncateId(bookingId)}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <div className="space-y-2">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Update Status
            </p>
            <div className="flex flex-col gap-2">
              {STATUS_STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <button
                    key={step.value}
                    disabled={statusMutation.isPending}
                    onClick={() => {
                      statusMutation.mutate({ bookingId, status: step.value });
                    }}
                    className="flex items-center gap-2 text-sm font-bold text-slate-700 bg-slate-50/60 hover:bg-amber-50 hover:text-[#e68000] border border-slate-100 hover:border-[#ff8f00]/30 disabled:opacity-50 px-4 py-2.5 rounded-xl transition-all"
                  >
                    <Icon size={15} className="stroke-[2.2]" />
                    {step.label}
                  </button>
                );
              })}
            </div>

            {statusMutation.isError && (
              <p className="text-xs font-semibold text-red-600">
                {statusMutation.error.message}
              </p>
            )}
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Upload Photos
            </p>
            <div className="grid grid-cols-2 gap-2">
              {BookingImageType.values.map((type) => (
                <div key={type}>
                  <input
                    ref={(el) => {
                      fileInputRefs.current[type] = el;
                    }}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(event) => {
                      void handleFileSelected(type, event.target.files?.[0]);
                    }}
                  />
                  <button
                    type="button"
                    disabled={uploadingType === type}
                    onClick={() => fileInputRefs.current[type]?.click()}
                    className="w-full flex items-center justify-center gap-1.5 text-xs font-bold text-slate-600 bg-white hover:border-[#ff8f00]/40 border border-slate-200 disabled:opacity-50 px-3 py-2.5 rounded-xl transition-all"
                  >
                    {uploadingType === type ? (
                      <Loader2 size={13} className="animate-spin" />
                    ) : (
                      <Upload size={13} />
                    )}
                    {IMAGE_TYPE_LABELS[type]}
                  </button>
                </div>
              ))}
            </div>

            {imageMutation.isError && (
              <p className="text-xs font-semibold text-red-600">
                {imageMutation.error.message}
              </p>
            )}
          </div>

          <div className="flex justify-end pt-2">
            <button
              onClick={onClose}
              className="text-xs font-bold text-slate-500 hover:text-slate-700 px-4 py-2.5 rounded-xl transition-all"
            >
              Close
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default BookingWorkflowModal;
