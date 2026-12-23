import {
  DOCUMENT_NUMBER_RULES,
  documentNumberError,
  normalizeDocumentNumber,
} from "@repo/shared/document-number";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { DocumentType } from "@repo/shared/enums";
import { KycStatusBadge } from "@shared/components/kyc-badge";
import { fileToBase64 } from "@shared/lib/file-to-base64";
import {
  FileText,
  CheckCircle,
  Clock,
  Plus,
  ShieldAlert,
  Trash2,
  X,
} from "lucide-react";
import kycDocAnim from "@/assets/lottie/kyc-doc.lottie";
import { LottieEmptyState } from "@/components/partner/shared/lottie-state";

const docLabels: Record<string, string> = {
  aadhaar: "Aadhaar Card",
  pan: "PAN Card",
  passport: "Passport",
  driving_license: "Driving License",
};

// What was picked, shown as soon as it is selected, with a way to pick another.
const ImagePreview = ({
  src,
  label,
  onRemove,
}: {
  src: string;
  label: string;
  onRemove: () => void;
}) => (
  <div className="mt-2 space-y-1">
    <a href={src} target="_blank" rel="noreferrer" title="Open full size">
      <img
        src={src}
        alt={`${label} of the document you selected`}
        className="h-32 w-full rounded-lg border border-slate-200 bg-slate-50 object-contain"
      />
    </a>
    <div className="flex items-center justify-between">
      <span className="text-[10px] font-semibold text-emerald-600">
        ✓ {label} selected
      </span>
      <button
        type="button"
        onClick={onRemove}
        className="text-[10px] font-bold text-red-500 hover:underline"
      >
        Remove
      </button>
    </div>
  </div>
);

const DocumentsSection = () => {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [documentType, setDocumentType] = useState<DocumentType>(
    DocumentType.values[0],
  );
  const [documentNumber, setDocumentNumber] = useState("");
  const [frontImage, setFrontImage] = useState<string | null>(null);
  const [backImage, setBackImage] = useState<string | null>(null);
  // Changing a key gives the native file input a fresh, empty state ("Remove").
  const [frontInputKey, setFrontInputKey] = useState(0);
  const [backInputKey, setBackInputKey] = useState(0);
  const [error, setError] = useState("");

  const listQuery = rpc.partners.profile.listDocuments.queryOptions();
  const { data: documents, isLoading } = useQuery(listQuery);
  const { data: kyc } = useQuery(
    rpc.partners.profile.getKycStatus.queryOptions(),
  );

  const deleteMutation = useMutation(
    rpc.partners.profile.deleteDocument.mutationOptions({
      meta: { successMessage: "Document removed" },
      onSuccess: async () => {
        await queryClient.invalidateQueries({ queryKey: listQuery.queryKey });
        await queryClient.invalidateQueries({
          queryKey: rpc.partners.profile.getKycStatus.key(),
        });
      },
    }),
  );

  const resetForm = () => {
    setDocumentNumber("");
    setFrontImage(null);
    setBackImage(null);
    setFrontInputKey((k) => k + 1);
    setBackInputKey((k) => k + 1);
    setError("");
  };

  const closeModal = () => {
    setShowForm(false);
    resetForm();
  };

  const addMutation = useMutation(
    rpc.partners.profile.addDocument.mutationOptions({
      meta: { successMessage: "Document uploaded!" },
      onSuccess: async () => {
        await queryClient.invalidateQueries({ queryKey: listQuery.queryKey });
        await queryClient.invalidateQueries({
          queryKey: rpc.partners.profile.getKycStatus.key(),
        });
        setShowForm(false);
        resetForm();
      },
    }),
  );

  const handleFrontUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      setFrontImage(await fileToBase64(file));
    }
  };

  const handleBackUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setBackImage(await fileToBase64(file));
    }
  };

  const handleSubmit = () => {
    setError("");
    const numberError = documentNumberError(documentType, documentNumber);
    if (numberError !== null) {
      setError(numberError);
      return;
    }
    if (frontImage === null || frontImage === "") {
      setError("Front image is required");
      return;
    }

    addMutation.mutate({
      documentType,
      documentNumber: normalizeDocumentNumber(documentNumber),
      frontImage,
      backImage,
    });
  };

  return (
    <div className="sm:p-6 border bg-white rounded-2xl min-h-78  shadow-sm border-slate-100 space-y-5">
      <div className="flex items-center justify-between border-b border-slate-50 pb-3">
        <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
          <FileText size={18} className="text-[#ff8f00]" /> KYC Documents
        </h3>
        <button
          onClick={() => {
            setShowForm(true);
          }}
          className="flex items-center gap-1 text-xs font-bold text-orange-600 bg-orange-50 hover:bg-orange-100 px-3 py-1.5 rounded-lg transition"
        >
          <Plus size={14} /> Add Document
        </button>
      </div>

      {kyc && (
        <div className="flex items-center justify-between gap-2">
          <KycStatusBadge status={kyc.status} />
          {kyc.status === "not_submitted" && (
            <span className="text-[11px] text-slate-400">
              Upload an ID (Aadhaar, PAN, passport or licence) to get verified.
            </span>
          )}
        </div>
      )}

      <div className="space-y-2">
        {isLoading && (
          <p className="text-xs text-slate-400">Loading documents...</p>
        )}
        {documents?.length === 0 && (
          <LottieEmptyState
            compact
            animationData={kycDocAnim}
            title="No KYC documents uploaded yet"
            description="Submit Aadhaar, PAN, passport, or driving license to verify your partner account."
            action={
              <button
                type="button"
                onClick={() => {
                  setShowForm(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#ff8c00] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#e67e00]"
              >
                <Plus size={14} />
                <span>Add Document</span>
              </button>
            }
          />
        )}
        {documents?.map((doc) => {
          const rejected = !doc.verified && doc.rejectionReason !== null;
          return (
            <div
              key={doc.id}
              className={`border rounded-xl p-3 space-y-2 ${
                rejected
                  ? "bg-red-50/40 border-red-100"
                  : "bg-slate-50/50 border-slate-100"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {docLabels[doc.documentType] ?? doc.documentType}
                  </p>
                  <p className="text-xs text-slate-500 font-mono">
                    {doc.documentNumber}
                  </p>
                </div>
                {doc.verified && (
                  <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
                    <CheckCircle size={12} /> Verified
                  </span>
                )}
                {!doc.verified && !rejected && (
                  <span className="flex items-center gap-1 text-xs font-semibold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-100">
                    <Clock size={12} /> Under review
                  </span>
                )}
                {rejected && (
                  <span className="flex items-center gap-1 text-xs font-semibold text-red-600 bg-red-50 px-2.5 py-1 rounded-full border border-red-100">
                    <ShieldAlert size={12} /> Rejected
                  </span>
                )}
              </div>

              {rejected && (
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-medium text-red-700">
                    Reason: {doc.rejectionReason}
                  </p>
                  <button
                    type="button"
                    disabled={deleteMutation.isPending}
                    onClick={() => {
                      deleteMutation.mutate({ id: doc.id });
                    }}
                    className="shrink-0 flex items-center gap-1 text-[11px] font-bold text-red-600 hover:text-red-700 disabled:opacity-50"
                  >
                    <Trash2 size={12} /> Remove & re-upload
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Modal */}
      {showForm && (
        <button
          type="button"
          aria-label="Close modal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 cursor-default"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              closeModal();
            }
          }}
        >
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-5 space-y-4 relative text-left cursor-auto">
            <div className="flex items-center justify-between border-b border-slate-50 pb-3">
              <h4 className="text-base font-bold text-slate-800">
                Add Document
              </h4>
              <button
                onClick={closeModal}
                className="text-slate-400 hover:text-slate-600 transition"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="document-type"
                  className="text-xs font-semibold text-slate-400 uppercase tracking-wider"
                >
                  Document Type
                </label>
                <select
                  id="document-type"
                  value={documentType}
                  onChange={(e) => {
                    const { value } = e.target;
                    if (
                      value === "passport" ||
                      value === "driving_license" ||
                      value === "aadhaar" ||
                      value === "pan"
                    ) {
                      setDocumentType(value);
                      setDocumentNumber("");
                      setError("");
                    }
                  }}
                  className="w-full text-sm font-medium bg-white px-3 py-2.5 rounded-xl border border-slate-200 mt-1"
                >
                  {DocumentType.values.map((v) => (
                    <option key={v} value={v}>
                      {docLabels[v]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="document-number"
                  className="text-xs font-semibold text-slate-400 uppercase tracking-wider"
                >
                  Document Number
                </label>
                <input
                  id="document-number"
                  type="text"
                  value={documentNumber}
                  maxLength={DOCUMENT_NUMBER_RULES[documentType].maxLength}
                  autoCapitalize="characters"
                  inputMode={documentType === "aadhaar" ? "numeric" : "text"}
                  placeholder={DOCUMENT_NUMBER_RULES[documentType].hint}
                  onChange={(e) => {
                    setDocumentNumber(e.target.value.toUpperCase());
                    setError("");
                  }}
                  className={`w-full text-sm font-medium bg-white px-3 py-2.5 rounded-xl border mt-1 ${
                    documentNumber !== "" &&
                    documentNumberError(documentType, documentNumber) !== null
                      ? "border-red-300"
                      : "border-slate-200"
                  }`}
                />
                <p className="mt-1 text-[10px] text-slate-400">
                  {DOCUMENT_NUMBER_RULES[documentType].hint}
                </p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="document-front-image"
                  className="text-xs font-semibold text-slate-400 uppercase tracking-wider"
                >
                  Front Image *
                </label>
                <input
                  key={frontInputKey}
                  id="document-front-image"
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    void handleFrontUpload(e);
                  }}
                  className="text-xs mt-1"
                />
                {frontImage !== null && (
                  <ImagePreview
                    src={frontImage}
                    label="Front"
                    onRemove={() => {
                      setFrontImage(null);
                      setFrontInputKey((k) => k + 1);
                    }}
                  />
                )}
              </div>
              <div>
                <label
                  htmlFor="document-back-image"
                  className="text-xs font-semibold text-slate-400 uppercase tracking-wider"
                >
                  Back Image (optional)
                </label>
                <input
                  key={backInputKey}
                  id="document-back-image"
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    void handleBackUpload(e);
                  }}
                  className="text-xs mt-1"
                />
                {backImage !== null && (
                  <ImagePreview
                    src={backImage}
                    label="Back"
                    onRemove={() => {
                      setBackImage(null);
                      setBackInputKey((k) => k + 1);
                    }}
                  />
                )}
              </div>
            </div>

            {error && (
              <p className="text-red-500 text-xs font-medium">{error}</p>
            )}

            <button
              onClick={handleSubmit}
              disabled={addMutation.isPending}
              className="w-full bg-[#ff8f00] hover:bg-[#e68000] text-white font-bold py-2.5 rounded-xl text-sm transition disabled:opacity-50"
            >
              {addMutation.isPending ? "Uploading..." : "Submit Document"}
            </button>
          </div>
        </button>
      )}
    </div>
  );
};

export default DocumentsSection;