import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { Check, FileText, Loader2, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@shared/components/ui/dialog";

type PartnerDocumentsDialogProps = {
  partnerId: string;
  onClose: () => void;
};

// Documents are in a private bucket; fetch short-lived signed links on demand.
const DocumentImages = ({ documentId }: { documentId: string }) => {
  const { data, isLoading, isError } = useQuery(
    rpc.partners.profile.getDocumentImageUrls.queryOptions({
      input: { id: documentId },
      // Signed links expire in 5 min.
      staleTime: 4 * 60 * 1000,
    }),
  );

  if (isLoading) {
    return <Loader2 size={16} className="animate-spin text-slate-400" />;
  }
  if (isError || !data) {
    return <p className="text-xs text-red-600">Could not load images</p>;
  }
  return (
    <div className="grid grid-cols-2 gap-2">
      {[
        { label: "Front", url: data.front },
        ...(data.back === null ? [] : [{ label: "Back", url: data.back }]),
      ].map(({ label, url }) => (
        <a key={label} href={url} target="_blank" rel="noreferrer">
          <img
            src={url}
            alt={`${label} of document`}
            className="w-full h-32 object-cover rounded-lg border border-slate-200"
          />
          <span className="text-[10px] font-bold text-slate-400 uppercase">
            {label}
          </span>
        </a>
      ))}
    </div>
  );
};

const PartnerDocumentsDialog = ({
  partnerId,
  onClose,
}: PartnerDocumentsDialogProps) => {
  const queryClient = useQueryClient();
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [reason, setReason] = useState("");

  const docsQuery = rpc.partners.profile.listDocumentsByPartnerId.queryOptions({
    input: { partnerId },
  });
  const { data: documents, isLoading } = useQuery(docsQuery);

  const verifyMutation = useMutation(
    rpc.partners.profile.verifyDocument.mutationOptions({
      meta: { successMessage: "Document status updated" },
      onSuccess: async () => {
        setRejectingId(null);
        setReason("");
        await queryClient.invalidateQueries({ queryKey: docsQuery.queryKey });
        await queryClient.invalidateQueries({
          queryKey: rpc.partners.profile.listAll.key(),
        });
      },
    }),
  );

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
    >
      <DialogContent className="sm:max-w-lg max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-slate-900 font-bold">
            KYC Documents
          </DialogTitle>
          <DialogDescription className="text-slate-400 text-sm">
            Check the images against the number, then verify or reject.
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

        {documents && documents.length > 0 && (
          <div className="space-y-3">
            {documents.map((doc) => {
              const rejected = !doc.verified && doc.rejectionReason !== null;
              let badge = { label: "Pending", cls: "bg-amber-50 text-amber-700" };
              if (doc.verified) {
                badge = { label: "Verified", cls: "bg-emerald-50 text-emerald-700" };
              } else if (rejected) {
                badge = { label: "Rejected", cls: "bg-red-50 text-red-600" };
              }
              return (
                <div
                  key={doc.id}
                  className="border border-slate-200 rounded-xl p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileText size={15} className="text-slate-400" />
                      <span className="text-sm font-bold text-slate-800 capitalize">
                        {doc.documentType.replaceAll("_", " ")}
                      </span>
                    </div>
                    <span
                      className={`text-[9px] font-extrabold px-2 py-1 rounded uppercase tracking-wide ${badge.cls}`}
                    >
                      {badge.label}
                    </span>
                  </div>

                  <p className="text-xs font-mono text-slate-500">
                    {doc.documentNumber}
                  </p>

                  <DocumentImages documentId={doc.id} />

                  {rejected && (
                    <p className="text-xs font-medium text-red-700">
                      Reason: {doc.rejectionReason}
                    </p>
                  )}

                  {!doc.verified && !rejected && rejectingId !== doc.id && (
                    <div className="flex items-center gap-2">
                      <button
                        disabled={verifyMutation.isPending}
                        onClick={() => {
                          verifyMutation.mutate({
                            documentId: doc.id,
                            verified: true,
                          });
                        }}
                        className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 disabled:opacity-50 px-2.5 py-1.5 rounded-lg transition-all"
                      >
                        <Check size={12} />
                        Verify
                      </button>
                      <button
                        onClick={() => {
                          setRejectingId(doc.id);
                          setReason("");
                        }}
                        className="flex items-center gap-1 text-[11px] font-bold text-red-600 bg-red-50 hover:bg-red-100 px-2.5 py-1.5 rounded-lg transition-all"
                      >
                        <X size={12} />
                        Reject
                      </button>
                    </div>
                  )}

                  {rejectingId === doc.id && (
                    <div className="space-y-2">
                      <textarea
                        value={reason}
                        onChange={(e) => {
                          setReason(e.target.value);
                        }}
                        maxLength={300}
                        rows={2}
                        placeholder="Why is it rejected? (shown to the partner)"
                        className="w-full text-sm border border-slate-200 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-red-300"
                      />
                      {verifyMutation.isError && (
                        <p className="text-xs text-red-600">
                          {verifyMutation.error.message}
                        </p>
                      )}
                      <div className="flex gap-2">
                        <button
                          disabled={
                            verifyMutation.isPending || reason.trim().length < 3
                          }
                          onClick={() => {
                            verifyMutation.mutate({
                              documentId: doc.id,
                              verified: false,
                              reason: reason.trim(),
                            });
                          }}
                          className="text-[11px] font-bold text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 px-3 py-1.5 rounded-lg"
                        >
                          Confirm reject
                        </button>
                        <button
                          onClick={() => {
                            setRejectingId(null);
                          }}
                          className="text-[11px] font-bold text-slate-500 px-3 py-1.5"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default PartnerDocumentsDialog;
