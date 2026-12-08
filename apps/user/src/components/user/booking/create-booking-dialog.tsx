import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, Link } from "@tanstack/react-router";
import { rpc } from "@shared/lib/rpc";
import CouponInput from "@/components/user/coupon-input";
import { Loader2, MapPin, PackageSearch, PlusCircle, Tag } from "lucide-react";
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

export type CheckoutItem = {
  packageId: string;
  quantity: number;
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

  const [addressId, setAddressId] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [couponData, setCouponData] = useState<{
    couponId: string;
    code: string;
    discountAmount: number;
  } | null>(null);

  const days = buildNextDays();

  const addressesQuery = rpc.addresses.list.queryOptions({
    input: { page: 1, pageSize: 50 },
  });
  const { data: addressesData, isLoading: addressesLoading } =
    useQuery(addressesQuery);

  const createMutation = useMutation(
    rpc.bookings.create.mutationOptions({
      meta: { successMessage: "Booking created successfully" },
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: rpc.bookings.getMyBookings.queryKey({ input: {} }),
        });
        onSuccess();
        await navigate({ to: "/booking" });
      },
    }),
  );

  const canSubmit =
    addressId !== null && selectedDate !== null && selectedTime !== null;
  const finalTotal = couponData
    ? Math.max(0, cartTotal - couponData.discountAmount)
    : cartTotal;

  // eslint-disable-next-line typescript/no-deprecated
  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (
      addressId === null ||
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
      addressId,
      scheduledAt,
      items,
      ...(couponData ? { couponCode: couponData.code } : {}),
    });
  };

  // const handleSubmit = (event: React.FormEvent) => {
  //   event.preventDefault();
  //   if (!addressId || selectedDate || selectedTime===null || selectedTime==="") {return;}

  //   const [hour, minute] = selectedTime.split(":").map(Number);
  //   const scheduledAt = new Date(selectedDate);
  //   scheduledAt.setHours(hour, minute, 0, 0);

  //   createMutation.mutate({
  //     addressId,
  //     scheduledAt,
  //     items,
  //     ...(couponData ? { couponCode: couponData.code } : {}),
  //   });
  // };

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
            Confirm Booking
          </DialogTitle>
          <DialogDescription className="text-slate-400 text-sm">
            Pick an address and a time slot to finish booking
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label className="text-xs font-bold text-slate-600">
              Service Address
            </Label>

            {addressesLoading && (
              <div className="flex items-center gap-2 text-slate-400 py-3">
                <Loader2 size={14} className="animate-spin stroke-2" />
                <span className="text-xs font-medium">
                  Loading addresses...
                </span>
              </div>
            )}

            {!addressesLoading &&
              (!addressesData || addressesData.items.length === 0) && (
                <div className="flex flex-col items-center gap-2 py-6 text-slate-400 border border-dashed border-slate-200 rounded-xl">
                  <MapPin size={20} className="stroke-[1.5]" />
                  <p className="text-xs font-medium">No saved addresses yet.</p>
                  <Link
                    to="/profile"
                    className="flex items-center gap-1 text-xs font-bold text-[#ff8f00] hover:text-[#e68000]"
                  >
                    <PlusCircle size={13} />
                    Add an address in your profile
                  </Link>
                </div>
              )}

            {!addressesLoading &&
              addressesData &&
              addressesData.items.length > 0 && (
                <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                  {addressesData.items.map((address) => (
                    <button
                      key={address.id}
                      type="button"
                      onClick={() => {
                        setAddressId(address.id);
                      }}
                      className={`w-full text-left p-3 rounded-xl border transition-all ${
                        addressId === address.id
                          ? "bg-[#ff8f00]/5 border-[#ff8f00]"
                          : "bg-white border-slate-200 hover:border-[#ff8f00]/40"
                      }`}
                    >
                      <p className="text-sm font-bold text-slate-800 wrap-break-words">
                        {address.label ?? "Address"} — {address.fullName}
                      </p>
                      <p className="text-xs font-medium text-slate-500 mt-0.5 wrap-break-words">
                        {address.addressLine1}, {address.city}, {address.state}{" "}
                        {address.postalCode}
                      </p>
                    </button>
                  ))}
                </div>
              )}
          </div>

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
            <Label className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
              <Tag size={12} /> Coupon Code (optional)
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
          <div className="space-y-1 border-t border-slate-100 pt-3">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Subtotal</span>
              <span>₹{cartTotal}</span>
            </div>
            {couponData && (
              <div className="flex items-center justify-between text-xs font-medium text-emerald-600">
                <span>Coupon discount</span>
                <span>-₹{couponData.discountAmount}</span>
              </div>
            )}
            <div className="flex items-center justify-between text-sm font-bold text-slate-900 pt-1">
              <span>Total</span>
              <span>₹{finalTotal}</span>
            </div>
          </div>

          {items.length === 0 && (
            <div className="flex items-center gap-2 text-amber-600 bg-amber-50 border border-amber-100 rounded-lg p-3 text-xs font-semibold">
              <PackageSearch size={14} />
              No packages selected.
            </div>
          )}

          {createMutation.isError && (
            <p className="text-xs font-semibold text-red-600">
              {createMutation.error.message}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-1 border-t border-slate-100 mt-2">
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
                !canSubmit || items.length === 0 || createMutation.isPending
              }
              className="flex items-center gap-1.5 text-xs font-bold text-white bg-[#ff8f00] hover:bg-[#e68000] disabled:opacity-50 px-4 py-2.5 rounded-xl transition-all"
            >
              {createMutation.isPending && (
                <Loader2 size={13} className="animate-spin" />
              )}
              <span>Confirm Booking</span>
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateBookingDialog;
