import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { DayOfWeek } from "@repo/shared/enums";
import type { PartnerAvailabilityUpsertInput } from "@repo/schemas/partner-availability";
import { CalendarClock, Clock3, Loader2, Moon, Save } from "lucide-react";
import { PartnerPageHeader } from "@/components/partner/shared/page-header";

type Slot = PartnerAvailabilityUpsertInput;

export const Route = createFileRoute("/_panel/time-schedule")({
  component: AvailabilitySection,
});

const dayLabels: Record<string, string> = {
  monday: "Monday",
  tuesday: "Tuesday",
  wednesday: "Wednesday",
  thursday: "Thursday",
  friday: "Friday",
  saturday: "Saturday",
  sunday: "Sunday",
};

const defaultSlots: Slot[] = DayOfWeek.values.map((day) => ({
  dayOfWeek: day,
  startTime: "09:00",
  endTime: "18:00",
  isAvailable: true,
}));

function AvailabilitySection() {
  const queryClient = useQueryClient();
  const [slots, setSlots] = useState<Slot[]>(defaultSlots);

  const listQuery = rpc.partners.profile.listAvailability.queryOptions();
  const { data: availability, isLoading } = useQuery(listQuery);

  useEffect(() => {
    if (availability && availability.length > 0) {
      setSlots(
        DayOfWeek.values.map((day) => {
          const existing = availability.find((a) => a.dayOfWeek === day);
          return existing
            ? {
                dayOfWeek: day,
                startTime: existing.startTime.slice(0, 5),
                endTime: existing.endTime.slice(0, 5),
                isAvailable: existing.isAvailable,
              }
            : {
                dayOfWeek: day,
                startTime: "09:00",
                endTime: "18:00",
                isAvailable: false,
              };
        }),
      );
    }
  }, [availability]);

  const bulkMutation = useMutation(
    rpc.partners.profile.bulkUpsertAvailability.mutationOptions({
      meta: { successMessage: "Availability saved!" },
      onSuccess: async () => {
        await queryClient.invalidateQueries({ queryKey: listQuery.queryKey });
      },
    }),
  );

  const updateSlot = (day: string, patch: Partial<Slot>) => {
    setSlots((prev) =>
      prev.map((s) => (s.dayOfWeek === day ? { ...s, ...patch } : s)),
    );
  };

  const handleSave = () => {
    const normalizedSlots: Slot[] = slots.map((s) => ({
      ...s,
      startTime: s.startTime.slice(0, 5),
      endTime: s.endTime.slice(0, 5),
    }));
    bulkMutation.mutate({ slots: normalizedSlots });
  };

  return (
    <div className="space-y-6">
      <PartnerPageHeader
        icon={CalendarClock}
        title="Weekly Availability"
        description="Switch off the days you do not work. Admin, staff and franchise will not assign you a booking on a day that is off."
        actions={
          <button
            type="button"
            onClick={handleSave}
            disabled={bulkMutation.isPending}
            className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#ff8f00] px-5 py-2.5 text-xs font-bold text-white shadow-xs transition-all hover:bg-[#e68000] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50"
          >
            {bulkMutation.isPending ? (
              <>
                <Loader2 size={15} className="animate-spin stroke-[2.5]" />
                <span>Saving…</span>
              </>
            ) : (
              <>
                <Save size={15} className="stroke-[2.5]" />
                <span>Save Schedule</span>
              </>
            )}
          </button>
        }
      />

      {isLoading ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white py-24">
          <Loader2
            size={30}
            className="animate-spin stroke-[1.8] text-[#ff8f00]"
          />
          <p className="mt-4 text-xs font-bold uppercase tracking-wider text-slate-400">
            Loading schedule…
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {slots.map((slot) => {
            const active = slot.isAvailable ?? false;
            return (
              <div
                key={slot.dayOfWeek}
                className={`group relative flex min-h-42 flex-col justify-between overflow-hidden rounded-2xl border p-5 transition-all duration-200 ${
                  active
                    ? "border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:border-orange-200/80 hover:shadow-md"
                    : "border-slate-200/60 bg-slate-50/70 opacity-85"
                }`}
              >
                {active ? (
                  <Clock3
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-4 -bottom-4 h-24 w-24 -rotate-12 text-orange-500/[0.04]"
                  />
                ) : (
                  <Moon
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-4 -bottom-4 h-24 w-24 -rotate-12 text-slate-400/[0.06]"
                  />
                )}

                <div className="relative z-10 flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <span
                    className={`text-sm font-bold tracking-tight transition-colors duration-200 ${
                      active ? "text-slate-900" : "text-slate-400"
                    }`}
                  >
                    {dayLabels[slot.dayOfWeek]}
                  </span>

                  <button
                    aria-label="Toggle Availability"
                    type="button"
                    onClick={() => {
                      updateSlot(slot.dayOfWeek, { isAvailable: !active });
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border border-transparent transition-colors duration-200 ease-in-out outline-none ${
                      active ? "bg-[#ff8f00]" : "bg-slate-200"
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                        active ? "translate-x-4" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                <div className="relative z-10 mt-4 flex flex-1 flex-col justify-end">
                  {active ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between rounded-xl border border-slate-200/60 bg-slate-50 p-1.5 transition hover:bg-slate-100/70">
                        <span className="pl-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          From
                        </span>
                        <input
                          type="time"
                          value={slot.startTime}
                          onChange={(e) => {
                            updateSlot(slot.dayOfWeek, {
                              startTime: e.target.value,
                            });
                          }}
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-center text-xs font-bold text-slate-700 shadow-xs outline-none transition focus:border-[#ff8f00]"
                        />
                      </div>

                      <div className="flex items-center justify-between rounded-xl border border-slate-200/60 bg-slate-50 p-1.5 transition hover:bg-slate-100/70">
                        <span className="pl-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          To
                        </span>
                        <input
                          type="time"
                          value={slot.endTime}
                          onChange={(e) => {
                            updateSlot(slot.dayOfWeek, {
                              endTime: e.target.value,
                            });
                          }}
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-center text-xs font-bold text-slate-700 shadow-xs outline-none transition focus:border-[#ff8f00]"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-3 text-slate-400">
                      <Moon size={16} className="stroke-2 text-slate-300" />
                      <span className="mt-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Closed
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default AvailabilitySection;
