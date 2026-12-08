// import { useState } from "react";
// import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
// import { rpc } from "@shared/lib/rpc";
// import { Loader2 } from "lucide-react";
// import { PartnerApprovalStatus } from "@repo/shared/enums";
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
//   DialogDescription,
// } from "@shared/components/ui/dialog";
// import { Label } from "@shared/components/ui/label";

// type AssignPartnerDialogProps = {
//   bookingId: string;
//   onClose: () => void;
// };

// const AssignPartnerDialog = ({
//   bookingId,
//   onClose,
// }: AssignPartnerDialogProps) => {
//   const queryClient = useQueryClient();
//   const [partnerId, setPartnerId] = useState("");

//   // Only approved partners can be assigned — matches backend's assignment rules
//   const partnersQuery = useQuery(
//     rpc.partners.profile.listAll.queryOptions({
//       input: {
//         page: 1,
//         pageSize: 100,
//         approvalStatus: PartnerApprovalStatus.approved,
//         status: "active",
//       },
//     }),
//   );

//   const assignMutation = useMutation(
//     rpc.bookings.assign.mutationOptions({
//       meta: { successMessage: "Partner assigned successfully" },
//       onSuccess: async () => {
//         await queryClient.invalidateQueries({
//           // no `input` here on purpose — this invalidates every cached
//           // listAll query regardless of status/page, and sidesteps status
//           // being a required field on the input type.
//           queryKey: rpc.bookings.listAll.key(),
//         });
//         await queryClient.invalidateQueries({
//           queryKey: rpc.bookings.getById.queryKey({ input: { id: bookingId } }),
//         });
//         await queryClient.invalidateQueries({
//           queryKey: rpc.bookings.getStatusHistory.queryKey({
//             input: { id: bookingId },
//           }),
//         });
//         onClose();
//       },
//     }),
//   );

//   // eslint-disable-next-line typescript/no-deprecated
//   const handleSubmit = (event: React.FormEvent) => {
//     event.preventDefault();
//     if (!partnerId) {
//       return;
//     }
//     assignMutation.mutate({ bookingId, partnerId });
//   };

//   return (
//     <Dialog
//       open
//       onOpenChange={(open) => {
//         // !open && onClose();
//         if (!open) {
//           onClose();
//         }
//       }}
//     >
//       <DialogContent className="sm:max-w-lg">
//         <DialogHeader>
//           <DialogTitle className="text-slate-900 font-bold">
//             Assign Partner
//           </DialogTitle>
//           <DialogDescription className="text-slate-400 text-sm">
//             Partner must already offer every package in this booking.
//           </DialogDescription>
//         </DialogHeader>

//         <form onSubmit={handleSubmit} className="space-y-4">
//           <div className="space-y-1.5">
//             <Label
//               htmlFor="partnerId"
//               className="text-xs font-bold text-slate-600"
//             >
//               Select Partner
//             </Label>

//             {partnersQuery.isLoading ? (
//               <div className="flex items-center gap-2 text-slate-400 py-3">
//                 <Loader2 size={14} className="animate-spin stroke-2" />
//                 <span className="text-xs font-medium">Loading partners...</span>
//               </div>
//             ) : (partnersQuery.data && partnersQuery.data.items.length === 0 ? (
//               <p className="text-xs font-medium text-slate-400 py-3">
//                 No approved partners available to assign.
//               </p>
//             ) : (
//               <select
//                 id="partnerId"
//                 value={partnerId}
//                 onChange={(event) => {
//                   setPartnerId(event.target.value);
//                 }}
//                 className="w-full text-sm font-medium text-slate-800 bg-slate-50/50 px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#ff8f00] focus:ring-1 focus:ring-[#ff8f00]"
//               >
//                 <option value="">-- Choose a partner --</option>
//                 {partnersQuery.data?.items.map((partner) => (
//                   <option key={partner.id} value={partner.id}>
//                     {partner.fullName || partner.name} — ★{" "}
//                     {partner.averageRating} ({partner.completedJobs} jobs)
//                   </option>
//                 ))}
//               </select>
//             ))}

//             <p className="text-[11px] text-slate-400">
//               Only approved partners are shown. The backend will still validate
//               that the selected partner offers every package in this booking.
//             </p>
//           </div>

//           {assignMutation.isError && (
//             <p className="text-xs font-semibold text-red-600">
//               {assignMutation.error.message}
//             </p>
//           )}

//           <div className="flex items-center justify-end gap-2 pt-1">
//             <button
//               type="button"
//               onClick={onClose}
//               className="text-xs font-bold text-slate-500 hover:text-slate-700 px-4 py-2.5 rounded-xl transition-all"
//             >
//               Cancel
//             </button>
//             <button
//               type="submit"
//               disabled={assignMutation.isPending || !partnerId}
//               className="flex items-center gap-1.5 text-xs font-bold text-white bg-[#ff8f00] hover:bg-[#e68000] disabled:opacity-50 px-4 py-2.5 rounded-xl transition-all"
//             >
//               {assignMutation.isPending && (
//                 <Loader2 size={13} className="animate-spin" />
//               )}
//               <span>Assign</span>
//             </button>
//           </div>
//         </form>
//       </DialogContent>
//     </Dialog>
//   );
// };

// export default AssignPartnerDialog;

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { Loader2 } from "lucide-react";
import { PartnerApprovalStatus } from "@repo/shared/enums";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@shared/components/ui/dialog";
import { Label } from "@shared/components/ui/label";

type AssignPartnerDialogProps = {
  bookingId: string;
  onClose: () => void;
};

const AssignPartnerDialog = ({
  bookingId,
  onClose,
}: AssignPartnerDialogProps) => {
  const queryClient = useQueryClient();
  const [partnerId, setPartnerId] = useState("");

  // Only approved partners can be assigned — matches backend's assignment rules
  const partnersQuery = useQuery(
    rpc.partners.profile.listAll.queryOptions({
      input: {
        page: 1,
        pageSize: 100,
        approvalStatus: PartnerApprovalStatus.approved,
        status: "active",
      },
    }),
  );

  const assignMutation = useMutation(
    rpc.bookings.assign.mutationOptions({
      meta: { successMessage: "Partner assigned successfully" },
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          // no `input` here on purpose — this invalidates every cached
          // listAll query regardless of status/page, and sidesteps status
          // being a required field on the input type.
          queryKey: rpc.bookings.listAll.key(),
        });
        await queryClient.invalidateQueries({
          queryKey: rpc.bookings.getById.queryKey({ input: { id: bookingId } }),
        });
        await queryClient.invalidateQueries({
          queryKey: rpc.bookings.getStatusHistory.queryKey({
            input: { id: bookingId },
          }),
        });
        onClose();
      },
    }),
  );

  // eslint-disable-next-line typescript/no-deprecated
  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!partnerId) {
      return;
    }
    assignMutation.mutate({ bookingId, partnerId });
  };

  const renderPartnerField = () => {
    if (partnersQuery.isLoading) {
      return (
        <div className="flex items-center gap-2 text-slate-400 py-3">
          <Loader2 size={14} className="animate-spin stroke-2" />
          <span className="text-xs font-medium">Loading partners...</span>
        </div>
      );
    }

    if (partnersQuery.data && partnersQuery.data.items.length === 0) {
      return (
        <p className="text-xs font-medium text-slate-400 py-3">
          No approved partners available to assign.
        </p>
      );
    }

    return (
      <select
        id="partnerId"
        value={partnerId}
        onChange={(event) => {
          setPartnerId(event.target.value);
        }}
        className="w-full text-sm font-medium text-slate-800 bg-slate-50/50 px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#ff8f00] focus:ring-1 focus:ring-[#ff8f00]"
      >
        <option value="">-- Choose a partner --</option>
        {partnersQuery.data?.items.map((partner) => (
          <option key={partner.id} value={partner.id}>
            {partner.fullName || partner.name} — ★{" "}
            {partner.averageRating} ({partner.completedJobs} jobs)
          </option>
        ))}
      </select>
    );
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
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-slate-900 font-bold">
            Assign Partner
          </DialogTitle>
          <DialogDescription className="text-slate-400 text-sm">
            Partner must already offer every package in this booking.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label
              htmlFor="partnerId"
              className="text-xs font-bold text-slate-600"
            >
              Select Partner
            </Label>

            {renderPartnerField()}

            <p className="text-[11px] text-slate-400">
              Only approved partners are shown. The backend will still validate
              that the selected partner offers every package in this booking.
            </p>
          </div>

          {assignMutation.isError && (
            <p className="text-xs font-semibold text-red-600">
              {assignMutation.error.message}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="text-xs font-bold text-slate-500 hover:text-slate-700 px-4 py-2.5 rounded-xl transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={assignMutation.isPending || !partnerId}
              className="flex items-center gap-1.5 text-xs font-bold text-white bg-[#ff8f00] hover:bg-[#e68000] disabled:opacity-50 px-4 py-2.5 rounded-xl transition-all"
            >
              {assignMutation.isPending && (
                <Loader2 size={13} className="animate-spin" />
              )}
              <span>Assign</span>
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AssignPartnerDialog;