import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@shared/components/ui/dialog";
import { Label } from "@shared/components/ui/label";
import { Textarea } from "@shared/components/ui/textarea";

const TIME_SLOTS = [
  "08:00",
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
  "19:00",
  "20:00",
];

const NEXT_DAYS_COUNT = 14;

const buildNextDays = () =>
  Array.from({ length: NEXT_DAYS_COUNT }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() + i + 1);
    date.setHours(0, 0, 0, 0);
    return date;
  });

const formatTimeLabel = (time: string) => {
  const [hourStr, minute] = time.split(":");
  const hour = Number(hourStr);
  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${displayHour}:${minute} ${period}`;
};

const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

type RescheduleBookingDialogProps = {
  bookingId: string;
  onClose: () => void;
};

const RescheduleBookingDialog = ({
  bookingId,
  onClose,
}: RescheduleBookingDialogProps) => {
  const queryClient = useQueryClient();
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [reason, setReason] = useState("");

  const days = buildNextDays();

  const rescheduleMutation = useMutation(
    rpc.bookings.reschedule.mutationOptions({
      meta: { successMessage: "Booking rescheduled" },
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: rpc.bookings.getMyBookings.key(),
        });
        await queryClient.invalidateQueries({
          queryKey: rpc.bookings.getMyBookingById.key(),
        });
        onClose();
      },
    }),
  );

  // eslint-disable-next-line typescript/no-deprecated
  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (selectedTime === null || selectedDate === null || selectedTime === "") {
      return;
    }

    const [hour, minute] = selectedTime.split(":").map(Number);
    const newSlot = new Date(selectedDate);
    newSlot.setHours(hour, minute, 0, 0);

    rescheduleMutation.mutate({
      bookingId,
      newSlot,
      ...(reason.trim() ? { reason: reason.trim() } : {}),
    });
  };

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        // !open && onClose();
        if (!open) {
          onClose();
        }
      }}
    >
      <DialogContent className="w-[calc(100%-2rem)] sm:max-w-lg max-h-[85vh] overflow-y-auto overflow-x-hidden rounded-2xl p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle className="text-slate-900 font-bold">
            Reschedule Booking
          </DialogTitle>
          <DialogDescription className="text-slate-400 text-sm">
            Pick a new date and time slot
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* <div className="space-y-2">
            <Label className="text-xs font-bold text-slate-600">
              Select Date
            </Label>
            <div className="flex flex-wrap gap-2">
              {days.map((day) => {
                const active = selectedDate && isSameDay(day, selectedDate);
                return (
                  <button
                    key={day.toISOString()}
                    type="button"
                    onClick={() => {
                      setSelectedDate(day);
                    }}
                    className={`flex flex-col items-center justify-center w-12 py-2 rounded-xl border transition-all ${
                      active === null
                        ? "bg-white border-slate-200 text-slate-600 hover:border-[#ff8f00]/40"
                        : "bg-[#ff8f00] border-[#e68000] text-white shadow-sm"
                    }`}
                  >
                    <span className="text-[9px] font-bold uppercase tracking-wide opacity-80">
                      {day.toLocaleDateString("en-IN", { weekday: "short" })}
                    </span>
                    <span className="text-sm font-black">{day.getDate()}</span>
                  </button>
                );
              })}
            </div>
          </div> */}
          <div className="space-y-2">
            <Label className="text-xs font-bold text-slate-600">
              Select Date
            </Label>
            {/* wrap instead of horizontal scroll */}
            <div className="flex flex-wrap gap-2">
              {days.map((day) => {
                const active =
                  selectedDate !== null && isSameDay(day, selectedDate);
                return (
                  <button
                    key={day.toISOString()}
                    type="button"
                    onClick={() => {
                      setSelectedDate(day);
                    }}
                    className={`flex flex-col items-center justify-center w-12 py-2 rounded-xl border transition-all ${
                      active
                        ? "bg-[#ff8f00] border-[#e68000] text-white shadow-sm"
                        : "bg-white border-slate-200 text-slate-600 hover:border-[#ff8f00]/40"
                    }`}
                  >
                    <span className="text-[9px] font-bold uppercase tracking-wide opacity-80">
                      {day.toLocaleDateString("en-IN", { weekday: "short" })}
                    </span>
                    <span className="text-sm font-black">{day.getDate()}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-bold text-slate-600">
              Select Time Slot
            </Label>
            <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
              {TIME_SLOTS.map((time) => (
                <button
                  key={time}
                  type="button"
                  onClick={() => {
                    setSelectedTime(time);
                  }}
                  className={`text-[11px] sm:text-xs font-bold py-2 rounded-lg border transition-all ${
                    selectedTime === time
                      ? "bg-[#ff8f00] border-[#e68000] text-white shadow-sm"
                      : "bg-white border-slate-200 text-slate-600 hover:border-[#ff8f00]/40"
                  }`}
                >
                  {formatTimeLabel(time)}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="reason"
              className="text-xs font-bold text-slate-600"
            >
              Reason (optional)
            </Label>
            <Textarea
              id="reason"
              placeholder="Why are you rescheduling?"
              value={reason}
              onChange={(event) => {
                setReason(event.target.value);
              }}
              className="text-sm min-h-16 w-full"
            />
          </div>

          {rescheduleMutation.isError && (
            <p className="text-xs font-semibold text-red-600">
              {rescheduleMutation.error.message}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="text-xs font-bold text-slate-500 hover:text-slate-700 px-4 py-2.5 rounded-xl transition-all"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={
                rescheduleMutation.isPending ||
                selectedDate === null ||
                selectedTime === null ||
                selectedTime === ""
              }
              className="flex items-center gap-1.5 text-xs font-bold text-white bg-[#ff8f00] hover:bg-[#e68000] disabled:opacity-50 px-4 py-2.5 rounded-xl transition-all"
            >
              {rescheduleMutation.isPending && (
                <Loader2 size={13} className="animate-spin" />
              )}
              <span>Confirm Reschedule</span>
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default RescheduleBookingDialog;
