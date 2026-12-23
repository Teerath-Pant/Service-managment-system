import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import {
  Camera,
  Check,
  CheckCircle2,
  ClipboardList,
  Loader2,
  MapPin,
  PlayCircle,
  Send,
  Trash2,
  X,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@shared/components/ui/dialog";
import { fileToBase64 } from "@shared/lib/file-to-base64";
import { ARRIVAL_LEAD_HOURS } from "@repo/shared/service-area";
import { START_OTP_LENGTH } from "@repo/shared/start-otp";
import { formatDateTime, truncateId } from "@/components/partner/booking/booking-format";
import { StartCodeSection } from "@/components/partner/booking/start-code-section";

// Leaflet is heavy, so the map loads only when a job with a known address opens.
const JobRouteMap = lazy(
  () => import("@/components/partner/booking/job-route-map"),
);

const MIN_BEFORE_PHOTOS = 1;
const MAX_BEFORE_PHOTOS = 10;
const MIN_DESCRIPTION = 10;
const MAX_DESCRIPTION = 1000;

type JobImageType = "before" | "after";

type Position = { latitude: number; longitude: number; accuracyMeters: number };

/** The browser reports a position through callbacks; this turns them into a promise. */
const getBrowserPosition = async (options: PositionOptions) =>
  // oxlint-disable-next-line promise/avoid-new
  await new Promise<GeolocationPosition>((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, options);
  });

/** What the partner should do, for each way the browser can fail to give a position. */
const positionErrorMessage = (error: unknown) => {
  if (!(error instanceof GeolocationPositionError)) {
    return "Could not read your location. Try again.";
  }
  if (error.code === error.PERMISSION_DENIED) {
    return "Location is blocked. Allow location for this site in your browser, and for your browser in your phone's Settings, then try again.";
  }
  if (error.code === error.TIMEOUT) {
    return "Finding your location took too long. Step near a window or outside, turn on Wi-Fi, and try again.";
  }
  return "Your phone could not find your location. Turn on Location (GPS) in your phone's Settings, then try again.";
};

/** The browser's position, or an error that says what the partner should do. */
const readPosition = async (): Promise<Position> => {
  if (!("geolocation" in navigator)) {
    throw new Error("This browser cannot share a location. Use the OdyNow app or another browser.");
  }
  // Browsers refuse location on a plain http page and report it as "blocked".
  if (!window.isSecureContext) {
    throw new Error("Location only works on a secure page. Open this site with https://.");
  }

  let position: GeolocationPosition;
  try {
    // GPS first, but not for long: inside a house there is often no GPS fix.
    position = await getBrowserPosition({ enableHighAccuracy: true, timeout: 8000, maximumAge: 30_000 });
  } catch (error) {
    if (error instanceof GeolocationPositionError && error.code === error.PERMISSION_DENIED) {
      throw new Error(positionErrorMessage(error), { cause: error });
    }
    try {
      // A Wi-Fi / mobile-network position is good enough: the server allows 500 m around the address.
      position = await getBrowserPosition({ enableHighAccuracy: false, timeout: 20_000, maximumAge: 2 * 60_000 });
    } catch (fallbackError) {
      throw new Error(positionErrorMessage(fallbackError), { cause: fallbackError });
    }
  }

  return {
    latitude: position.coords.latitude,
    longitude: position.coords.longitude,
    accuracyMeters: position.coords.accuracy,
  };
};

const STEPS = [
  { status: "partner_arrived", label: "Arrived", icon: MapPin },
  { status: "in_progress", label: "Job Started", icon: PlayCircle },
  { status: "completed", label: "Completed", icon: CheckCircle2 },
] as const;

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

function getNextStep(status: string, reportSent: boolean) {
  if (status === "accepted") {
    return STEPS[0];
  }
  if (status === "partner_arrived" && reportSent) {
    return STEPS[1];
  }
  if (status === "in_progress") {
    return STEPS[2];
  }
  return null;
}

function getNextStepButtonLabel(stepStatus: string): string {
  if (stepStatus === "partner_arrived") {
    return "I've Arrived";
  }
  if (stepStatus === "in_progress") {
    return "Start Job";
  }
  return "Mark Completed";
}

function getStepConnectorClass(
  index: number,
  done: number,
  isEnd: boolean,
  isRight: boolean,
): string {
  if (isEnd) {
    return "bg-transparent";
  }
  const active = isRight ? index < done : index <= done;
  return active ? "bg-emerald-500" : "bg-slate-200";
}

function getStepCircleClass(finished: boolean, current: boolean): string {
  if (finished) {
    return "bg-emerald-500 text-white";
  }
  if (current) {
    return "bg-[#ff8f00] text-white";
  }
  return "bg-slate-200 text-slate-400";
}

function getStatusBadgeClass(isCompleted: boolean, isCancelled: boolean): string {
  if (isCompleted) {
    return "border-emerald-200 bg-emerald-50 text-emerald-700";
  }
  if (isCancelled) {
    return "border-rose-200 bg-rose-50 text-rose-700";
  }
  return "border-orange-200 bg-orange-50 text-[#e67300]";
}

const BookingWorkflowModal = ({
  bookingId,
  onClose,
}: BookingWorkflowModalProps) => {
  const queryClient = useQueryClient();
  const [uploadingType, setUploadingType] = useState<JobImageType | null>(null);
  const [description, setDescription] = useState("");
  // Marking "arrived" first reads the partner's position (the server checks it).
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  // Re-read every 30 s, so the "I've arrived" button opens by itself when its time comes.
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 30_000);
    return () => {
      clearInterval(timer);
    };
  }, []);
  const beforeInput = useRef<HTMLInputElement | null>(null);
  const afterInput = useRef<HTMLInputElement | null>(null);
  // The code the customer gives (only when the server has the start code switched on).
  const [startCode, setStartCode] = useState("");
  const [startCodeError, setStartCodeError] = useState<string | null>(null);
  const startCodeInput = useRef<HTMLInputElement | null>(null);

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
      queryClient.invalidateQueries({
        queryKey: rpc.bookings.getStartOtpStatus.key(),
      }),
    ]);
  };

  const statusMutation = useMutation(
    rpc.bookings.updateStatus.mutationOptions({
      meta: { successMessage: "Status updated" },
      onSuccess: async () => {
        setStartCode("");
        await refresh();
      },
      // A wrong start code uses up a try: fetch the new count.
      onError: async () => {
        await queryClient.invalidateQueries({
          queryKey: rpc.bookings.getStartOtpStatus.key(),
        });
      },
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

  // A photo uploaded by mistake can be taken back (the server says until when).
  const [removingId, setRemovingId] = useState<string | null>(null);
  const removeImageMutation = useMutation(
    rpc.bookings.deleteImage.mutationOptions({
      meta: { successMessage: "Photo removed" },
      onSuccess: refresh,
      onSettled: () => {
        setRemovingId(null);
      },
    }),
  );
  const removeImage = (imageId: string) => {
    setRemovingId(imageId);
    removeImageMutation.mutate({ imageId });
  };

  const status = job?.status ?? "accepted";
  const done = STEPS_DONE[status] ?? 0;

  const startCodeQuery = useQuery({
    ...rpc.bookings.getStartOtpStatus.queryOptions({ input: { id: bookingId } }),
    enabled: job?.status === "partner_arrived",
  });
  const startCodeStatus =
    status === "partner_arrived" ? startCodeQuery.data : undefined;
  const needsStartCode = startCodeStatus?.required === true;

  const changeStartCode = (value: string) => {
    setStartCode(value);
    // The old error no longer fits what is typed now.
    setStartCodeError(null);
    if (statusMutation.isError) {
      statusMutation.reset();
    }
  };
  const beforeImages = (job?.images ?? []).filter((i) => i.type === "before");
  const issueImages = (job?.images ?? []).filter((i) => i.type === "issue");
  const afterImages = (job?.images ?? []).filter((i) => i.type === "after");
  const reportSent =
    job?.partnerReportSentAt !== null && job?.partnerReportSentAt !== undefined;
  const trimmed = description.trim();
  const canSend =
    beforeImages.length >= MIN_BEFORE_PHOTOS &&
    trimmed.length >= MIN_DESCRIPTION &&
    !reportMutation.isPending;

  const upload = async (type: JobImageType, files: FileList | null) => {
    if (files === null || files.length === 0) {
      return;
    }
    const room =
      type === "before"
        ? MAX_BEFORE_PHOTOS - beforeImages.length
        : files.length;
    setUploadingType(type);
    try {
      const selectedFiles = [...files].slice(0, Math.max(room, 0));
      const encodedImages = await Promise.all(
        selectedFiles.map(async (file) => {
          const encoded = await fileToBase64(file);
          return encoded;
        }),
      );
      await Promise.all(
        encodedImages.map(async (image) => {
          await imageMutation.mutateAsync({ bookingId, type, image });
        }),
      );
    } catch {
      // Failed upload message renders below via error state.
    } finally {
      setUploadingType(null);
    }
  };

  const nextStep = getNextStep(status, reportSent);
  // A failed start with a code shows under the code field, not at the bottom.
  const startFailed =
    needsStartCode && statusMutation.variables?.status === "in_progress";
  const codeFieldError =
    startCodeError ?? (startFailed ? (statusMutation.error?.message ?? null) : null);
  const error =
    locationError ??
    (startFailed ? undefined : statusMutation.error?.message) ??
    imageMutation.error?.message ??
    removeImageMutation.error?.message ??
    reportMutation.error?.message;

  const startJob = () => {
    if (!needsStartCode) {
      statusMutation.mutate({ bookingId, status: "in_progress" });
      return;
    }
    if (startCodeStatus === undefined || !startCodeStatus.sent) {
      setStartCodeError("Send a code to the customer first, then enter it here.");
      return;
    }
    if (startCode.length !== START_OTP_LENGTH) {
      setStartCodeError(`Enter the ${START_OTP_LENGTH}-digit code from the customer.`);
      startCodeInput.current?.focus();
      return;
    }
    statusMutation.mutate({ bookingId, status: "in_progress", otp: startCode });
  };

  const isCompleted = status === "completed";
  const isCancelled = status === "cancelled";
  // Once the job is accepted the server sends the customer's exact point; the map
  // stays until the job is done.
  const routeLatitude = Number(job?.address.latitude);
  const routeLongitude = Number(job?.address.longitude);
  const routeTarget =
    job?.address.latitude != null &&
    job.address.longitude != null &&
    Number.isFinite(routeLatitude) &&
    Number.isFinite(routeLongitude) &&
    ["accepted", "partner_arrived", "in_progress"].includes(status)
      ? { lat: routeLatitude, lng: routeLongitude }
      : null;
  const showBeforeSection =
    status === "partner_arrived" ||
    beforeImages.length > 0 ||
    (job?.partnerReport !== null && job?.partnerReport !== undefined);

  const hasCustomerNotes =
    job?.notes !== null && job?.notes !== undefined && job.notes.trim() !== "";
  const hasCancelReason =
    job?.cancelReason !== null &&
    job?.cancelReason !== undefined &&
    job.cancelReason.trim() !== "";

  // "I've arrived" opens shortly before the slot (the server enforces it too).
  const arrivalOpensAt =
    job === undefined
      ? 0
      : new Date(job.scheduledAt).getTime() - ARRIVAL_LEAD_HOURS * 60 * 60 * 1000;
  const tooEarlyToArrive =
    nextStep?.status === "partner_arrived" && now < arrivalOpensAt;

  // "I've arrived" reads the phone's position first; the server checks it against the address.
  const markArrived = async () => {
    setLocating(true);
    try {
      const location = await readPosition();
      statusMutation.mutate({ bookingId, status: "partner_arrived", location });
    } catch (error_) {
      setLocationError(error_ instanceof Error ? error_.message : "Could not read your location.");
    } finally {
      setLocating(false);
    }
  };

  let footerAction: React.ReactNode;
  if (tooEarlyToArrive) {
    footerAction = (
      <span className="text-xs font-semibold text-slate-500">
        You can mark arrival from {formatDateTime(new Date(arrivalOpensAt))}
      </span>
    );
  } else if (nextStep !== null) {
    footerAction = (
      <button
        type="button"
        disabled={statusMutation.isPending || locating}
        onClick={() => {
          setLocationError(null);
          if (nextStep.status === "partner_arrived") {
            void markArrived();
            return;
          }
          if (nextStep.status === "in_progress") {
            startJob();
            return;
          }
          statusMutation.mutate({ bookingId, status: nextStep.status });
        }}
        className="flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white transition-all hover:bg-slate-700 disabled:opacity-50"
      >
        {statusMutation.isPending || locating ? (
          <Loader2 size={15} className="animate-spin" />
        ) : (
          <nextStep.icon size={15} />
        )}
        {locating ? "Checking your location…" : getNextStepButtonLabel(nextStep.status)}
      </button>
    );
  } else if (status === "partner_arrived") {
    footerAction = (
      <span className="text-xs font-semibold text-slate-400">
        Send the before report to start the job
      </span>
    );
  } else {
    footerAction = (
      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600">
        <CheckCircle2 size={14} />
        {isCancelled ? "Booking cancelled" : "Job completed"}
      </span>
    );
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl"
      >
        <DialogHeader className="shrink-0 border-b border-slate-100 bg-white px-6 py-4">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <DialogTitle className="text-lg font-extrabold text-slate-900">
                  {isCompleted || isCancelled ? "Job Summary" : "Manage Job"}
                </DialogTitle>
                {job !== undefined && (
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${getStatusBadgeClass(isCompleted, isCancelled)}`}
                  >
                    {job.status.replaceAll("_", " ")}
                  </span>
                )}
              </div>
              <DialogDescription className="mt-0.5 font-mono text-xs font-semibold text-slate-400">
                Booking #{job?.bookingNumber ?? truncateId(bookingId)}
              </DialogDescription>
            </div>
            <button
              type="button"
              aria-label="Close modal"
              onClick={onClose}
              className="shrink-0 rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            >
              <X size={18} />
            </button>
          </div>
        </DialogHeader>

        {job === undefined ? (
          <div className="flex justify-center py-12 text-slate-400">
            <Loader2 size={22} className="animate-spin" />
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-4 overflow-y-auto px-6 py-4">
            {/* Progress: arrived -> job started -> completed */}
            {!isCancelled && (
              <ol className="flex items-start rounded-2xl border border-slate-100 bg-slate-50/70 px-3 py-4">
                {STEPS.map((step, i) => {
                  const finished = i < done;
                  const current = i === done;
                  const Icon = step.icon;
                  return (
                    <li
                      key={step.status}
                      className="flex flex-1 flex-col items-center gap-2"
                    >
                      <div className="flex items-center self-stretch">
                        <span
                          className={`h-0.5 flex-1 ${getStepConnectorClass(i, done, i === 0, false)}`}
                        />
                        <span
                          className={`flex h-8 w-8 items-center justify-center rounded-full ${getStepCircleClass(finished, current)}`}
                        >
                          {finished ? (
                            <Check size={16} className="stroke-3" />
                          ) : (
                            <Icon size={15} />
                          )}
                        </span>
                        <span
                          className={`h-0.5 flex-1 ${getStepConnectorClass(i, done, i === STEPS.length - 1, true)}`}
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
            )}

            {/* What to do, for whom and when */}
            {!isCancelled && (
              <section className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-4">
                <p className="text-sm font-bold text-slate-800">Job details</p>
                {job.items.length > 0 && (
                  <ul className="space-y-1.5">
                    {job.items.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-start justify-between gap-3 text-sm"
                      >
                        <span className="font-semibold text-slate-800">
                          {item.packageName}
                        </span>
                        <span className="shrink-0 text-xs font-bold text-slate-500">
                          × {item.quantity}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
                <dl className="space-y-1.5 border-t border-slate-100 pt-3 text-xs">
                  <div className="flex justify-between gap-3">
                    <dt className="text-slate-500">Customer</dt>
                    <dd className="font-bold text-slate-800">{job.customer.name}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-slate-500">Visit</dt>
                    <dd className="font-bold text-slate-800">
                      {formatDateTime(job.scheduledAt)}
                    </dd>
                  </div>
                  {job.address.addressLine1 !== null && (
                    <div className="flex justify-between gap-3">
                      <dt className="shrink-0 text-slate-500">Address</dt>
                      <dd className="text-right font-bold text-slate-800">
                        {job.address.addressLine1}, {job.address.city}
                      </dd>
                    </div>
                  )}
                </dl>
                {routeTarget !== null && (
                  <div className="border-t border-slate-100 pt-3">
                    <Suspense
                      fallback={
                        <div className="flex h-64 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-400">
                          Loading map…
                        </div>
                      }
                    >
                      <JobRouteMap
                        customer={routeTarget}
                        label={job.customer.name}
                      />
                    </Suspense>
                  </div>
                )}
              </section>
            )}

            {/* Cancel reason */}
            {isCancelled && hasCancelReason && (
              <section className="rounded-2xl border border-rose-200 bg-rose-50/50 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-rose-700">
                  Cancellation Reason
                </p>
                <p className="mt-1 text-sm text-rose-900">{job.cancelReason}</p>
              </section>
            )}

            {/* What the customer reported */}
            {(hasCustomerNotes || issueImages.length > 0) && (
              <section className="space-y-2 rounded-2xl border border-slate-200/80 bg-white p-4">
                <p className="text-sm font-bold text-slate-800">
                  Customer&apos;s Problem
                </p>
                {hasCustomerNotes && (
                  <p className="whitespace-pre-wrap text-sm text-slate-600">
                    {job.notes}
                  </p>
                )}
                <PhotoGrid
                  images={issueImages}
                  label="customer"
                  uploading={false}
                  canAdd={false}
                  showBadge={false}
                />
              </section>
            )}

            {/* Before work: editable on partner_arrived, read-only summary afterwards */}
            {showBeforeSection && (
              <section className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
                    <ClipboardList size={15} className="text-[#ff8c00]" />
                    Before Work &amp; Inspection Report
                  </p>
                  {reportSent ? (
                    <span className="flex items-center gap-1 text-xs font-bold text-emerald-600">
                      <CheckCircle2 size={14} />
                      {job.partnerReportSentAt === null
                        ? "Sent to admin"
                        : `Sent ${formatDateTime(job.partnerReportSentAt)}`}
                    </span>
                  ) : (
                    <span className="text-xs font-bold text-slate-400">
                      {beforeImages.length}/{MAX_BEFORE_PHOTOS} photos
                    </span>
                  )}
                </div>

                {status === "partner_arrived" && !reportSent && (
                  <p className="text-xs text-slate-500">
                    Add {MIN_BEFORE_PHOTOS} to {MAX_BEFORE_PHOTOS} photos of the
                    problem, describe it, then send it to the admin to start the
                    job.
                  </p>
                )}

                <PhotoGrid
                  images={beforeImages}
                  label="before"
                  uploading={uploadingType === "before"}
                  canAdd={
                    status === "partner_arrived" &&
                    !reportSent &&
                    beforeImages.length < MAX_BEFORE_PHOTOS
                  }
                  onAdd={() => beforeInput.current?.click()}
                  onRemove={
                    status === "partner_arrived" && !reportSent
                      ? removeImage
                      : undefined
                  }
                  removingId={removingId}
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
                  job.partnerReport !== null &&
                  job.partnerReport.trim() !== "" && (
                    <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Your Report Note
                      </p>
                      <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">
                        {job.partnerReport}
                      </p>
                    </div>
                  )
                ) : (
                  status === "partner_arrived" && (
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
                  )
                )}
              </section>
            )}

            {/* Start code: the customer got it on "I've arrived"; needed to start the job */}
            {needsStartCode && startCodeStatus !== undefined && (
              <StartCodeSection
                bookingId={bookingId}
                status={startCodeStatus}
                code={startCode}
                onCodeChange={changeStartCode}
                error={codeFieldError}
                inputRef={startCodeInput}
              />
            )}

            {/* After work photos: only once the job has started */}
            {!isCancelled && (done >= 2 || afterImages.length > 0) && (
              <section className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-slate-800">After Work</p>
                  {afterImages.length > 0 && (
                    <span className="text-xs font-bold text-slate-400">
                      {afterImages.length} photo
                      {afterImages.length === 1 ? "" : "s"}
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
                  onRemove={status === "in_progress" ? removeImage : undefined}
                  removingId={removingId}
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

            {error !== undefined && (
              <p className="text-xs font-semibold text-red-600">{error}</p>
            )}
            </div>

            <div className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-3.5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 transition-all hover:bg-slate-100 hover:text-slate-800"
              >
                Close
              </button>
              {footerAction}
            </div>
          </>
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
  onAdd?: () => void;
  showBadge?: boolean;
  locked?: boolean;
  /** Given: each photo gets a remove button (asks once before removing). */
  onRemove?: (imageId: string) => void;
  removingId?: string | null;
};

type PhotoTileProps = {
  img: { id: string; imageUrl: string };
  alt: string;
  showBadge: boolean;
  confirming: boolean;
  removing: boolean;
  onAskRemove?: () => void;
  onConfirmRemove: () => void;
  onKeep: () => void;
};

/** One photo, with its remove button and the "Remove / Keep" question over it. */
const PhotoTile = ({
  img,
  alt,
  showBadge,
  confirming,
  removing,
  onAskRemove,
  onConfirmRemove,
  onKeep,
}: PhotoTileProps) => (
  <div className="relative h-24 w-24 overflow-hidden rounded-xl bg-slate-100">
    <img src={img.imageUrl} alt={alt} className="h-full w-full object-cover" />
    {showBadge && !confirming && !removing && (
      <span className="absolute bottom-1 left-1 flex items-center gap-0.5 rounded-full bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
        <CheckCircle2 size={10} /> Uploaded
      </span>
    )}
    {onAskRemove !== undefined && !confirming && !removing && (
      <button
        type="button"
        aria-label={`Remove ${alt}`}
        onClick={onAskRemove}
        className="group absolute right-0 top-0 flex h-10 w-10 items-start justify-end p-1.5 focus-visible:outline-none"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-900/70 text-white transition-colors group-hover:bg-rose-600 group-focus-visible:ring-2 group-focus-visible:ring-white">
          <X size={14} aria-hidden="true" />
        </span>
      </button>
    )}
    {confirming && (
      <div className="absolute inset-0 flex flex-col items-stretch justify-center gap-1.5 bg-slate-900/75 p-1.5">
        <button
          type="button"
          onClick={onConfirmRemove}
          className="flex h-8 items-center justify-center gap-1 rounded-lg bg-rose-600 text-[11px] font-bold text-white transition-colors hover:bg-rose-700"
        >
          <Trash2 size={12} aria-hidden="true" />
          Remove
        </button>
        <button
          type="button"
          onClick={onKeep}
          className="flex h-8 items-center justify-center rounded-lg bg-white text-[11px] font-bold text-slate-700 transition-colors hover:bg-slate-100"
        >
          Keep
        </button>
      </div>
    )}
    {removing && (
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-slate-900/60 text-[11px] font-semibold text-white">
        <Loader2 size={18} className="animate-spin" aria-hidden="true" />
        Removing…
      </div>
    )}
  </div>
);

const PhotoGrid = ({
  images,
  label,
  uploading,
  canAdd,
  onAdd,
  showBadge = true,
  locked = false,
  onRemove,
  removingId = null,
}: PhotoGridProps) => {
  // The photo whose "Remove?" question is open.
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  return (
    <div className="flex flex-wrap gap-2.5">
      {images.map((img, index) => (
        <PhotoTile
          key={img.id}
          img={img}
          alt={`${label} photo ${index + 1}`}
          showBadge={showBadge}
          confirming={confirmingId === img.id && removingId !== img.id}
          removing={removingId === img.id}
          onAskRemove={
            onRemove === undefined
              ? undefined
              : () => {
                  setConfirmingId(img.id);
                }
          }
          onConfirmRemove={() => {
            setConfirmingId(null);
            onRemove?.(img.id);
          }}
          onKeep={() => {
            setConfirmingId(null);
          }}
        />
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
        After shot
      </div>
    )}
    {canAdd && !uploading && onAdd !== undefined && (
      <button
        type="button"
        onClick={onAdd}
        className="flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 text-[11px] font-bold text-slate-600 transition-all hover:border-[#ff8f00] hover:text-[#e68000]"
      >
        <Camera size={20} />
        Add shot
      </button>
    )}
    </div>
  );
};

export default BookingWorkflowModal;
