import type { FranchiseOutput } from "@repo/schemas/franchise";
import {
  createFranchiseSchema,
  updateFranchiseSchema,
} from "@repo/schemas/franchise";
import { FranchiseStatus } from "@repo/shared/enums";
import { rpc } from "@shared/lib/rpc";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, X } from "lucide-react";
import { useState } from "react";
import type { SyntheticEvent } from "react";
import AdminModal from "@/components/admin/shared/admin-modal";

type FranchiseFormModalProps = {
  initial?: FranchiseOutput | null;
  onClose: () => void;
};

type FormState = {
  name: string;
  city: string;
  state: string;
  contactPhone: string;
  contactEmail: string;
  status: FranchiseStatus;
  commissionPercentage: string;
  partnerSharePercentage: string;
  postalCodes: string[];
  ownerName: string;
  ownerPhone: string;
  ownerEmail: string;
  ownerPassword: string;
  ownerIsActive: boolean;
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-800 transition-all focus:border-[#ff8c00] focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/15";

const labelClass =
  "block text-xs font-bold uppercase tracking-wider text-slate-400";

const hintClass = "text-[11px] font-medium leading-snug text-slate-400";

const EXAMPLE_BOOKING = 1000;

/** "" or out-of-range is not a usable percentage. */
const asPercent = (value: string): number | null => {
  const text = value.trim();
  if (text === "") {
    return null;
  }
  const n = Number(text);
  return Number.isFinite(n) && n >= 0 && n <= 100 ? n : null;
};

const rupees = (n: number) =>
  `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

/** Same order as the server: booking -> partner -> franchise earning -> our royalty -> franchise keeps. */
function EarningExample({
  partnerShare,
  royalty,
}: {
  partnerShare: string;
  royalty: string;
}) {
  const share = asPercent(partnerShare);
  const rate = asPercent(royalty);

  if (share === null || rate === null) {
    return (
      <p className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-slate-500">
        Type a partner share and a royalty (0 to 100) to see how a{" "}
        {rupees(EXAMPLE_BOOKING)} booking would be split. With the partner share
        left blank, the platform default is used instead.
      </p>
    );
  }

  const partner = (EXAMPLE_BOOKING * share) / 100;
  const franchiseEarns = EXAMPLE_BOOKING - partner;
  const ours = (franchiseEarns * rate) / 100;
  const franchiseKeeps = franchiseEarns - ours;

  const rows: [label: string, amount: number, note: string][] = [
    ["Partner gets", partner, `${share}% of the booking`],
    ["Franchise earns", franchiseEarns, "the rest of the booking"],
    ["Our royalty", ours, `${rate}% of what the franchise earns`],
    ["Franchise keeps", franchiseKeeps, "after our royalty"],
  ];

  return (
    <div className="space-y-1.5 rounded-xl bg-slate-50 px-3.5 py-3 text-xs">
      <p className="font-bold text-slate-600">
        Example: on a {rupees(EXAMPLE_BOOKING)} booking
      </p>
      {rows.map(([label, amount, note]) => (
        <div key={label} className="flex items-baseline justify-between gap-3">
          <span className="font-semibold text-slate-700">
            {label}{" "}
            <span className="font-medium text-slate-400">({note})</span>
          </span>
          <span className="font-bold tabular-nums text-slate-900">
            {rupees(amount)}
          </span>
        </div>
      ))}
    </div>
  );
}

function ErrorText({ message }: { message?: string }) {
  if (message === undefined || message === "") {
    return null;
  }
  return <p className="mt-1 text-xs font-medium text-red-500">{message}</p>;
}

const parseFranchiseStatus = (value: string): FranchiseStatus => {
  const matched = FranchiseStatus.values.find((s) => s === value);
  return matched ?? FranchiseStatus.active;
};

const getSubmitText = (isPending: boolean, isEditing: boolean) => {
  if (isPending) {
    return "Saving...";
  }
  return isEditing ? "Save Franchise" : "Create Franchise";
};

export default function FranchiseFormModal({
  initial,
  onClose,
}: FranchiseFormModalProps) {
  const isEditing = initial !== undefined && initial !== null;
  const queryClient = useQueryClient();

  const [form, setForm] = useState<FormState>({
    name: initial?.name ?? "",
    city: initial?.city ?? "",
    state: initial?.state ?? "",
    contactPhone: initial?.contactPhone ?? "",
    contactEmail: initial?.contactEmail ?? "",
    status: initial?.status ?? FranchiseStatus.active,
    commissionPercentage: initial?.commissionPercentage ?? "0",
    partnerSharePercentage: initial?.partnerSharePercentage ?? "",
    postalCodes: initial?.postalCodes ?? [],
    ownerName: initial?.owner?.fullName ?? "",
    ownerPhone: initial?.owner?.phone ?? "",
    ownerEmail: initial?.owner?.email ?? "",
    ownerPassword: "",
    ownerIsActive: initial?.owner?.isActive ?? true,
  });
  const [postalDraft, setPostalDraft] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const invalidate = async () => {
    await queryClient.invalidateQueries({ queryKey: rpc.franchises.key() });
    onClose();
  };

  const createMutation = useMutation(
    rpc.franchises.create.mutationOptions({
      meta: { successMessage: "Franchise and owner login created" },
      onSuccess: invalidate,
    }),
  );

  const updateMutation = useMutation(
    rpc.franchises.update.mutationOptions({
      meta: { successMessage: "Franchise updated" },
      onSuccess: invalidate,
    }),
  );

  const isPending = createMutation.isPending || updateMutation.isPending;

  const addPostalCodes = () => {
    const tokens = postalDraft
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
    if (tokens.length === 0) {
      return;
    }
    setForm((prev) => ({
      ...prev,
      postalCodes: [...new Set([...prev.postalCodes, ...tokens])],
    }));
    setPostalDraft("");
    setErrors((prev) => {
      const { postalCodes: _removed, ...rest } = prev;
      return rest;
    });
  };

  const removePostalCode = (code: string) => {
    setForm((prev) => ({
      ...prev,
      postalCodes: prev.postalCodes.filter((item) => item !== code),
    }));
  };

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const { [key]: _removed, ...rest } = prev;
        return rest;
      });
    }
  };

  const handleSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const pendingPostalCodes = postalDraft
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
    const mergedCodes = [
      ...new Set([...form.postalCodes, ...pendingPostalCodes]),
    ];

    if (isEditing && initial !== undefined && initial !== null) {
      const payload = {
        id: initial.id,
        name: form.name,
        city: form.city,
        state: form.state,
        contactPhone: form.contactPhone,
        contactEmail: form.contactEmail,
        status: form.status,
        commissionPercentage: form.commissionPercentage,
        partnerSharePercentage:
          form.partnerSharePercentage.trim() === "" ? null : form.partnerSharePercentage,
        postalCodes: mergedCodes,
        ...(initial.owner
          ? {
              ownerName: form.ownerName,
              ownerPhone: form.ownerPhone,
              ownerIsActive: form.ownerIsActive,
            }
          : {}),
      };
      const parsed = updateFranchiseSchema.safeParse(payload);
      if (!parsed.success) {
        const nextErrors: Record<string, string> = {};
        for (const issue of parsed.error.issues) {
          const key = String(issue.path[0] ?? "form");
          if (!nextErrors[key]) {
            nextErrors[key] = issue.message;
          }
        }
        setErrors(nextErrors);
        return;
      }
      setErrors({});
      updateMutation.mutate(parsed.data);
      return;
    }

    const createPayload = {
      name: form.name,
      city: form.city,
      state: form.state,
      contactPhone: form.contactPhone,
      contactEmail: form.contactEmail,
      status: form.status,
      commissionPercentage: form.commissionPercentage,
      partnerSharePercentage:
        form.partnerSharePercentage.trim() === "" ? null : form.partnerSharePercentage,
      postalCodes: mergedCodes,
      ownerName: form.ownerName,
      ownerPhone: form.ownerPhone,
      ownerEmail: form.ownerEmail,
      ownerPassword: form.ownerPassword,
    };

    const parsed = createFranchiseSchema.safeParse(createPayload);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    createMutation.mutate(parsed.data);
  };

  return (
    <AdminModal
      title={isEditing ? "Edit Franchise" : "Add New Franchise"}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-3">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#ff8c00]">
            Franchise Business Details
          </p>

          <div className="space-y-1.5">
            <label htmlFor="franchise-name" className={labelClass}>
              Franchise Name
            </label>
            <input
              id="franchise-name"
              type="text"
              value={form.name}
              onChange={(e) => {
                setField("name", e.target.value);
              }}
              placeholder="e.g. Rudrapur Operations Hub"
              className={inputClass}
            />
            <ErrorText message={errors.name} />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="franchise-city" className={labelClass}>
                City
              </label>
              <input
                id="franchise-city"
                type="text"
                value={form.city}
                onChange={(e) => {
                  setField("city", e.target.value);
                }}
                placeholder="e.g. Rudrapur"
                className={inputClass}
              />
              <ErrorText message={errors.city} />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="franchise-state" className={labelClass}>
                State
              </label>
              <input
                id="franchise-state"
                type="text"
                value={form.state}
                onChange={(e) => {
                  setField("state", e.target.value);
                }}
                placeholder="e.g. Uttarakhand"
                className={inputClass}
              />
              <ErrorText message={errors.state} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="franchise-phone" className={labelClass}>
                Contact Phone
              </label>
              <input
                id="franchise-phone"
                type="text"
                value={form.contactPhone}
                onChange={(e) => {
                  setField("contactPhone", e.target.value);
                }}
                placeholder="9876543210"
                className={inputClass}
              />
              <ErrorText message={errors.contactPhone} />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="franchise-email" className={labelClass}>
                Contact Email
              </label>
              <input
                id="franchise-email"
                type="email"
                value={form.contactEmail}
                onChange={(e) => {
                  setField("contactEmail", e.target.value);
                }}
                placeholder="city@premiumserve.in"
                className={inputClass}
              />
              <ErrorText message={errors.contactEmail} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="franchise-partner-share" className={labelClass}>
                Partner Share (%)
              </label>
              <input
                id="franchise-partner-share"
                type="text"
                value={form.partnerSharePercentage}
                onChange={(e) => {
                  setField("partnerSharePercentage", e.target.value);
                }}
                placeholder="Platform default"
                className={inputClass}
              />
              <p className={hintClass}>
                Part of every booking amount that goes to the service partner.
                Leave blank to use the platform-wide default.
              </p>
              <ErrorText message={errors.partnerSharePercentage} />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="franchise-commission" className={labelClass}>
                Our Royalty (%)
              </label>
              <input
                id="franchise-commission"
                type="text"
                value={form.commissionPercentage}
                onChange={(e) => {
                  setField("commissionPercentage", e.target.value);
                }}
                placeholder="0"
                className={inputClass}
              />
              <p className={hintClass}>
                Our cut of what the franchise earns (booking amount minus the
                partner share). 0 means we take nothing.
              </p>
              <ErrorText message={errors.commissionPercentage} />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="franchise-status" className={labelClass}>
                Status
              </label>
              <select
                id="franchise-status"
                value={form.status}
                onChange={(e) => {
                  setField("status", parseFranchiseStatus(e.target.value));
                }}
                className={inputClass}
              >
                <option value={FranchiseStatus.active}>Active</option>
                <option value={FranchiseStatus.suspended}>Suspended</option>
                <option value={FranchiseStatus.inactive}>Inactive</option>
              </select>
            </div>
          </div>

          <EarningExample
            partnerShare={form.partnerSharePercentage}
            royalty={form.commissionPercentage}
          />

          <div className="space-y-1.5">
            <label htmlFor="franchise-postal-input" className={labelClass}>
              Territory Postal Codes (Pincodes)
            </label>
            <div className="flex gap-2">
              <input
                id="franchise-postal-input"
                type="text"
                value={postalDraft}
                onChange={(e) => {
                  setPostalDraft(e.target.value);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addPostalCodes();
                  }
                }}
                placeholder="e.g. 263153 or comma-separated"
                className={inputClass}
              />
              <button
                type="button"
                onClick={addPostalCodes}
                className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-700 hover:border-orange-200 hover:text-[#ff8c00]"
              >
                <Plus size={14} /> Add
              </button>
            </div>
            {form.postalCodes.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {form.postalCodes.map((code) => (
                  <span
                    key={code}
                    className="inline-flex items-center gap-1 rounded-lg bg-orange-50 px-2.5 py-1 font-mono text-xs font-bold text-[#e67300] ring-1 ring-orange-200/70"
                  >
                    {code}
                    <button
                      type="button"
                      aria-label={`Remove ${code}`}
                      onClick={() => {
                        removePostalCode(code);
                      }}
                      className="text-orange-400 hover:text-rose-600"
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            )}
            <ErrorText message={errors.postalCodes} />
          </div>
        </div>

        <div className="space-y-3 border-t border-slate-100 pt-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#ff8c00]">
              Franchise Owner Portal Login
            </p>
            {!isEditing && (
              <span className="text-[11px] font-medium text-slate-400">
                Sign-in credentials for Franchise Portal
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="owner-name" className={labelClass}>
                Owner Full Name
              </label>
              <input
                id="owner-name"
                type="text"
                value={form.ownerName}
                onChange={(e) => {
                  setField("ownerName", e.target.value);
                }}
                placeholder="e.g. Vikram Mehta"
                className={inputClass}
              />
              <ErrorText message={errors.ownerName} />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="owner-phone" className={labelClass}>
                Owner Phone
              </label>
              <input
                id="owner-phone"
                type="text"
                value={form.ownerPhone}
                onChange={(e) => {
                  setField("ownerPhone", e.target.value);
                }}
                placeholder="9876543211"
                className={inputClass}
              />
              <ErrorText message={errors.ownerPhone} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="owner-email" className={labelClass}>
                Owner Login Email
              </label>
              <input
                id="owner-email"
                type="email"
                disabled={isEditing}
                value={form.ownerEmail}
                onChange={(e) => {
                  setField("ownerEmail", e.target.value);
                }}
                placeholder="owner@franchise.com"
                className={`${inputClass} disabled:cursor-not-allowed disabled:opacity-60`}
              />
              <ErrorText message={errors.ownerEmail} />
            </div>

            {isEditing ? (
              initial?.owner && (
                <label className="mt-5 flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-bold text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.ownerIsActive}
                    onChange={(e) => {
                      setField("ownerIsActive", e.target.checked);
                    }}
                    className="h-4 w-4 rounded accent-[#ff8c00]"
                  />
                  <span>Owner Login Active</span>
                </label>
              )
            ) : (
              <div className="space-y-1.5">
                <label htmlFor="owner-password" className={labelClass}>
                  Login Password
                </label>
                <input
                  id="owner-password"
                  type="password"
                  value={form.ownerPassword}
                  onChange={(e) => {
                    setField("ownerPassword", e.target.value);
                  }}
                  placeholder="Min 8 characters"
                  className={inputClass}
                />
                <ErrorText message={errors.ownerPassword} />
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-2 text-xs font-bold text-slate-500 transition-colors hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="rounded-xl bg-[#ff8c00] px-5 py-2.5 text-xs font-bold text-white shadow-sm shadow-orange-500/20 transition-colors hover:bg-[#e67e00] disabled:opacity-50"
          >
            {getSubmitText(isPending, isEditing)}
          </button>
        </div>
      </form>
    </AdminModal>
  );
}
