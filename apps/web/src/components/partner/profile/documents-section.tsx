// import { useState } from "react";
// import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
// import { rpc } from "@/lib/rpc";
// import { DocumentType } from "@repo/shared/enums";
// import { fileToBase64 } from "@/lib/file-to-base64";
// import { FileText, CheckCircle, Clock, Plus, X } from "lucide-react";
// import { _void } from "zod/v4/core";

// const docLabels: Record<string, string> = {
//   aadhaar: "Aadhaar Card",
//   pan: "PAN Card",
//   passport: "Passport",
//   driving_license: "Driving License",
// };

// const DocumentsSection = () => {
//   const queryClient = useQueryClient();
//   const [showForm, setShowForm] = useState(false);
//   const [documentType, setDocumentType] = useState<DocumentType>(
//     DocumentType.values[0],
//   );
//   const [documentNumber, setDocumentNumber] = useState("");
//   const [frontImage, setFrontImage] = useState<string | null>(null);
//   const [backImage, setBackImage] = useState<string | null>(null);
//   const [error, setError] = useState("");

//   const listQuery = rpc.partners.profile.listDocuments.queryOptions();
//   const { data: documents, isLoading } = useQuery(listQuery);

//   const resetForm = () => {
//     setDocumentNumber("");
//     setFrontImage(null);
//     setBackImage(null);
//     setError("");
//   };

//   const closeModal = () => {
//     setShowForm(false);
//     resetForm();
//   };

//   const addMutation = useMutation(
//     rpc.partners.profile.addDocument.mutationOptions({
//       meta: { successMessage: "Document uploaded!" },
//       onSuccess: async () => {
//         await queryClient.invalidateQueries({ queryKey: listQuery.queryKey });
//         setShowForm(false);
//         resetForm();
//       },
//     }),
//   );

//   const handleFrontUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
//     const file = e.target.files?.[0];
//     if (file) {setFrontImage(await fileToBase64(file));}
//   };

//   const handleBackUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
//     const file = e.target.files?.[0];
//     if (file) {setBackImage(await fileToBase64(file));}
//   };

//   const handleSubmit = () => {
//     setError("");
//     if (!documentNumber.trim()) {
//       setError("Document number is required");
//       return;
//     }
//     if (frontImage === null || frontImage === "") {
//       setError("Front image is required");
//       return;
//     }

//     addMutation.mutate({
//       documentType,
//       documentNumber: documentNumber.trim(),
//       frontImage,
//       backImage,
//     });
//   };

//   return (
//     <div className="sm:p-6 border bg-white rounded-2xl min-h-78  shadow-sm border-slate-100 space-y-5">
//       <div className="flex items-center justify-between border-b border-slate-50 pb-3">
//         <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
//           <FileText size={18} className="text-[#ff8f00]" /> KYC Documents
//         </h3>
//         <button
//           onClick={() => {
//             setShowForm(true);
//           }}
//           className="flex items-center gap-1 text-xs font-bold text-orange-600 bg-orange-50 hover:bg-orange-100 px-3 py-1.5 rounded-lg transition"
//         >
//           <Plus size={14} /> Add Document
//         </button>
//       </div>

//       <div className="space-y-2">
//         {isLoading && (
//           <p className="text-xs text-slate-400">Loading documents...</p>
//         )}
//         {documents?.length === 0 && (
//           <p className="text-xs text-slate-400 text-center py-4">
//             No documents uploaded yet
//           </p>
//         )}
//         {documents?.map((doc) => (
//           <div
//             key={doc.id}
//             className="flex items-center justify-between bg-slate-50/50 border border-slate-100 rounded-xl p-3"
//           >
//             <div>
//               <p className="text-sm font-semibold text-slate-800">
//                 {docLabels[doc.documentType] ?? doc.documentType}
//               </p>
//               <p className="text-xs text-slate-500 font-mono">
//                 {doc.documentNumber}
//               </p>
//             </div>
//             {doc.verified ? (
//               <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
//                 <CheckCircle size={12} /> Verified
//               </span>
//             ) : (
//               <span className="flex items-center gap-1 text-xs font-semibold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-100">
//                 <Clock size={12} /> Pending
//               </span>
//             )}
//           </div>
//         ))}
//       </div>

//       {/* Modal */}
//       {showForm && (
//         <div
//           className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
//           onClick={closeModal}
//         >
//           <div
//             className="bg-white rounded-2xl shadow-xl w-full max-w-md p-5 space-y-4 relative"
//             onClick={(e) => {
//               e.stopPropagation();
//             }}
//           >
//             <div className="flex items-center justify-between border-b border-slate-50 pb-3">
//               <h4 className="text-base font-bold text-slate-800">
//                 Add Document
//               </h4>
//               <button
//                 onClick={closeModal}
//                 className="text-slate-400 hover:text-slate-600 transition"
//               >
//                 <X size={18} />
//               </button>
//             </div>

//             <div className="grid sm:grid-cols-2 gap-3">
//               <div>
//                 <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
//                   Document Type
//                 </label>
//                 <select
//                   value={documentType}
//                   onChange={(e) => {
//                     const {value} = e.target;
//                     if (
//                       value === "passport" ||
//                       value === "driving_license" ||
//                       value === "aadhaar" ||
//                       value === "pan"
//                     ) {
//                       setDocumentType(value);
//                     }
//                   }}
//                   className="w-full text-sm font-medium bg-white px-3 py-2.5 rounded-xl border border-slate-200 mt-1"
//                 >
//                   {DocumentType.values.map((v) => (
//                     <option key={v} value={v}>
//                       {docLabels[v]}
//                     </option>
//                   ))}
//                 </select>
//               </div>
//               <div>
//                 <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
//                   Document Number
//                 </label>
//                 <input
//                   type="text"
//                   value={documentNumber}
//                   onChange={(e) => {
//                     setDocumentNumber(e.target.value);
//                   }}
//                   className="w-full text-sm font-medium bg-white px-3 py-2.5 rounded-xl border border-slate-200 mt-1"
//                 />
//               </div>
//             </div>

//             <div className="grid sm:grid-cols-2 gap-3">
//               <div>
//                 <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
//                   Front Image *
//                 </label>
//                 <input
//                   type="file"
//                   accept="image/*"
//                   // onChange={handleFrontUpload}
//                   onChange={(e) => {
//                     void handleFrontUpload(e);
//                   }}
//                   className="text-xs mt-1"
//                 />
//                 {frontImage !== null && (
//                   <p className="text-[10px] text-emerald-600 mt-1">
//                     ✓ Selected
//                   </p>
//                 )}
//               </div>
//               <div>
//                 <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
//                   Back Image (optional)
//                 </label>
//                 <input
//                   type="file"
//                   accept="image/*"
//                   // onChange={handleBackUpload}
//                   onChange={(e) => {
//                     void handleBackUpload(e);
//                   }}
//                   className="text-xs mt-1"
//                 />
//                 {backImage !== null && (
//                   <p className="text-[10px] text-emerald-600 mt-1">
//                     ✓ Selected
//                   </p>
//                 )}
//               </div>
//             </div>

//             {error && (
//               <p className="text-red-500 text-xs font-medium">{error}</p>
//             )}

//             <button
//               onClick={handleSubmit}
//               disabled={addMutation.isPending}
//               className="w-full bg-[#ff8f00] hover:bg-[#e68000] text-white font-bold py-2.5 rounded-xl text-sm transition disabled:opacity-50"
//             >
//               {addMutation.isPending ? "Uploading..." : "Submit Document"}
//             </button>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default DocumentsSection;

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@/lib/rpc";
import { DocumentType } from "@repo/shared/enums";
import { fileToBase64 } from "@/lib/file-to-base64";
import { FileText, CheckCircle, Clock, Plus, X } from "lucide-react";

const docLabels: Record<string, string> = {
  aadhaar: "Aadhaar Card",
  pan: "PAN Card",
  passport: "Passport",
  driving_license: "Driving License",
};

const DocumentsSection = () => {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [documentType, setDocumentType] = useState<DocumentType>(
    DocumentType.values[0],
  );
  const [documentNumber, setDocumentNumber] = useState("");
  const [frontImage, setFrontImage] = useState<string | null>(null);
  const [backImage, setBackImage] = useState<string | null>(null);
  const [error, setError] = useState("");

  const listQuery = rpc.partners.profile.listDocuments.queryOptions();
  const { data: documents, isLoading } = useQuery(listQuery);

  const resetForm = () => {
    setDocumentNumber("");
    setFrontImage(null);
    setBackImage(null);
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
    if (!documentNumber.trim()) {
      setError("Document number is required");
      return;
    }
    if (frontImage === null || frontImage === "") {
      setError("Front image is required");
      return;
    }

    addMutation.mutate({
      documentType,
      documentNumber: documentNumber.trim(),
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

      <div className="space-y-2">
        {isLoading && (
          <p className="text-xs text-slate-400">Loading documents...</p>
        )}
        {documents?.length === 0 && (
          <p className="text-xs text-slate-400 text-center py-4">
            No documents uploaded yet
          </p>
        )}
        {documents?.map((doc) => (
          <div
            key={doc.id}
            className="flex items-center justify-between bg-slate-50/50 border border-slate-100 rounded-xl p-3"
          >
            <div>
              <p className="text-sm font-semibold text-slate-800">
                {docLabels[doc.documentType] ?? doc.documentType}
              </p>
              <p className="text-xs text-slate-500 font-mono">
                {doc.documentNumber}
              </p>
            </div>
            {doc.verified ? (
              <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
                <CheckCircle size={12} /> Verified
              </span>
            ) : (
              <span className="flex items-center gap-1 text-xs font-semibold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-100">
                <Clock size={12} /> Pending
              </span>
            )}
          </div>
        ))}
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
                  onChange={(e) => {
                    setDocumentNumber(e.target.value);
                  }}
                  className="w-full text-sm font-medium bg-white px-3 py-2.5 rounded-xl border border-slate-200 mt-1"
                />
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
                  id="document-front-image"
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    void handleFrontUpload(e);
                  }}
                  className="text-xs mt-1"
                />
                {frontImage !== null && (
                  <p className="text-[10px] text-emerald-600 mt-1">
                    ✓ Selected
                  </p>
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
                  id="document-back-image"
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    void handleBackUpload(e);
                  }}
                  className="text-xs mt-1"
                />
                {backImage !== null && (
                  <p className="text-[10px] text-emerald-600 mt-1">
                    ✓ Selected
                  </p>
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