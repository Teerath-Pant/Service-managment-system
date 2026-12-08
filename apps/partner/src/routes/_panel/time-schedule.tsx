import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { DayOfWeek } from "@repo/shared/enums";
import type { PartnerAvailabilityUpsertInput } from "@repo/schemas/partner-availability";
import { CalendarClock, Save, Loader2, Moon } from "lucide-react";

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

function AvailabilitySection(){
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
    <div className="w-full max-w-7xl mx-auto sm:p-6 border-slate-100 space-y-8 backdrop-blur-sm">
      {/* Premium Header Container */}
      <div className="flex flex-col pb-5 sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 bg-slate-50/50 rounded-2xl">
        <div className="flex items-center gap-4">
          <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-[#ff8f00]/10 text-[#ff8f00] ring-4 ring-[#ff8f00]/5">
            <CalendarClock size={22} className="stroke-[2.2]" />
          </div>
          <div>
            <h3 className="text-lg sm:text-2xl font-bold text-slate-900 tracking-tight">
              Weekly Availability
            </h3>
            <p className="text-sm font-medium text-slate-400 mt-0.5">
              Manage operational time blocks per day
            </p>
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={bulkMutation.isPending}
          className="flex items-center justify-center gap-1.5 text-sm font-bold text-white bg-[#ff8f00] hover:bg-[#e68000] active:scale-[0.97] px-6 py-3 rounded-xl shadow-md shadow-amber-500/10 transition-all duration-200 disabled:opacity-50 disabled:pointer-events-none"
        >
          {bulkMutation.isPending ? (
            <>
              <Loader2 size={15} className="animate-spin stroke-[2.5]" />
              <span>Saving Changes...</span>
            </>
          ) : (
            <>
              <Save size={15} className="stroke-[2.5]" />
              <span>Save Schedule</span>
            </>
          )}
        </button>
      </div>

      {/* Bento Grid Layout */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-24 bg-white rounded-2xl border border-slate-100">
          <Loader2
            size={32}
            className="animate-spin text-[#ff8f00] stroke-[1.8]"
          />
          <p className="text-xs font-bold text-slate-400 tracking-wider uppercase mt-4">
              Layout...
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {slots.map((slot) => {
            const active = slot.isAvailable ?? false;
            return (
              <div
                key={slot.dayOfWeek}
                className={`group relative flex flex-col justify-between p-5 rounded-2xl border transition-all duration-300 min-h-40 ${
                  active === undefined
                    ? "bg-slate-100/40 border-slate-200/40 opacity-75 hover:opacity-90"
                    : "bg-white border-slate-200 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.04)] hover:shadow-[0_14px_35px_-10px_rgba(255,143,0,0.08)] ring-1 ring-[#ff8f00]/5"
                }`}
              >
                {/* Top Section: Day Title & Toggle Switch */}
                <div className="flex items-center justify-between gap-2 border-b border-slate-50 pb-3">
                  <span
                    className={`text-sm font-bold tracking-tight transition-colors duration-200 ${
                      active===undefined ? "text-slate-400" : "text-slate-800"
                    }`}
                  >
                    {dayLabels[slot.dayOfWeek]}
                  </span>

                  {/* iOS Style Mini Switch */}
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

                {/* Bottom Section: Dynamic Inputs or Closed State */}
                <div className="mt-4 flex-1 flex flex-col justify-end">
                  {active ? (
                    <div className="space-y-2">
                      {/* Start Time Picker */}
                      <div className="flex items-center justify-between bg-slate-50 hover:bg-slate-100/70 p-1.5 rounded-xl border border-slate-200/40 transition">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider pl-2">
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
                          className="text-xs font-bold text-slate-700 bg-white px-2.5 py-1 rounded-lg border border-slate-200 shadow-sm focus:border-[#ff8f00] focus:ring-2 focus:ring-[#ff8f00]/10 transition outline-none text-center"
                        />
                      </div>

                      {/* End Time Picker */}
                      <div className="flex items-center justify-between bg-slate-50 hover:bg-slate-100/70 p-1.5 rounded-xl border border-slate-200/40 transition">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider pl-2">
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
                          className="text-xs font-bold text-slate-700 bg-white px-2.5 py-1 rounded-lg border border-slate-200 shadow-sm focus:border-[#ff8f00] focus:ring-2 focus:ring-[#ff8f00]/10 transition outline-none text-center"
                        />
                      </div>
                    </div>
                  ) : (
                    /* Elegant Closed Indicator */
                    <div className="flex flex-col items-center justify-center py-3 text-slate-300 selection:none">
                      <Moon size={16} className="stroke-2 text-slate-300" />
                      <span className="text-[11px] font-bold uppercase tracking-wider mt-1 text-slate-400/80">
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
};

export default AvailabilitySection;