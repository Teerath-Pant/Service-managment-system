import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Loader2 } from "lucide-react";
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

const chip = (active: boolean) =>
  `text-xs font-bold py-2 rounded-lg border ${
    active
      ? "bg-[#ff8c00] border-[#ff8c00] text-white"
      : "bg-white border-slate-200 text-slate-600"
  }`;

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
        await navigate({ to: "/booking" });
      },
    }),
  );

  const canSend =
    problem.trim().length >= 5 &&
    addressId !== null &&
    slot !== null &&
    isOpen(slot);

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
        {SERVICE_AREA.city}.
      </p>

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

      <div className="space-y-1.5">
        <p className="text-xs font-bold text-slate-600">
          When should the service man come?
        </p>
        <p className="text-[11px] text-slate-400">
          Earliest visit is {MIN_NOTICE_HOURS} hours from now.
        </p>
        <div className="grid grid-cols-3 gap-2">
          {days.map((d) => (
            <button
              key={d.getTime()}
              type="button"
              onClick={() => {
                setPickedDay(d.getTime());
                setSlot(null);
              }}
              className={chip(d.getTime() === day.getTime())}
            >
              {d.toLocaleDateString("en-IN", {
                weekday: "short",
                day: "numeric",
                month: "short",
              })}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-4 gap-2 pt-1">
          {HOURS.map((hour) => slotAt(day, hour))
            .filter((s) => isOpen(s))
            .map((s) => (
              <button
                key={s.getTime()}
                type="button"
                onClick={() => {
                  setSlot(s);
                }}
                className={chip(slot?.getTime() === s.getTime())}
              >
                {s.toLocaleTimeString("en-IN", {
                  hour: "numeric",
                  minute: "2-digit",
                })}
              </button>
            ))}
        </div>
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
                <Link to="/profile" className="font-bold text-[#ff8c00]">
                  Add one in your profile
                </Link>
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

export default ServiceRequest;
