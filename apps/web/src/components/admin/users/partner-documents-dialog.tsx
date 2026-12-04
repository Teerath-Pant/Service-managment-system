// import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
// import { rpc } from "@/lib/rpc";
// import { Check, FileText, Loader2, X } from "lucide-react";
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
//   DialogDescription,
// } from "@/components/ui/dialog";

// type PartnerDocumentsDialogProps = {
//   partnerId: string;
//   onClose: () => void;
// };

// const PartnerDocumentsDialog = ({ partnerId, onClose }: PartnerDocumentsDialogProps) => {
//   const queryClient = useQueryClient();

//   const docsQuery = rpc.partners.profile.listDocumentsByPartnerId.queryOptions({
//     input: { partnerId },
//   });
//   const { data: documents, isLoading } = useQuery(docsQuery);

//   const verifyMutation = useMutation(
//     rpc.partners.profile.verifyDocument.mutationOptions({
//       meta: { successMessage: "Document status updated" },
//       onSuccess: () => {
//         queryClient.invalidateQueries({ queryKey: docsQuery.queryKey });
//       },
//     }),
//   );

//   return (
//     <Dialog open onOpenChange={(open) => !open && onClose()}>
//       <DialogContent className="sm:max-w-lg max-h-[80vh] overflow-y-auto">
//         <DialogHeader>
//           <DialogTitle className="text-slate-900 font-bold">
//             KYC Documents
//           </DialogTitle>
//           <DialogDescription className="text-slate-400 text-sm">
//             Review and verify submitted documents
//           </DialogDescription>
//         </DialogHeader>

//         {isLoading && (
//           <div className="flex items-center justify-center gap-2 py-10 text-slate-400">
//             <Loader2 size={18} className="animate-spin" />
//             <span className="text-xs font-medium">Loading documents...</span>
//           </div>
//         )}

//         {!isLoading && (!documents || documents.length === 0) && (
//           <p className="text-xs font-medium text-slate-400 text-center py-8">
//             No documents submitted yet.
//           </p>
//         )}

//         {!isLoading && documents && documents.length > 0 && (
//           <div className="space-y-3">
//             {documents.map((doc) => (
//               <div
//                 key={doc.id}
//                 className="border border-slate-200 rounded-xl p-4 space-y-2"
//               >
//                 <div className="flex items-center justify-between">
//                   <div className="flex items-center gap-2">
//                     <FileText size={15} className="text-slate-400" />
//                     <span className="text-sm font-bold text-slate-800 capitalize">
//                       {doc.documentType.replace(/_/g, " ")}
//                     </span>
//                   </div>
//                   <span
//                     className={`text-[9px] font-extrabold px-2 py-1 rounded uppercase tracking-wide ${
//                       doc.verified
//                         ? "bg-emerald-50 text-emerald-700"
//                         : "bg-amber-50 text-amber-700"
//                     }`}
//                   >
//                     {doc.verified ? "Verified" : "Pending"}
//                   </span>
//                 </div>

//                 <p className="text-xs font-mono text-slate-500">
//                   {doc.documentNumber}
//                 </p>

//                 <div className="flex items-center gap-2 pt-1">
//                   <button
//                     disabled={verifyMutation.isPending}
//                     onClick={() =>
//                       verifyMutation.mutate({ documentId: doc.id, verified: true })
//                     }
//                     className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 disabled:opacity-50 px-2.5 py-1.5 rounded-lg transition-all"
//                   >
//                     <Check size={12} />
//                     Verify
//                   </button>
//                   <button
//                     disabled={verifyMutation.isPending}
//                     onClick={() =>
//                       verifyMutation.mutate({ documentId: doc.id, verified: false })
//                     }
//                     className="flex items-center gap-1 text-[11px] font-bold text-red-600 bg-red-50 hover:bg-red-100 disabled:opacity-50 px-2.5 py-1.5 rounded-lg transition-all"
//                   >
//                     <X size={12} />
//                     Reject
//                   </button>
//                 </div>
//               </div>
//             ))}
//           </div>
//         )}
//       </DialogContent>
//     </Dialog>
//   );
// };

// export default PartnerDocumentsDialog;

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@/lib/rpc";
import { Check, FileText, Loader2, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

type PartnerDocumentsDialogProps = {
  partnerId: string;
  onClose: () => void;
};

const PartnerDocumentsDialog = ({
  partnerId,
  onClose,
}: PartnerDocumentsDialogProps) => {
  const queryClient = useQueryClient();

  const docsQuery = rpc.partners.profile.listDocumentsByPartnerId.queryOptions({
    input: { partnerId },
  });
  const { data: documents, isLoading } = useQuery(docsQuery);

  const verifyMutation = useMutation(
    rpc.partners.profile.verifyDocument.mutationOptions({
      meta: { successMessage: "Document status updated" },
      onSuccess: async () => {
        await queryClient.invalidateQueries({ queryKey: docsQuery.queryKey });
      },
    }),
  );

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) {onClose();}
      }}
    >
      <DialogContent className="sm:max-w-lg max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-slate-900 font-bold">
            KYC Documents
          </DialogTitle>
          <DialogDescription className="text-slate-400 text-sm">
            Review and verify submitted documents
          </DialogDescription>
        </DialogHeader>

        {isLoading && (
          <div className="flex items-center justify-center gap-2 py-10 text-slate-400">
            <Loader2 size={18} className="animate-spin" />
            <span className="text-xs font-medium">Loading documents...</span>
          </div>
        )}

        {!isLoading && (!documents || documents.length === 0) && (
          <p className="text-xs font-medium text-slate-400 text-center py-8">
            No documents submitted yet.
          </p>
        )}

        {!isLoading && documents && documents.length > 0 && (
          <div className="space-y-3">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="border border-slate-200 rounded-xl p-4 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText size={15} className="text-slate-400" />
                    <span className="text-sm font-bold text-slate-800 capitalize">
                      {doc.documentType.replaceAll('_', " ")}
                    </span>
                  </div>
                  <span
                    className={`text-[9px] font-extrabold px-2 py-1 rounded uppercase tracking-wide ${
                      doc.verified
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {doc.verified ? "Verified" : "Pending"}
                  </span>
                </div>

                <p className="text-xs font-mono text-slate-500">
                  {doc.documentNumber}
                </p>

                {/* YAHAN CHANGE HUA HAI: Agar document already verified hai, toh action buttons nahi dikhenge */}
                {!doc.verified && (
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      disabled={verifyMutation.isPending}
                      onClick={() =>{
                        verifyMutation.mutate({
                          documentId: doc.id,
                          verified: true,
                        })}
                      }
                      className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 disabled:opacity-50 px-2.5 py-1.5 rounded-lg transition-all"
                    >
                      <Check size={12} />
                      Verify
                    </button>
                    <button
                      disabled={verifyMutation.isPending}
                      onClick={() =>{
                        verifyMutation.mutate({
                          documentId: doc.id,
                          verified: false,
                        })}
                      }
                      className="flex items-center gap-1 text-[11px] font-bold text-red-600 bg-red-50 hover:bg-red-100 disabled:opacity-50 px-2.5 py-1.5 rounded-lg transition-all"
                    >
                      <X size={12} />
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default PartnerDocumentsDialog;
