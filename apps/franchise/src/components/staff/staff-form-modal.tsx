import type { FranchiseStaffOutput } from "@repo/schemas/franchise-staff";
import {
  createFranchiseStaffSchema,
  updateFranchiseStaffSchema,
} from "@repo/schemas/franchise-staff";
import { StaffPermission } from "@repo/shared/enums";
import { PasswordInput } from "@shared/components/ui/password-input";
import { rpc } from "@shared/lib/rpc";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckSquare, Square } from "lucide-react";
import { useState } from "react";
import type { SyntheticEvent } from "react";
import { franchiseStaffMutations } from "@/apis/staff.api";
import { FranchiseModal } from "@/components/shared/franchise-modal";
import { STAFF_PERMISSION_META } from "./staff-permissions";

type StaffFormModalProps = {
  initial?: FranchiseStaffOutput | null;
  onClose: () => void;
};

type FormState = {
  fullName: string;
  phone: string;
  email: string;
  password: string;
  designation: string;
  permissions: StaffPermission[];
  isActive: boolean;
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-medium text-slate-800 placeholder-slate-400 transition-all focus:border-[#ff8c00] focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/15";

const labelClass =
  "block text-xs font-bold uppercase tracking-wider text-slate-500";

function ErrorText({ message }: { message?: string }) {
  if (message === undefined || message === "") {
    return null;
  }
  return <p className="mt-1 text-xs font-medium text-rose-500">{message}</p>;
}

const getSubmitText = (isPending: boolean, isEditing: boolean) => {
  if (isPending) {
    return "Saving...";
  }
  return isEditing ? "Save Changes" : "Create Staff Member";
};

const DEFAULT_PERMISSIONS: StaffPermission[] = [
  StaffPermission.manage_bookings,
  StaffPermission.manage_services,
  StaffPermission.manage_partners,
  StaffPermission.manage_customers,
];

export function StaffFormModal({ initial, onClose }: StaffFormModalProps) {
  const isEditing = initial !== undefined && initial !== null;
  const queryClient = useQueryClient();

  const [form, setForm] = useState<FormState>({
    fullName: initial?.fullName ?? "",
    phone: initial?.phone ?? "",
    email: initial?.email ?? "",
    password: "",
    designation: initial?.designation ?? "",
    permissions: initial?.permissions ?? DEFAULT_PERMISSIONS,
    isActive: initial?.isActive ?? true,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const invalidate = async () => {
    await queryClient.invalidateQueries({
      queryKey: rpc.franchises.staff.key(),
    });
    onClose();
  };

  const createMutation = useMutation({
    ...franchiseStaffMutations.create(),
    onSuccess: invalidate,
  });

  const updateMutation = useMutation({
    ...franchiseStaffMutations.update(),
    onSuccess: invalidate,
  });

  const isPending = createMutation.isPending || updateMutation.isPending;

  const togglePermission = (permission: StaffPermission) => {
    setForm((prev) => {
      const exists = prev.permissions.includes(permission);
      const nextPermissions = exists
        ? prev.permissions.filter((item) => item !== permission)
        : [...prev.permissions, permission];
      return { ...prev, permissions: nextPermissions };
    });
    if (errors.permissions !== undefined) {
      setErrors((prev) => {
        const { permissions: _removed, ...rest } = prev;
        return rest;
      });
    }
  };

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key] !== undefined) {
      setErrors((prev) => {
        const { [key]: _removed, ...rest } = prev;
        return rest;
      });
    }
  };

  const handleSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isEditing && initial !== undefined && initial !== null) {
      const parsed = updateFranchiseStaffSchema.safeParse({
        id: initial.id,
        fullName: form.fullName,
        phone: form.phone,
        designation:
          form.designation.trim() === "" ? null : form.designation.trim(),
        permissions: form.permissions,
        isActive: form.isActive,
      });

      if (!parsed.success) {
        const nextErrors: Record<string, string> = {};
        for (const issue of parsed.error.issues) {
          const key = String(issue.path[0] ?? "form");
          nextErrors[key] ??= issue.message;
        }
        setErrors(nextErrors);
        return;
      }

      setErrors({});
      updateMutation.mutate(parsed.data);
      return;
    }

    const parsed = createFranchiseStaffSchema.safeParse({
      fullName: form.fullName,
      phone: form.phone,
      email: form.email,
      password: form.password,
      designation:
        form.designation.trim() === "" ? null : form.designation.trim(),
      permissions: form.permissions,
      isActive: form.isActive,
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        nextErrors[key] ??= issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    createMutation.mutate(parsed.data);
  };

  return (
    <FranchiseModal
      title={isEditing ? "Edit Staff Member" : "Add Franchise Staff Member"}
      subtitle={
        isEditing
          ? "Update staff contact details, active status, and Staff Panel permissions."
          : "Create a login account and assign granular permissions for the Staff Panel."
      }
      maxWidthClass="max-w-2xl"
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="staff-full-name" className={labelClass}>
              Full Name
            </label>
            <input
              id="staff-full-name"
              type="text"
              value={form.fullName}
              onChange={(e) => {
                setField("fullName", e.target.value);
              }}
              placeholder="e.g. Rohan Sharma"
              className={inputClass}
            />
            <ErrorText message={errors.fullName} />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="staff-phone" className={labelClass}>
              Phone Number
            </label>
            <input
              id="staff-phone"
              type="tel"
              value={form.phone}
              onChange={(e) => {
                setField("phone", e.target.value);
              }}
              placeholder="9876543210"
              className={inputClass}
            />
            <ErrorText message={errors.phone} />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="staff-designation" className={labelClass}>
              Designation (Optional)
            </label>
            <input
              id="staff-designation"
              type="text"
              value={form.designation}
              onChange={(e) => {
                setField("designation", e.target.value);
              }}
              placeholder="e.g. Dispatch Coordinator"
              className={inputClass}
            />
            <ErrorText message={errors.designation} />
          </div>

          <label className="mt-5 flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-bold text-slate-700">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => {
                setField("isActive", e.target.checked);
              }}
              className="h-4 w-4 rounded accent-[#ff8c00]"
            />
            <span>Active Account (Can Sign In)</span>
          </label>
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="staff-email" className={labelClass}>
              Staff Portal Login Email
            </label>
            <input
              id="staff-email"
              type="email"
              disabled={isEditing}
              value={form.email}
              onChange={(e) => {
                setField("email", e.target.value);
              }}
              placeholder="rohan.staff@franchise.com"
              className={`${inputClass} disabled:cursor-not-allowed disabled:opacity-60`}
            />
            <ErrorText message={errors.email} />
          </div>

          {!isEditing && (
            <div className="space-y-1.5">
              <label htmlFor="staff-password" className={labelClass}>
                Login Password
              </label>
              <PasswordInput
                id="staff-password"
                value={form.password}
                onChange={(e) => {
                  setField("password", e.target.value);
                }}
                placeholder="Min 8 characters"
                className={inputClass}
              />
              <ErrorText message={errors.password} />
            </div>
          )}
        </div>

        <div className="space-y-3 border-t border-slate-100 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                Staff Panel Permissions
              </p>
              <p className="text-[11px] text-slate-400">
                Select which modules this staff member can access and manage.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setField("permissions", [...StaffPermission.values]);
                }}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:border-orange-200 hover:text-[#ff8c00]"
              >
                Select All
              </button>
              <button
                type="button"
                onClick={() => {
                  setField("permissions", []);
                }}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-500 hover:bg-slate-50"
              >
                Clear
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {STAFF_PERMISSION_META.map((item) => {
              const checked = form.permissions.includes(item.value);
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => {
                    togglePermission(item.value);
                  }}
                  className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition-all ${
                    checked
                      ? "border-orange-300 bg-orange-50/70 ring-1 ring-orange-200"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  {checked ? (
                    <CheckSquare
                      size={16}
                      className="mt-0.5 shrink-0 text-[#ff8c00]"
                    />
                  ) : (
                    <Square
                      size={16}
                      className="mt-0.5 shrink-0 text-slate-300"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-800">
                      {item.label}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-slate-500">
                      {item.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
          <ErrorText message={errors.permissions} />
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
    </FranchiseModal>
  );
}
