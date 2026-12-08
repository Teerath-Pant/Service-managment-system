// import { createFileRoute } from "@tanstack/react-router";
// import { useState } from "react";
// import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
// import { rpc } from "@shared/lib/rpc";
// import {
//   Landmark,
//   CheckCircle,
//   Star,
//   Trash2,
//   Plus,
//   Loader2,
//   X,
// } from "lucide-react";

// export const Route = createFileRoute("/_panel/bank-account")({
//   component: BankAccountsSection,
// });

// function BankAccountsSection(){
//   const queryClient = useQueryClient();
//   const [showForm, setShowForm] = useState(false);
//   const [accountHolderName, setAccountHolderName] = useState("");
//   const [accountNumber, setAccountNumber] = useState("");
//   const [ifscCode, setIfscCode] = useState("");
//   const [bankName, setBankName] = useState("");
//   const [isPrimary, setIsPrimary] = useState(false);
//   const [error, setError] = useState("");

//   const listQuery = rpc.partners.profile.listBankAccounts.queryOptions();
//   const { data: accounts, isLoading } = useQuery(listQuery);

//   const invalidate = async () => {
//     await queryClient.invalidateQueries({ queryKey: listQuery.queryKey });
//   };

//   const addMutation = useMutation(
//     rpc.partners.profile.addBankAccount.mutationOptions({
//       meta: { successMessage: "Bank account added!" },
//       onSuccess: async () => {
//         await invalidate();
//         setShowForm(false);
//         setAccountHolderName("");
//         setAccountNumber("");
//         setIfscCode("");
//         setBankName("");
//         setIsPrimary(false);
//       },
//     }),
//   );

//   const setPrimaryMutation = useMutation(
//     rpc.partners.profile.setPrimaryBankAccount.mutationOptions({
//       meta: { successMessage: "Primary account updated!" },
//       onSuccess: invalidate,
//     }),
//   );

//   const removeMutation = useMutation(
//     rpc.partners.profile.removeBankAccount.mutationOptions({
//       meta: { successMessage: "Bank account removed" },
//       onSuccess: invalidate,
//     }),
//   );

//   const handleSubmit = () => {
//     setError("");
//     if (
//       !accountHolderName.trim() ||
//       !accountNumber.trim() ||
//       !ifscCode.trim() ||
//       !bankName.trim()
//     ) {
//       setError("All fields are required");
//       return;
//     }
//     addMutation.mutate({
//       accountHolderName: accountHolderName.trim(),
//       accountNumber: accountNumber.trim(),
//       ifscCode: ifscCode.trim().toUpperCase(),
//       bankName: bankName.trim(),
//       isPrimary,
//     });
//   };

//   return (
//     <div className="w-full max-w-7xl mx-auto bg-slate-50/30 sm:p-6 rounded-[32px] space-y-8">
//       {/* Header Container */}
//       <div className="flex pb-5 flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 bg-slate-50/50">
//         <div className="flex items-center gap-4">
//           <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-[#ff8f00]/10 border border-[#ff8f00]/20 text-[#ff8f00]">
//             <Landmark size={22} className="stroke-2" />
//           </div>
//           <div>
//             <h3 className="text-lg sm:text-2xl font-bold text-slate-900 tracking-tight">
//               Bank Accounts
//             </h3>
//             <p className="text-sm font-medium text-slate-400 mt-0.5">
//               Manage payout destinations and primary setups
//             </p>
//           </div>
//         </div>

//         <button
//           onClick={() => {
//             setShowForm((s) => !s);
//           }}
//           className={`flex items-center justify-center gap-2 text-xs font-bold px-5 py-3 rounded-xl active:scale-[0.97] transition-all duration-200 border ${
//             showForm
//               ? "text-slate-500 bg-slate-50 border-slate-200 hover:bg-slate-100"
//               : "text-white bg-[#ff8f00] border-[#e68000] hover:bg-[#e68000]"
//           }`}
//         >
//           {showForm ? (
//             <>
//               <X size={15} className="stroke-[2.5]" />
//               <span>Cancel</span>
//             </>
//           ) : (
//             <>
//               <Plus size={15} className="stroke-[2.5]" />
//               <span>Add Account</span>
//             </>
//           )}
//         </button>
//       </div>

//       {/* Modern Slide-down Input Form */}
//       {showForm && (
//         <div className="bg-white border border-slate-200/60 shadow-[0_20px_40px_-10px_rgba(0,0,0,0.01)] rounded-2xl p-6 space-y-5 animate-in fade-in slide-in-from-top-4 duration-200">
//           <div className="flex items-center justify-between border-b border-slate-50 pb-3">
//             <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
//               Account Information
//             </h4>
//           </div>

//           <div className="grid sm:grid-cols-2 gap-4">
//             <div className="space-y-1.5">
//               <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
//                 Account Holder Name
//               </label>
//               <input
//                 type="text"
//                 placeholder="John Doe"
//                 value={accountHolderName}
//                 onChange={(e) => {
//                   setAccountHolderName(e.target.value);
//                 }}
//                 className="w-full text-sm font-semibold text-slate-700 bg-slate-50/50 hover:bg-slate-50 focus:bg-white px-4 py-3 rounded-xl border border-slate-200/80 focus:border-[#ff8f00] transition-all outline-none"
//               />
//             </div>

//             <div className="space-y-1.5">
//               <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
//                 Bank Name
//               </label>
//               <input
//                 type="text"
//                 placeholder="HDFC Bank"
//                 value={bankName}
//                 onChange={(e) => {
//                   setBankName(e.target.value);
//                 }}
//                 className="w-full text-sm font-semibold text-slate-700 bg-slate-50/50 hover:bg-slate-50 focus:bg-white px-4 py-3 rounded-xl border border-slate-200/80 focus:border-[#ff8f00] transition-all outline-none"
//               />
//             </div>

//             <div className="space-y-1.5">
//               <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
//                 Account Number
//               </label>
//               <input
//                 type="text"
//                 placeholder="0000 0000 0000"
//                 value={accountNumber}
//                 onChange={(e) => {
//                   setAccountNumber(e.target.value);
//                 }}
//                 className="w-full text-sm font-semibold text-slate-700 bg-slate-50/50 hover:bg-slate-50 focus:bg-white px-4 py-3 rounded-xl border border-slate-200/80 focus:border-[#ff8f00] transition-all outline-none"
//               />
//             </div>

//             <div className="space-y-1.5">
//               <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
//                 IFSC Code
//               </label>
//               <input
//                 type="text"
//                 placeholder="HDFC0001234"
//                 value={ifscCode}
//                 onChange={(e) => {
//                   setIfscCode(e.target.value);
//                 }}
//                 className="w-full text-sm font-semibold text-slate-700 bg-slate-50/50 hover:bg-slate-50 focus:bg-white px-4 py-3 rounded-xl border border-slate-200/80 focus:border-[#ff8f00] transition-all outline-none uppercase"
//               />
//             </div>
//           </div>

//           <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
//             <label className="flex items-center gap-3 cursor-pointer select-none group">
//               <button
//               aria-label="primary-button"
//                 type="button"
//                 onClick={() => {
//                   setIsPrimary(!isPrimary);
//                 }}
//                 className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border border-transparent transition-colors duration-200 ease-in-out outline-none ${
//                   isPrimary ? "bg-[#ff8f00]" : "bg-slate-200"
//                 }`}
//               >
//                 <span
//                   className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
//                     isPrimary ? "translate-x-4" : "translate-x-0"
//                   }`}
//                 />
//               </button>
//               <span className="text-xs font-bold text-slate-500 group-hover:text-slate-800 transition-colors">
//                 Set as primary account
//               </span>
//             </label>

//             {error && (
//               <p className="text-red-500 text-xs font-semibold">{error}</p>
//             )}
//           </div>

//           <button
//             onClick={handleSubmit}
//             disabled={addMutation.isPending}
//             className="w-full flex items-center justify-center gap-2 bg-[#ff8f00] hover:bg-[#e68000] text-white font-bold py-3 px-4 rounded-xl text-sm transition-all duration-200 disabled:opacity-50 active:scale-[0.99]"
//           >
//             {addMutation.isPending ? (
//               <>
//                 <Loader2 size={16} className="animate-spin" />
//                 <span>Linking Account...</span>
//               </>
//             ) : (
//               <span>Link Bank Account</span>
//             )}
//           </button>
//         </div>
//       )}

//       {/* Gold & Silver Cards Grid */}
//       <div className="w-full">
//         {isLoading ? (
//           <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-slate-100">
//             <Loader2
//               size={32}
//               className="animate-spin text-slate-300 stroke-[1.8]"
//             />
//             <p className="text-xs font-bold text-slate-400 tracking-wider uppercase mt-4">
//               Fetching Accounts...
//             </p>
//           </div>
//         ) : (accounts?.length === 0 ? (
//           <div className="flex flex-col items-center justify-center py-16 px-4 bg-white rounded-2xl border border-slate-100 text-center">
//             <div className="p-3.5 bg-slate-50 rounded-2xl text-slate-300 mb-3">
//               <Landmark size={28} />
//             </div>
//             <p className="text-sm font-bold text-slate-700">
//               No bank accounts linked
//             </p>
//             <p className="text-xs font-medium text-slate-400 mt-1 max-w-xs">
//               Add your first bank account above to process payouts securely.
//             </p>
//           </div>
//         ) : (
//           <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
//             {accounts?.map((acc) => {
//               const primary = acc.isPrimary;
//               return (
//                 <div
//                   key={acc.id}
//                   className={`relative flex flex-col justify-between p-6 rounded-2xl border transition-all duration-300 min-h-43.75 group ${
//                     primary
//                       ? "bg-linear-to-br from-[#faf6eb] via-[#f3e9cb] to-[#e4cf9b] border-[#d8bc77]"
//                       : "bg-linear-to-br from-[#f8fafc] via-[#f1f5f9] to-[#e2e8f0] border-slate-300/70"
//                   }`}
//                 >
//                   {/* Top Area: Badges & Trash */}
//                   <div className="flex items-start justify-between gap-4">
//                     <div className="flex flex-wrap items-center gap-1.5">
//                       {primary && (
//                         <span className="flex items-center gap-1 text-[9px] font-black text-[#876a2b] bg-[#876a2b]/10 px-2.5 py-1 rounded uppercase tracking-wider border border-[#876a2b]/20">
//                           <Star size={9} fill="currentColor" /> Primary
//                         </span>
//                       )}
//                       {acc.verified && (
//                         <span
//                           className={`flex items-center gap-1 text-[9px] font-black px-2.5 py-1 rounded uppercase tracking-wider border ${
//                             primary
//                               ? "text-emerald-800 bg-emerald-700/10 border-emerald-700/20"
//                               : "text-emerald-700 bg-emerald-50 border-emerald-100"
//                           }`}
//                         >
//                           <CheckCircle size={9} /> Verified
//                         </span>
//                       )}
//                     </div>

//                     <button
//                       onClick={() => {
//                         removeMutation.mutate({ id: acc.id });
//                       }}
//                       disabled={removeMutation.isPending}
//                       className={`p-1.5 rounded-lg active:scale-90 transition-all ${
//                         primary
//                           ? "text-[#876a2b]/60 hover:text-rose-600 hover:bg-rose-50/40"
//                           : "text-slate-400 hover:text-rose-500 hover:bg-rose-50"
//                       }`}
//                     >
//                       <Trash2 size={13} />
//                     </button>
//                   </div>

//                   {/* Middle Area: Bank Details */}
//                   <div className="mt-5 space-y-0.5">
//                     <h4
//                       className={`text-sm font-extrabold tracking-tight ${primary ? "text-[#5e4b1d]" : "text-slate-800"}`}
//                     >
//                       {acc.bankName}
//                     </h4>
//                     <p
//                       className={`text-xs font-semibold truncate max-w-55 ${primary ? "text-[#876a2b]/80" : "text-slate-400"}`}
//                     >
//                       {acc.accountHolderName}
//                     </p>
//                   </div>

//                   {/* Bottom Area: Account Numbers & Actions */}
//                   <div
//                     className={`mt-4 pt-3 flex items-center justify-between border-t border-dashed min-h-9 ${
//                       primary ? "border-[#d8bc77]" : "border-slate-300/50"
//                     }`}
//                   >
//                     <p
//                       className={`text-xs font-bold font-mono tracking-wider ${primary ? "text-[#5e4b1d]" : "text-slate-600"}`}
//                     >
//                       •••• {acc.accountNumber.slice(-4)}
//                     </p>

//                     {primary ? (
//                       <span className="text-[10px] font-mono font-bold tracking-wider text-[#876a2b]/80 uppercase bg-white/40 px-2 py-0.5 rounded border border-[#d8bc77]/50">
//                         {acc.ifscCode}
//                       </span>
//                     ) : (
//                       <button
//                         onClick={() => {
//                           setPrimaryMutation.mutate({ id: acc.id });
//                         }}
//                         disabled={setPrimaryMutation.isPending}
//                         className="text-[10px] font-extrabold uppercase tracking-wider text-[#ff8f00] hover:text-[#e68000] px-2.5 py-1.5 rounded-lg hover:bg-white/60 border border-slate-300/40 transition-all"
//                       >
//                         Set Primary
//                       </button>
//                     )}
//                   </div>
//                 </div>
//               );
//             })}
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// };


import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import {
  Landmark,
  CheckCircle,
  Star,
  Trash2,
  Plus,
  Loader2,
  X,
} from "lucide-react";

export const Route = createFileRoute("/_panel/bank-account")({
  component: BankAccountsSection,
});

function BankAccountsSection() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [accountHolderName, setAccountHolderName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [ifscCode, setIfscCode] = useState("");
  const [bankName, setBankName] = useState("");
  const [isPrimary, setIsPrimary] = useState(false);
  const [error, setError] = useState("");

  const listQuery = rpc.partners.profile.listBankAccounts.queryOptions();
  const { data: accounts, isLoading } = useQuery(listQuery);

  const invalidate = async () => {
    await queryClient.invalidateQueries({ queryKey: listQuery.queryKey });
  };

  const addMutation = useMutation(
    rpc.partners.profile.addBankAccount.mutationOptions({
      meta: { successMessage: "Bank account added!" },
      onSuccess: async () => {
        await invalidate();
        setShowForm(false);
        setAccountHolderName("");
        setAccountNumber("");
        setIfscCode("");
        setBankName("");
        setIsPrimary(false);
      },
    }),
  );

  const setPrimaryMutation = useMutation(
    rpc.partners.profile.setPrimaryBankAccount.mutationOptions({
      meta: { successMessage: "Primary account updated!" },
      onSuccess: invalidate,
    }),
  );

  const removeMutation = useMutation(
    rpc.partners.profile.removeBankAccount.mutationOptions({
      meta: { successMessage: "Bank account removed" },
      onSuccess: invalidate,
    }),
  );

  const handleSubmit = () => {
    setError("");
    if (
      !accountHolderName.trim() ||
      !accountNumber.trim() ||
      !ifscCode.trim() ||
      !bankName.trim()
    ) {
      setError("All fields are required");
      return;
    }
    addMutation.mutate({
      accountHolderName: accountHolderName.trim(),
      accountNumber: accountNumber.trim(),
      ifscCode: ifscCode.trim().toUpperCase(),
      bankName: bankName.trim(),
      isPrimary,
    });
  };

  let accountsContent: React.ReactNode;
  if (isLoading) {
    accountsContent = (
      <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-slate-100">
        <Loader2
          size={32}
          className="animate-spin text-slate-300 stroke-[1.8]"
        />
        <p className="text-xs font-bold text-slate-400 tracking-wider uppercase mt-4">
          Fetching Accounts...
        </p>
      </div>
    );
  } else if (accounts?.length === 0) {
    accountsContent = (
      <div className="flex flex-col items-center justify-center py-16 px-4 bg-white rounded-2xl border border-slate-100 text-center">
        <div className="p-3.5 bg-slate-50 rounded-2xl text-slate-300 mb-3">
          <Landmark size={28} />
        </div>
        <p className="text-sm font-bold text-slate-700">
          No bank accounts linked
        </p>
        <p className="text-xs font-medium text-slate-400 mt-1 max-w-xs">
          Add your first bank account above to process payouts securely.
        </p>
      </div>
    );
  } else {
    accountsContent = (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {accounts?.map((acc) => {
          const primary = acc.isPrimary;
          return (
            <div
              key={acc.id}
              className={`relative flex flex-col justify-between p-6 rounded-2xl border transition-all duration-300 min-h-43.75 group ${
                primary
                  ? "bg-linear-to-br from-[#faf6eb] via-[#f3e9cb] to-[#e4cf9b] border-[#d8bc77]"
                  : "bg-linear-to-br from-[#f8fafc] via-[#f1f5f9] to-[#e2e8f0] border-slate-300/70"
              }`}
            >
              {/* Top Area: Badges & Trash */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  {primary && (
                    <span className="flex items-center gap-1 text-[9px] font-black text-[#876a2b] bg-[#876a2b]/10 px-2.5 py-1 rounded uppercase tracking-wider border border-[#876a2b]/20">
                      <Star size={9} fill="currentColor" /> Primary
                    </span>
                  )}
                  {acc.verified && (
                    <span
                      className={`flex items-center gap-1 text-[9px] font-black px-2.5 py-1 rounded uppercase tracking-wider border ${
                        primary
                          ? "text-emerald-800 bg-emerald-700/10 border-emerald-700/20"
                          : "text-emerald-700 bg-emerald-50 border-emerald-100"
                      }`}
                    >
                      <CheckCircle size={9} /> Verified
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  aria-label={`Remove ${acc.bankName} account`}
                  onClick={() => {
                    removeMutation.mutate({ id: acc.id });
                  }}
                  disabled={removeMutation.isPending}
                  className={`p-1.5 rounded-lg active:scale-90 transition-all ${
                    primary
                      ? "text-[#876a2b]/60 hover:text-rose-600 hover:bg-rose-50/40"
                      : "text-slate-400 hover:text-rose-500 hover:bg-rose-50"
                  }`}
                >
                  <Trash2 size={13} aria-hidden="true" />
                </button>
              </div>

              {/* Middle Area: Bank Details */}
              <div className="mt-5 space-y-0.5">
                <h4
                  className={`text-sm font-extrabold tracking-tight ${primary ? "text-[#5e4b1d]" : "text-slate-800"}`}
                >
                  {acc.bankName}
                </h4>
                <p
                  className={`text-xs font-semibold truncate max-w-55 ${primary ? "text-[#876a2b]/80" : "text-slate-400"}`}
                >
                  {acc.accountHolderName}
                </p>
              </div>

              {/* Bottom Area: Account Numbers & Actions */}
              <div
                className={`mt-4 pt-3 flex items-center justify-between border-t border-dashed min-h-9 ${
                  primary ? "border-[#d8bc77]" : "border-slate-300/50"
                }`}
              >
                <p
                  className={`text-xs font-bold font-mono tracking-wider ${primary ? "text-[#5e4b1d]" : "text-slate-600"}`}
                >
                  •••• {acc.accountNumber.slice(-4)}
                </p>

                {primary ? (
                  <span className="text-[10px] font-mono font-bold tracking-wider text-[#876a2b]/80 uppercase bg-white/40 px-2 py-0.5 rounded border border-[#d8bc77]/50">
                    {acc.ifscCode}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setPrimaryMutation.mutate({ id: acc.id });
                    }}
                    disabled={setPrimaryMutation.isPending}
                    className="text-[10px] font-extrabold uppercase tracking-wider text-[#ff8f00] hover:text-[#e68000] px-2.5 py-1.5 rounded-lg hover:bg-white/60 border border-slate-300/40 transition-all"
                  >
                    Set Primary
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto bg-slate-50/30 sm:p-6 rounded-[32px] space-y-8">
      {/* Header Container */}
      <div className="flex pb-5 flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 bg-slate-50/50">
        <div className="flex items-center gap-4">
          <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-[#ff8f00]/10 border border-[#ff8f00]/20 text-[#ff8f00]">
            <Landmark size={22} className="stroke-2" />
          </div>
          <div>
            <h3 className="text-lg sm:text-2xl font-bold text-slate-900 tracking-tight">
              Bank Accounts
            </h3>
            <p className="text-sm font-medium text-slate-400 mt-0.5">
              Manage payout destinations and primary setups
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowForm((s) => !s);
          }}
          className={`flex items-center justify-center gap-2 text-xs font-bold px-5 py-3 rounded-xl active:scale-[0.97] transition-all duration-200 border ${
            showForm
              ? "text-slate-500 bg-slate-50 border-slate-200 hover:bg-slate-100"
              : "text-white bg-[#ff8f00] border-[#e68000] hover:bg-[#e68000]"
          }`}
        >
          {showForm ? (
            <>
              <X size={15} className="stroke-[2.5]" />
              <span>Cancel</span>
            </>
          ) : (
            <>
              <Plus size={15} className="stroke-[2.5]" />
              <span>Add Account</span>
            </>
          )}
        </button>
      </div>

      {/* Modern Slide-down Input Form */}
      {showForm && (
        <div className="bg-white border border-slate-200/60 shadow-[0_20px_40px_-10px_rgba(0,0,0,0.01)] rounded-2xl p-6 space-y-5 animate-in fade-in slide-in-from-top-4 duration-200">
          <div className="flex items-center justify-between border-b border-slate-50 pb-3">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Account Information
            </h4>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="accountHolderName"
                className="text-[11px] font-bold text-slate-400 uppercase tracking-wider"
              >
                Account Holder Name
              </label>
              <input
                id="accountHolderName"
                type="text"
                placeholder="John Doe"
                value={accountHolderName}
                onChange={(e) => {
                  setAccountHolderName(e.target.value);
                }}
                className="w-full text-sm font-semibold text-slate-700 bg-slate-50/50 hover:bg-slate-50 focus:bg-white px-4 py-3 rounded-xl border border-slate-200/80 focus:border-[#ff8f00] transition-all outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="bankName"
                className="text-[11px] font-bold text-slate-400 uppercase tracking-wider"
              >
                Bank Name
              </label>
              <input
                id="bankName"
                type="text"
                placeholder="HDFC Bank"
                value={bankName}
                onChange={(e) => {
                  setBankName(e.target.value);
                }}
                className="w-full text-sm font-semibold text-slate-700 bg-slate-50/50 hover:bg-slate-50 focus:bg-white px-4 py-3 rounded-xl border border-slate-200/80 focus:border-[#ff8f00] transition-all outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="accountNumber"
                className="text-[11px] font-bold text-slate-400 uppercase tracking-wider"
              >
                Account Number
              </label>
              <input
                id="accountNumber"
                type="text"
                placeholder="0000 0000 0000"
                value={accountNumber}
                onChange={(e) => {
                  setAccountNumber(e.target.value);
                }}
                className="w-full text-sm font-semibold text-slate-700 bg-slate-50/50 hover:bg-slate-50 focus:bg-white px-4 py-3 rounded-xl border border-slate-200/80 focus:border-[#ff8f00] transition-all outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="ifscCode"
                className="text-[11px] font-bold text-slate-400 uppercase tracking-wider"
              >
                IFSC Code
              </label>
              <input
                id="ifscCode"
                type="text"
                placeholder="HDFC0001234"
                value={ifscCode}
                onChange={(e) => {
                  setIfscCode(e.target.value);
                }}
                className="w-full text-sm font-semibold text-slate-700 bg-slate-50/50 hover:bg-slate-50 focus:bg-white px-4 py-3 rounded-xl border border-slate-200/80 focus:border-[#ff8f00] transition-all outline-none uppercase"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
            <label className="flex items-center gap-3 cursor-pointer select-none group">
              <input
                type="checkbox"
                checked={isPrimary}
                onChange={(e) => {
                  setIsPrimary(e.target.checked);
                }}
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className={`relative inline-flex h-5 w-9 shrink-0 rounded-full border border-transparent transition-colors duration-200 ease-in-out ${
                  isPrimary ? "bg-[#ff8f00]" : "bg-slate-200"
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                    isPrimary ? "translate-x-4" : "translate-x-0"
                  }`}
                />
              </span>
              <span className="text-xs font-bold text-slate-500 group-hover:text-slate-800 transition-colors">
                Set as primary account
              </span>
            </label>

            {error && (
              <p className="text-red-500 text-xs font-semibold">{error}</p>
            )}
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={addMutation.isPending}
            className="w-full flex items-center justify-center gap-2 bg-[#ff8f00] hover:bg-[#e68000] text-white font-bold py-3 px-4 rounded-xl text-sm transition-all duration-200 disabled:opacity-50 active:scale-[0.99]"
          >
            {addMutation.isPending ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>Linking Account...</span>
              </>
            ) : (
              <span>Link Bank Account</span>
            )}
          </button>
        </div>
      )}

      {/* Gold & Silver Cards Grid */}
      <div className="w-full">{accountsContent}</div>
    </div>
  );
}