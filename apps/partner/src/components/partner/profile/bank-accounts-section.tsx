export const bankAccountsSection = "bank-accounts-section";

// import { useState } from "react";
// import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
// import { rpc } from "@shared/lib/rpc";
// import { Landmark, CheckCircle, Star, Trash2, Plus } from "lucide-react";

// const BankAccountsSection = () => {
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
//     <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-5">
//       <div className="flex items-center justify-between border-b border-slate-50 pb-3">
//         <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
//           <Landmark size={18} className="text-[#ff8f00]" /> Bank Accounts
//         </h3>
//         <button
//           onClick={() => {
//             setShowForm((s) => !s);
//           }}
//           className="flex items-center gap-1 text-xs font-bold text-orange-600 bg-orange-50 hover:bg-orange-100 px-3 py-1.5 rounded-lg transition"
//         >
//           <Plus size={14} /> Add Account
//         </button>
//       </div>

//       {showForm && (
//         <div className="bg-slate-50/50 border border-slate-100 rounded-xl p-4 space-y-3">
//           <div className="grid sm:grid-cols-2 gap-3">
//             <input
//               type="text"
//               placeholder="Account Holder Name"
//               value={accountHolderName}
//               onChange={(e) => {
//                 setAccountHolderName(e.target.value);
//               }}
//               className="text-sm font-medium bg-white px-3 py-2.5 rounded-xl border border-slate-200"
//             />
//             <input
//               type="text"
//               placeholder="Bank Name"
//               value={bankName}
//               onChange={(e) => {
//                 setBankName(e.target.value);
//               }}
//               className="text-sm font-medium bg-white px-3 py-2.5 rounded-xl border border-slate-200"
//             />
//             <input
//               type="text"
//               placeholder="Account Number"
//               value={accountNumber}
//               onChange={(e) => {
//                 setAccountNumber(e.target.value);
//               }}
//               className="text-sm font-medium bg-white px-3 py-2.5 rounded-xl border border-slate-200"
//             />
//             <input
//               type="text"
//               placeholder="IFSC Code"
//               value={ifscCode}
//               onChange={(e) => {
//                 setIfscCode(e.target.value);
//               }}
//               className="text-sm font-medium bg-white px-3 py-2.5 rounded-xl border border-slate-200"
//             />
//           </div>

//           <label className="flex items-center gap-2 text-xs font-semibold text-slate-600">
//             <input
//               type="checkbox"
//               checked={isPrimary}
//               onChange={(e) => {
//                 setIsPrimary(e.target.checked);
//               }}
//             />
//             Set as primary account
//           </label>

//           {error && <p className="text-red-500 text-xs font-medium">{error}</p>}

//           <button
//             onClick={handleSubmit}
//             disabled={addMutation.isPending}
//             className="w-full bg-[#ff8f00] hover:bg-[#e68000] text-white font-bold py-2.5 rounded-xl text-sm transition disabled:opacity-50"
//           >
//             {addMutation.isPending ? "Adding..." : "Add Bank Account"}
//           </button>
//         </div>
//       )}

//       <div className="space-y-2">
//         {isLoading && (
//           <p className="text-xs text-slate-400">Loading accounts...</p>
//         )}
//         {accounts?.length === 0 && (
//           <p className="text-xs text-slate-400 text-center py-4">
//             No bank accounts added yet
//           </p>
//         )}
//         {accounts?.map((acc) => (
//           <div
//             key={acc.id}
//             className="flex items-center justify-between bg-slate-50/50 border border-slate-100 rounded-xl p-3"
//           >
//             <div>
//               <div className="flex items-center gap-2">
//                 <p className="text-sm font-semibold text-slate-800">
//                   {acc.bankName}
//                 </p>
//                 {acc.isPrimary && (
//                   <span className="flex items-center gap-1 text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-100">
//                     <Star size={10} fill="currentColor" /> Primary
//                   </span>
//                 )}
//                 {acc.verified && (
//                   <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600">
//                     <CheckCircle size={10} /> Verified
//                   </span>
//                 )}
//               </div>
//               <p className="text-xs text-slate-500 font-mono">
//                 {acc.accountHolderName} • ****{acc.accountNumber.slice(-4)} •{" "}
//                 {acc.ifscCode}
//               </p>
//             </div>
//             <div className="flex items-center gap-2">
//               {!acc.isPrimary && (
//                 <button
//                   onClick={() => {
//                     setPrimaryMutation.mutate({ id: acc.id });
//                   }}
//                   disabled={setPrimaryMutation.isPending}
//                   className="text-xs font-semibold text-orange-600 hover:underline"
//                 >
//                   Set Primary
//                 </button>
//               )}
//               <button
//                 onClick={() => {
//                   removeMutation.mutate({ id: acc.id });
//                 }}
//                 disabled={removeMutation.isPending}
//                 className="text-rose-500 hover:bg-rose-50 p-1.5 rounded-lg transition"
//               >
//                 <Trash2 size={14} />
//               </button>
//             </div>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// };

// export default BankAccountsSection;
