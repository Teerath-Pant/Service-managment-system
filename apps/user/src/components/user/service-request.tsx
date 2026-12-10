import { useState } from "react";
import AddressForm from "@shared/components/address/address-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, CalendarClock, Loader2 } from "lucide-react";
import {
  isInServiceArea,
  MIN_NOTICE_HOURS,
  SERVICE_AREA,
  VISITING_CHARGE,
} from "@repo/shared/service-area";
import { rpc } from "@shared/lib/rpc";
import { authClient } from "@shared/lib/auth-client";


// Visit hours: 9 AM to 7 PM, today and the next 5 days.
const HOURS = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19];
const DAY_COUNT = 6;

const slotAt = (day: Date, hour: number) => {
  const slot = new Date(day);
  slot.setHours(hour, 0, 0, 0);
  return slot;
};

const isOpen = (slot: Date) =>
  slot.getTime() >= Date.now() + MIN_NOTICE_HOURS * 60 * 60 * 1000;

const upcomingDays = () =>
  Array.from({ length: DAY_COUNT }, (_, i) => {
    const day = new Date();
    day.setDate(day.getDate() + i);
    day.setHours(0, 0, 0, 0);
    return day;
  }).filter((day) => HOURS.some((hour) => isOpen(slotAt(day, hour))));

const PARTS = [
  { label: "Morning", hours: [9, 10, 11] },
  { label: "Afternoon", hours: [12, 13, 14, 15] },
  { label: "Evening", hours: [16, 17, 18, 19] },
];

const dayLabel = (day: Date) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((day.getTime() - today.getTime()) / 86_400_000);
  if (diff === 0) {
    return "Today";
  }
  if (diff === 1) {
    return "Tomorrow";
  }
  return day.toLocaleDateString("en-IN", { weekday: "short" });
};

const timeLabel = (slot: Date) =>
  slot
    .toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })
    .toUpperCase();

type Props = {
  subCategoryId: string;
  subCategoryName: string;
  onBack: () => void;
};

// Describe the problem and send it to our team, who pick the partner.
const ServiceRequest = ({
  subCategoryId,
  subCategoryName,
  onBack,
}: Props) => {
  const { data: session, isPending: sessionLoading } = authClient.useSession();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [problem, setProblem] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  const [pickedDay, setPickedDay] = useState<number | null>(null);
  const [slot, setSlot] = useState<Date | null>(null);
  // Adding an address swaps the view but keeps this component (and what was typed) mounted.
  const [adding, setAdding] = useState(false);
  const days = upcomingDays();
  const day = days.find((d) => d.getTime() === pickedDay) ?? days[0]!;

  const addressesQuery = useQuery(
    rpc.addresses.list.queryOptions({
      input: { page: 1, pageSize: 50 },
      enabled: Boolean(session),
    }),
  );
  const addresses = addressesQuery.data?.items ?? [];
  const served = addresses.filter((a) => isInServiceArea(a));
  const addressId =
    picked ?? (served.find((a) => a.isDefault) ?? served[0])?.id ?? null;

  const sendMutation = useMutation(
    rpc.bookings.createRequest.mutationOptions({
      meta: { successMessage: "Request sent. We will confirm shortly." },
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: rpc.bookings.getMyBookings.key(),
        });
        await queryClient.invalidateQueries({ queryKey: rpc.wallet.key() });
        await navigate({ to: "/booking" });
      },
    }),
  );

  const canSend =
    problem.trim().length >= 5 &&
    addressId !== null &&
    slot !== null &&
    isOpen(slot);

  if (adding) {
    return (
      <AddressForm
        onSuccess={() => {
          void queryClient.invalidateQueries({ queryKey: rpc.addresses.key() });
          setAdding(false);
        }}
        onCancel={() => {
          setAdding(false);
        }}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 pr-8">
        <button type="button" onClick={onBack} aria-label="Back">
          <ArrowLeft size={20} />
        </button>
        <h2 className="text-xl font-bold">{subCategoryName}</h2>
      </div>

      <p className="text-xs font-semibold text-slate-600 bg-orange-50 rounded-xl p-3">
        Visiting charge ₹{VISITING_CHARGE} only. Available in{" "}
        {SERVICE_AREA.city}. If your wallet has ₹{VISITING_CHARGE}, it is used
        automatically.
      </p>

      <PriceList subCategoryId={subCategoryId} />

      <label className="block space-y-1.5">
        <span className="text-xs font-bold text-slate-600">
          What is the problem?
        </span>
        <textarea
          value={problem}
          maxLength={1000}
          rows={4}
          onChange={(event) => {
            setProblem(event.target.value);
          }}
          placeholder="e.g. AC is running but not cooling since yesterday"
          className="w-full text-sm p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500"
        />
      </label>

      <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-[#ff8c00]">
            <CalendarClock size={18} />
          </span>
          <div>
            <p className="text-sm font-bold text-slate-800">
              When should the service man come?
            </p>
            <p className="text-[11px] text-slate-500">
              Earliest visit is {MIN_NOTICE_HOURS}{" "}
              {MIN_NOTICE_HOURS === 1 ? "hour" : "hours"} from now.
            </p>
          </div>
        </div>

        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {days.map((d) => {
            const active = d.getTime() === day.getTime();
            return (
              <button
                key={d.getTime()}
                type="button"
                onClick={() => {
                  setPickedDay(d.getTime());
                  setSlot(null);
                }}
                className={`flex w-16 shrink-0 flex-col items-center rounded-xl border py-2 transition ${
                  active
                    ? "border-[#ff8c00] bg-[#ff8c00] text-white shadow-md shadow-orange-200"
                    : "border-slate-200 bg-white text-slate-600 hover:border-[#ff8c00]/50"
                }`}
              >
                <span className="text-[10px] font-semibold uppercase tracking-wide opacity-80">
                  {dayLabel(d)}
                </span>
                <span className="text-xl font-extrabold leading-tight">
                  {d.getDate()}
                </span>
                <span className="text-[10px] font-semibold opacity-80">
                  {d.toLocaleDateString("en-IN", { month: "short" })}
                </span>
              </button>
            );
          })}
        </div>

        <div className="space-y-3">
          {PARTS.map((part) => {
            const slots = part.hours
              .map((hour) => slotAt(day, hour))
              .filter((s) => isOpen(s));
            if (slots.length === 0) {
              return null;
            }
            return (
              <div key={part.label} className="space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                  {part.label}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {slots.map((s) => {
                    const active = slot?.getTime() === s.getTime();
                    return (
                      <button
                        key={s.getTime()}
                        type="button"
                        onClick={() => {
                          setSlot(s);
                        }}
                        className={`rounded-full border py-2 text-xs font-bold transition ${
                          active
                            ? "border-[#ff8c00] bg-orange-50 text-[#e67e00] ring-2 ring-[#ff8c00]/30"
                            : "border-slate-200 bg-white text-slate-600 hover:border-[#ff8c00]/50"
                        }`}
                      >
                        {timeLabel(s)}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {slot !== null && (
          <p className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
            Visit on{" "}
            {slot.toLocaleDateString("en-IN", {
              weekday: "long",
              day: "numeric",
              month: "short",
            })}{" "}
            at {timeLabel(slot)}
          </p>
        )}
      </div>

      {!sessionLoading && !session && (
        <p className="text-sm text-slate-600">
          <Link to="/login" className="font-bold text-[#ff8c00] underline">
            Log in
          </Link>{" "}
          to send your request.
        </p>
      )}

      {session && (
        <>
          <div className="space-y-1.5">
            <p className="text-xs font-bold text-slate-600">Address</p>
            {addressesQuery.isLoading && (
              <Loader2 size={16} className="animate-spin text-slate-400" />
            )}
            {!addressesQuery.isLoading && served.length === 0 && (
              <p className="text-sm text-slate-500">
                {addresses.length === 0
                  ? "No saved address."
                  : `None of your addresses is in ${SERVICE_AREA.city}.`}{" "}
              </p>
            )}
            {served.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => {
                  setPicked(a.id);
                }}
                className={`w-full text-left text-xs p-3 rounded-xl border ${
                  addressId === a.id
                    ? "border-[#ff8f00] bg-orange-50/50"
                    : "border-slate-200"
                }`}
              >
                <span className="block text-sm font-bold">
                  {a.label ?? "Address"} — {a.fullName}
                </span>
                {a.addressLine1}, {a.city} · {a.phone}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setAdding(true);
              }}
              className="text-xs font-bold text-[#ff8c00]"
            >
              + Add new address
            </button>
          </div>

          {sendMutation.isError && (
            <p className="text-xs font-semibold text-red-600">
              {sendMutation.error.message}
            </p>
          )}

          <button
            type="button"
            disabled={!canSend || sendMutation.isPending}
            onClick={() => {
              if (addressId !== null && slot !== null) {
                sendMutation.mutate({
                  subCategoryId,
                  addressId,
                  problem,
                  scheduledAt: slot,
                });
              }
            }}
            className="w-full text-sm font-bold text-white bg-[#ff8c00] hover:bg-orange-600 disabled:opacity-50 py-2.5 rounded-xl"
          >
            {sendMutation.isPending ? "Sending..." : "Send request"}
          </button>
        </>
      )}
    </div>
  );
};

// 360 → "6 hours", 90 → "1.5 hours", 30 → "0.5 hours".
const hoursLabel = (minutes: number) => {
  const hours = Math.round((minutes / 60) * 10) / 10;
  return `${hours} ${hours === 1 ? "hour" : "hours"}`;
};

const rupees = (amount: number) =>
  `₹${amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

// Packages the admin added under this sub-category, and the overall price:
// visiting charge plus the package the customer taps.
const PriceList = ({ subCategoryId }: { subCategoryId: string }) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { data, isLoading } = useQuery(
    rpc.services.packages.list.queryOptions({
      input: { page: 1, pageSize: 50, subCategory: { id: subCategoryId } },
    }),
  );
  const packages = (data?.items ?? []).filter((pkg) => pkg.isActive);
  const selected = packages.find((pkg) => pkg.id === selectedId) ?? null;
  const packagePrice =
    selected === null
      ? 0
      : Number(selected.discountPrice ?? selected.basePrice);
  const total = VISITING_CHARGE + packagePrice;

  return (
    <div className="space-y-3">
      {isLoading && (
        <Loader2 size={16} className="animate-spin text-slate-400" />
      )}

      {packages.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-bold text-slate-600">
            Price list{" "}
            <span className="font-medium text-slate-400">
              (tap one to see the total)
            </span>
          </p>
          <div className="space-y-2">
            {packages.map((pkg) => {
              const active = pkg.id === selectedId;
              return (
                <button
                  key={pkg.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setSelectedId(active ? null : pkg.id);
                  }}
                  className={`flex w-full items-start justify-between gap-3 rounded-xl border px-3 py-2.5 text-left transition ${
                    active
                      ? "border-[#ff8c00] bg-orange-50 ring-2 ring-[#ff8c00]/30"
                      : "border-slate-200 bg-white hover:border-[#ff8c00]/50"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-800">
                      {pkg.name}
                    </p>
                    {pkg.description !== null && pkg.description !== "" && (
                      <p className="text-[11px] text-slate-500 line-clamp-2">
                        {pkg.description}
                      </p>
                    )}
                    <p className="text-[11px] text-slate-400">
                      {hoursLabel(pkg.durationMinutes)}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-extrabold text-slate-900">
                      {rupees(Number(pkg.discountPrice ?? pkg.basePrice))}
                    </p>
                    {pkg.discountPrice !== null && (
                      <p className="text-[11px] text-slate-400 line-through">
                        {rupees(Number(pkg.basePrice))}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="space-y-1.5 rounded-xl border border-slate-200 bg-white p-3 text-sm">
        <div className="flex justify-between text-slate-600">
          <span>Visiting charge</span>
          <span className="font-semibold">{rupees(VISITING_CHARGE)}</span>
        </div>
        {selected !== null && (
          <div className="flex justify-between gap-3 text-slate-600">
            <span className="min-w-0 truncate">{selected.name}</span>
            <span className="font-semibold">{rupees(packagePrice)}</span>
          </div>
        )}
        <div className="flex justify-between border-t border-slate-100 pt-1.5 font-extrabold text-slate-900">
          <span>Overall price</span>
          <span>{rupees(total)}</span>
        </div>
        <p className="text-[11px] text-slate-500">
          {rupees(VISITING_CHARGE)} visiting charge is paid when you send the
          request.
        </p>
      </div>
    </div>
  );
};

export default ServiceRequest;
