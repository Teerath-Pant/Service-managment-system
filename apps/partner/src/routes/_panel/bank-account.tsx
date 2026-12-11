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
import bankLinkAnim from "@/assets/lottie/bank-link.lottie";
import { LottieEmptyState } from "@/components/partner/shared/lottie-state";
import { PartnerPageHeader } from "@/components/partner/shared/page-header";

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
      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white py-20">
        <Loader2
          size={30}
          className="animate-spin stroke-[1.8] text-slate-300"
        />
        <p className="mt-4 text-xs font-bold uppercase tracking-wider text-slate-400">
          Fetching Accounts…
        </p>
      </div>
    );
  } else if (accounts?.length === 0) {
    accountsContent = (
      <LottieEmptyState
        animationData={bankLinkAnim}
        title="No bank accounts linked"
        description="Add your bank account to receive payout withdrawals quickly and securely."
        action={
          <button
            type="button"
            onClick={() => {
              setShowForm(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#ff8c00] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#e67e00]"
          >
            <Plus size={14} />
            <span>Link First Bank Account</span>
          </button>
        }
      />
    );
  } else {
    accountsContent = (
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {accounts?.map((acc) => {
          const primary = acc.isPrimary;
          return (
            <div
              key={acc.id}
              className={`group relative flex min-h-44 flex-col justify-between overflow-hidden rounded-2xl border p-6 transition-all duration-300 ${
                primary
                  ? "border-[#d8bc77] bg-linear-to-br from-[#faf6eb] via-[#f3e9cb] to-[#e4cf9b]"
                  : "border-slate-300/70 bg-linear-to-br from-[#f8fafc] via-[#f1f5f9] to-[#e2e8f0]"
              }`}
            >
              <Landmark
                aria-hidden="true"
                className={`pointer-events-none absolute -right-4 -bottom-4 h-24 w-24 -rotate-12 ${
                  primary ? "text-[#876a2b]/10" : "text-slate-400/10"
                }`}
              />

              <div className="relative z-10 flex items-start justify-between gap-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  {primary && (
                    <span className="flex items-center gap-1 rounded border border-[#876a2b]/20 bg-[#876a2b]/10 px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-[#876a2b]">
                      <Star size={9} fill="currentColor" /> Primary
                    </span>
                  )}
                  {acc.verified && (
                    <span
                      className={`flex items-center gap-1 rounded border px-2.5 py-1 text-[9px] font-black uppercase tracking-wider ${
                        primary
                          ? "border-emerald-700/20 bg-emerald-700/10 text-emerald-800"
                          : "border-emerald-100 bg-emerald-50 text-emerald-700"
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
                  className={`rounded-lg p-1.5 transition-all active:scale-90 ${
                    primary
                      ? "text-[#876a2b]/60 hover:bg-rose-50/40 hover:text-rose-600"
                      : "text-slate-400 hover:bg-rose-50 hover:text-rose-500"
                  }`}
                >
                  <Trash2 size={13} aria-hidden="true" />
                </button>
              </div>

              <div className="relative z-10 mt-5 space-y-0.5">
                <h4
                  className={`text-sm font-extrabold tracking-tight ${primary ? "text-[#5e4b1d]" : "text-slate-800"}`}
                >
                  {acc.bankName}
                </h4>
                <p
                  className={`max-w-55 truncate text-xs font-semibold ${primary ? "text-[#876a2b]/80" : "text-slate-500"}`}
                >
                  {acc.accountHolderName}
                </p>
              </div>

              <div
                className={`relative z-10 mt-4 flex min-h-9 items-center justify-between border-t border-dashed pt-3 ${
                  primary ? "border-[#d8bc77]" : "border-slate-300/60"
                }`}
              >
                <p
                  className={`font-mono text-xs font-bold tracking-wider ${primary ? "text-[#5e4b1d]" : "text-slate-600"}`}
                >
                  •••• {acc.accountNumber.slice(-4)}
                </p>

                {primary ? (
                  <span className="rounded border border-[#d8bc77]/50 bg-white/40 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#876a2b]/80">
                    {acc.ifscCode}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setPrimaryMutation.mutate({ id: acc.id });
                    }}
                    disabled={setPrimaryMutation.isPending}
                    className="rounded-lg border border-slate-300/40 px-2.5 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#ff8f00] transition-all hover:bg-white/60 hover:text-[#e68000]"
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
    <div className="space-y-6">
      <PartnerPageHeader
        icon={Landmark}
        title="Bank Accounts"
        description="Manage payout bank destinations and choose your primary settlement account."
        actions={
          <button
            type="button"
            onClick={() => {
              setShowForm((s) => !s);
            }}
            className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-4 py-2.5 text-xs font-bold transition-all active:scale-[0.98] ${
              showForm
                ? "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                : "border-[#e68000] bg-[#ff8f00] text-white shadow-xs hover:bg-[#e68000]"
            }`}
          >
            {showForm ? (
              <>
                <X size={14} className="stroke-[2.5]" />
                <span>Cancel</span>
              </>
            ) : (
              <>
                <Plus size={14} className="stroke-[2.5]" />
                <span>Add Account</span>
              </>
            )}
          </button>
        }
      />

      {showForm && (
        <div className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] animate-in fade-in slide-in-from-top-4 duration-200">
          <div className="border-b border-slate-100 pb-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Account Information
            </h4>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="accountHolderName"
                className="text-[11px] font-bold uppercase tracking-wider text-slate-400"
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
                className="w-full rounded-xl border border-slate-200/80 bg-slate-50/50 px-4 py-3 text-sm font-semibold text-slate-700 outline-none transition-all hover:bg-slate-50 focus:border-[#ff8f00] focus:bg-white"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="bankName"
                className="text-[11px] font-bold uppercase tracking-wider text-slate-400"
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
                className="w-full rounded-xl border border-slate-200/80 bg-slate-50/50 px-4 py-3 text-sm font-semibold text-slate-700 outline-none transition-all hover:bg-slate-50 focus:border-[#ff8f00] focus:bg-white"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="accountNumber"
                className="text-[11px] font-bold uppercase tracking-wider text-slate-400"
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
                className="w-full rounded-xl border border-slate-200/80 bg-slate-50/50 px-4 py-3 text-sm font-semibold text-slate-700 outline-none transition-all hover:bg-slate-50 focus:border-[#ff8f00] focus:bg-white"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="ifscCode"
                className="text-[11px] font-bold uppercase tracking-wider text-slate-400"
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
                className="w-full rounded-xl border border-slate-200/80 bg-slate-50/50 px-4 py-3 text-sm font-semibold uppercase text-slate-700 outline-none transition-all hover:bg-slate-50 focus:border-[#ff8f00] focus:bg-white"
              />
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 pt-2 sm:flex-row sm:items-center">
            <label className="group flex cursor-pointer select-none items-center gap-3">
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
              <span className="text-xs font-bold text-slate-500 transition-colors group-hover:text-slate-800">
                Set as primary account
              </span>
            </label>

            {error && (
              <p className="text-xs font-semibold text-rose-500">{error}</p>
            )}
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={addMutation.isPending}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#ff8f00] px-4 py-3 text-sm font-bold text-white transition-all duration-200 hover:bg-[#e68000] active:scale-[0.99] disabled:opacity-50"
          >
            {addMutation.isPending ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>Linking Account…</span>
              </>
            ) : (
              <span>Link Bank Account</span>
            )}
          </button>
        </div>
      )}

      <div className="w-full">{accountsContent}</div>
    </div>
  );
}
