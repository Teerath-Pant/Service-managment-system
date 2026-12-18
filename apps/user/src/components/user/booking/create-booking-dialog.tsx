import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { rpc } from "@shared/lib/rpc";
import { MIN_NOTICE_HOURS } from "@repo/shared/service-area";
import { useServedPostalCodes } from "@/hooks/use-served-postal-codes";
import CouponInput from "@/components/user/coupon-input";
import ChooseAddressModal, {
  ChooseAddressButton,
} from "@/components/address/choose-address-modal";
import type { SelectableAddress } from "@/components/address/choose-address-modal";
import { CheckCircle2, Loader2, PackageSearch, Tag } from "lucide-react";
import type { BookingOutput } from "@repo/schemas/bookings";
import { formatCurrency, formatDateTime } from "@/components/user/booking/booking-format";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@shared/components/ui/dialog";
import { Label } from "@shared/components/ui/label";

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

const NEXT_DAYS_COUNT = 10;

// A slot can be booked only if it starts at least MIN_NOTICE_HOURS from now: the
// same rule the server applies, so a slot that has gone by is never offered.
const isSlotOpen = (day: Date, time: string) => {
  const [hour, minute] = time.split(":").map(Number);
  const slot = new Date(day);
  slot.setHours(hour, minute, 0, 0);
  return slot.getTime() >= Date.now() + MIN_NOTICE_HOURS * 60 * 60 * 1000;
};

// Today counts too: it is listed only while at least one slot is still open.
const buildNextDays = () =>
  Array.from({ length: NEXT_DAYS_COUNT }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() + i);
    date.setHours(0, 0, 0, 0);
    return date;
  }).filter((day) => TIME_SLOTS.some((time) => isSlotOpen(day, time)));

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

export type CheckoutItem = {
  packageId: string;
  quantity: number;
  addonIds?: string[];
};

type CreateBookingDialogProps = {
  items: CheckoutItem[];
  // total order amount before discount — the parent (cart page) already has this
  // from the cart store, so it's passed in rather than recomputed here
  cartTotal: number;
  onClose: () => void;
  onSuccess: () => void;
};

const CreateBookingDialog = ({
  items,
  cartTotal,
  onClose,
  onSuccess,
}: CreateBookingDialogProps) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // What the customer picked by hand. Until then the default address (one we
  // serve) is used, so the common case needs no extra tap.
  const [pickedAddress, setPickedAddress] =
    useState<SelectableAddress | null>(null);
  const addressesQuery = useQuery(
    rpc.addresses.list.queryOptions({ input: { page: 1, pageSize: 50 } }),
  );
  const savedAddresses: SelectableAddress[] = addressesQuery.data?.items ?? [];
  const { isServed } = useServedPostalCodes(savedAddresses);
  const servedAddresses = savedAddresses.filter((a) => isServed(a));
  const selectedAddress =
    pickedAddress ??
    servedAddresses.find((a) => a.isDefault) ??
    servedAddresses[0] ??
    null;
  const [choosingAddress, setChoosingAddress] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  // Set once the booking is created: the dialog then shows a confirmation.
  const [created, setCreated] = useState<BookingOutput | null>(null);
  const [couponData, setCouponData] = useState<{
    couponId: string;
    code: string;
    discountAmount: number;
  } | null>(null);

  const days = buildNextDays();

  const createMutation = useMutation(
    rpc.bookings.create.mutationOptions({
      meta: { successMessage: "Booking created successfully" },
      onSuccess: async (booking) => {
        await queryClient.invalidateQueries({
          queryKey: rpc.bookings.getMyBookings.queryKey({ input: {} }),
        });
        // The parent clears the cart; this dialog stays to confirm the booking.
        onSuccess();
        setCreated(booking);
      },
    }),
  );

  const canSubmit =
    selectedAddress !== null &&
    selectedDate !== null &&
    selectedTime !== null &&
    isSlotOpen(selectedDate, selectedTime);
  const finalTotal = couponData
    ? Math.max(0, cartTotal - couponData.discountAmount)
    : cartTotal;

  // eslint-disable-next-line typescript/no-deprecated
  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (
      selectedAddress === null ||
      selectedDate === null ||
      selectedTime === null ||
      selectedTime === ""
    ) {
      return;
    }

    const [hour, minute] = selectedTime.split(":").map(Number);
    const scheduledAt = new Date(selectedDate);
    scheduledAt.setHours(hour, minute, 0, 0);

    createMutation.mutate({
      addressId: selectedAddress.id,
      scheduledAt,
      items,
      ...(couponData ? { couponCode: couponData.code } : {}),
    });
  };

  if (created !== null) {
    const goToBookings = () => {
      onClose();
      void navigate({ to: "/booking" });
    };

    return (
      <Dialog
        open
        onOpenChange={(open) => {
          if (!open) {
            goToBookings();
          }
        }}
      >
        <DialogContent className="w-[calc(100%-2rem)] sm:max-w-md rounded-2xl p-6 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 size={30} />
          </div>
          <DialogHeader className="items-center">
            <DialogTitle className="text-slate-900 font-extrabold text-xl">
              Booking confirmed
            </DialogTitle>
            <DialogDescription className="text-slate-500 text-sm">
              We have your request. A partner will be assigned shortly and you
              will be notified here.
            </DialogDescription>
          </DialogHeader>

          <dl className="space-y-2 rounded-xl border border-slate-100 bg-slate-50/70 p-4 text-left text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-500">Booking ID</dt>
              <dd className="font-bold text-slate-900">{created.bookingNumber}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-500">Scheduled</dt>
              <dd className="font-bold text-slate-900">
                {formatDateTime(created.scheduledAt)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-500">Total to pay</dt>
              <dd className="font-black text-slate-900">
                {formatCurrency(created.totalAmount)}
              </dd>
            </div>
          </dl>

          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={goToBookings}
              className="flex-1 rounded-xl bg-[#ff8c00] px-4 py-3 text-sm font-bold text-white transition hover:bg-orange-600"
            >
              View my bookings
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                void navigate({ to: "/" });
              }}
              className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
            >
              Back to home
            </button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <>
      <Dialog
        open
        onOpenChange={(open) => {
          if (!open && !choosingAddress) {
            onClose();
          }
        }}
      >
        <DialogContent className="w-[calc(100%-2rem)] sm:max-w-3xl lg:max-w-4xl max-h-[88vh] overflow-y-auto overflow-x-hidden rounded-2xl p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-slate-900 font-extrabold text-lg">
              Confirm Booking
            </DialogTitle>
            <DialogDescription className="text-slate-500 text-sm">
              Pick an address and a time slot to finish booking
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start"
          >
            {/* Left Column: Address + Date + Time */}
            <div className="md:col-span-7 space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-700">
                  Service Address
                </Label>
                <ChooseAddressButton
                  selectedAddress={selectedAddress}
                  onClick={() => {
                    setChoosingAddress(true);
                  }}
                />
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-bold text-slate-700">
                  Select Date
                </Label>
                <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                  {days.map((day) => {
                    const active =
                      selectedDate !== null && isSameDay(day, selectedDate);
                    return (
                      <button
                        key={day.toISOString()}
                        type="button"
                        onClick={() => {
                          setSelectedDate(day);
                          // Today's early slots are gone: drop a time that is no
                          // longer open on the day just picked.
                          if (selectedTime !== null && !isSlotOpen(day, selectedTime)) {
                            setSelectedTime(null);
                          }
                        }}
                        className={`flex flex-col items-center justify-center py-2 rounded-xl border transition-all cursor-pointer ${
                          active
                            ? "bg-[#ff8f00] border-[#e68000] text-white shadow-sm"
                            : "bg-white border-slate-200 text-slate-700 hover:border-[#ff8f00]/50"
                        }`}
                      >
                        <span className="text-[9px] font-bold uppercase tracking-wide opacity-80">
                          {day.toLocaleDateString("en-IN", { weekday: "short" })}
                        </span>
                        <span className="text-sm font-black">
                          {day.getDate()}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-bold text-slate-700">
                  Select Time Slot
                </Label>
                <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-1.5">
                  {TIME_SLOTS.map((time) => {
                    const open =
                      selectedDate === null || isSlotOpen(selectedDate, time);
                    return (
                      <button
                        key={time}
                        type="button"
                        disabled={!open}
                        onClick={() => {
                          setSelectedTime(time);
                        }}
                        className={`text-[11px] sm:text-xs font-bold py-2 rounded-lg border transition-all ${
                          !open
                            ? "bg-slate-50 border-slate-100 text-slate-300 cursor-not-allowed line-through"
                            : selectedTime === time
                              ? "bg-[#ff8f00] border-[#e68000] text-white shadow-sm cursor-pointer"
                              : "bg-white border-slate-200 text-slate-700 hover:border-[#ff8f00]/50 cursor-pointer"
                        }`}
                      >
                        {formatTimeLabel(time)}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Column: Coupon + Price Summary + Confirm */}
            <div className="md:col-span-5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Tag size={12} className="text-[#ff8f00]" /> Coupon Code
                  (optional)
                </Label>
                <CouponInput
                  orderAmount={cartTotal}
                  onApplied={setCouponData}
                  onRemoved={() => {
                    setCouponData(null);
                  }}
                />
              </div>

              {/* Price summary — shows discount once a coupon is applied */}
              <div className="space-y-1.5 border-t border-slate-200/80 pt-3">
                <div className="flex items-center justify-between text-xs font-medium text-slate-600">
                  <span>Subtotal</span>
                  <span className="tabular-nums font-semibold text-slate-900">
                    ₹{cartTotal}
                  </span>
                </div>
                {couponData && (
                  <div className="flex items-center justify-between text-xs font-medium text-emerald-600">
                    <span>Coupon discount</span>
                    <span className="tabular-nums font-bold">
                      -₹{couponData.discountAmount}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between text-base font-extrabold text-slate-900 pt-1">
                  <span>Total</span>
                  <span className="tabular-nums">₹{finalTotal}</span>
                </div>
              </div>

              {items.length === 0 && (
                <div className="flex items-center gap-2 text-amber-700 bg-amber-50 border border-amber-200/70 rounded-xl p-3 text-xs font-semibold">
                  <PackageSearch size={14} />
                  No packages selected.
                </div>
              )}

              {createMutation.isError && (
                <p className="text-xs font-semibold text-red-600">
                  {createMutation.error.message}
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200/80">
                <button
                  type="button"
                  onClick={onClose}
                  className="text-xs font-bold text-slate-600 hover:bg-slate-200/70 px-4 py-2.5 rounded-xl transition-all cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={
                    !canSubmit || items.length === 0 || createMutation.isPending
                  }
                  className="flex flex-1 items-center justify-center gap-1.5 text-xs font-bold text-white bg-[#ff8f00] hover:bg-[#e68000] disabled:opacity-50 px-4 py-2.5 rounded-xl transition-all cursor-pointer"
                >
                  {createMutation.isPending && (
                    <Loader2 size={13} className="animate-spin" />
                  )}
                  <span>Confirm Booking</span>
                </button>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ChooseAddressModal
        open={choosingAddress}
        selectedId={selectedAddress?.id ?? null}
        confirmLabel="Confirm"
        onConfirm={(address) => {
          setPickedAddress(address);
          setChoosingAddress(false);
        }}
        onClose={() => {
          setChoosingAddress(false);
        }}
      />
    </>
  );
};

export default CreateBookingDialog;
