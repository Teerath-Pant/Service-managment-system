export const AvailabilitySection = "availability-section";

// import { useEffect, useState } from "react";
// import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
// import { rpc } from "@shared/lib/rpc";
// import { DayOfWeek } from "@repo/shared/enums";
// import type { PartnerAvailabilityUpsertInput } from "@repo/schemas/partner-availability" // adjust path to your actual schema file
// import { CalendarClock, Save } from "lucide-react";

// type Slot = PartnerAvailabilityUpsertInput;

// const dayLabels: Record<string, string> = {
//   monday: "Monday",
//   tuesday: "Tuesday",
//   wednesday: "Wednesday",
//   thursday: "Thursday",
//   friday: "Friday",
//   saturday: "Saturday",
//   sunday: "Sunday",
// };

// const defaultSlots: Slot[] = DayOfWeek.values.map((day) => ({
//   dayOfWeek: day,
//   startTime: "09:00",
//   endTime: "18:00",
//   isAvailable: true,
// }));

// const AvailabilitySection = () => {
//   const queryClient = useQueryClient();
//   const [slots, setSlots] = useState<Slot[]>(defaultSlots);

//   const listQuery = rpc.partners.profile.listAvailability.queryOptions();
//   const { data: availability, isLoading } = useQuery(listQuery);

//   useEffect(() => {
//     if (availability && availability.length > 0) {
//       setSlots(
//         DayOfWeek.values.map((day) => {
//           const existing = availability.find((a) => a.dayOfWeek === day);
//           return existing
//             ? {
//                 dayOfWeek: day,
//                 startTime: existing.startTime.slice(0, 5), // "09:00:00" -> "09:00"
//                 endTime: existing.endTime.slice(0, 5),
//                 isAvailable: existing.isAvailable,
//               }
//             : {
//                 dayOfWeek: day,
//                 startTime: "09:00",
//                 endTime: "18:00",
//                 isAvailable: false,
//               };
//         }),
//       );
//     }
//   }, [availability]);

//   const bulkMutation = useMutation(
//     rpc.partners.profile.bulkUpsertAvailability.mutationOptions({
//       meta: { successMessage: "Availability saved!" },
//       onSuccess: async () => {
//         await queryClient.invalidateQueries({ queryKey: listQuery.queryKey });
//       },
//     }),
//   );

//   const updateSlot = (day: string, patch: Partial<Slot>) => {
//     setSlots((prev) =>
//       prev.map((s) => (s.dayOfWeek === day ? { ...s, ...patch } : s)),
//     );
//   };

//   const handleSave = () => {
//     const normalizedSlots: Slot[] = slots.map((s) => ({
//       ...s,
//       startTime: s.startTime.slice(0, 5),
//       endTime: s.endTime.slice(0, 5),
//     }));
//     bulkMutation.mutate({ slots: normalizedSlots });
//   };

//   return (
//     <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-5">
//       <div className="flex items-center justify-between border-b border-slate-50 pb-3">
//         <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
//           <CalendarClock size={18} className="text-[#ff8f00]" /> Weekly
//           Availability
//         </h3>
//         <button
//           onClick={handleSave}
//           disabled={bulkMutation.isPending}
//           className="flex items-center gap-1 text-xs font-bold text-white bg-[#ff8f00] hover:bg-[#e68000] px-3 py-1.5 rounded-lg transition disabled:opacity-50"
//         >
//           <Save size={14} />{" "}
//           {bulkMutation.isPending ? "Saving..." : "Save Schedule"}
//         </button>
//       </div>

//       {isLoading ? (
//         <p className="text-xs text-slate-400">Loading availability...</p>
//       ) : (
//         <div className="space-y-2">
//           {slots.map((slot) => (
//             <div
//               key={slot.dayOfWeek}
//               className="flex flex-wrap items-center gap-3 bg-slate-50/50 border border-slate-100 rounded-xl p-3"
//             >
//               <label className="flex items-center gap-2 w-28 shrink-0">
//                 <input
//                   type="checkbox"
//                   checked={slot.isAvailable}
//                   onChange={(e) => {
//                     updateSlot(slot.dayOfWeek, {
//                       isAvailable: e.target.checked,
//                     });
//                   }}
//                 />
//                 <span className="text-sm font-semibold text-slate-700">
//                   {dayLabels[slot.dayOfWeek]}
//                 </span>
//               </label>

//               <input
//                 type="time"
//                 value={slot.startTime}
//                 disabled={!slot.isAvailable}
//                 onChange={(e) => {
//                   updateSlot(slot.dayOfWeek, { startTime: e.target.value });
//                 }}
//                 className="text-sm font-medium bg-white px-2 py-1.5 rounded-lg border border-slate-200 disabled:opacity-40"
//               />
//               <span className="text-xs text-slate-400">to</span>
//               <input
//                 type="time"
//                 value={slot.endTime}
//                 disabled={slot.isAvailable !== true}
//                 onChange={(e) => {
//                   updateSlot(slot.dayOfWeek, { endTime: e.target.value });
//                 }}
//                 className="text-sm font-medium bg-white px-2 py-1.5 rounded-lg border border-slate-200 disabled:opacity-40"
//               />
//             </div>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// };

// export default AvailabilitySection;