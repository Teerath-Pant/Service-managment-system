import { authClient } from "@shared/lib/auth-client";
import { rpc } from "@shared/lib/rpc";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import {
  Building2,
  Loader2,
  Lock,
  LogOut,
  MapPin,
  Plus,
  Settings,
  X,
} from "lucide-react";
import { useState } from "react";
import type { SyntheticEvent } from "react";
import { toast } from "sonner";
import {
  franchiseProfileMutations,
  franchiseProfileQueries,
} from "@/apis/profile.api";
import { PageHeader } from "@/components/shared/page-header";
import { signOutFranchise } from "@/lib/franchise-auth";
import {
  franchisePasswordChangeSchema,
  franchiseProfileSchema,
} from "@/schema/profile.schema";
import type {
  FranchisePasswordChangeInput,
  FranchiseProfileInput,
} from "@/schema/profile.schema";

type SettingsTab = "profile" | "account";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20";

export function SettingsView() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: sessionData } = authClient.useSession();
  const [tab, setTab] = useState<SettingsTab>("profile");

  const profileQuery = useQuery(franchiseProfileQueries.business());
  const loadedProfile = profileQuery.data;

  const baseProfile: FranchiseProfileInput = {
    name: loadedProfile?.name ?? "",
    city: loadedProfile?.city ?? "",
    state: loadedProfile?.state ?? "",
    contactPhone: loadedProfile?.contactPhone ?? "",
    contactEmail:
      loadedProfile?.contactEmail ?? sessionData?.user.email ?? "",
    postalCodes: loadedProfile?.postalCodes ?? [],
  };

  const [profileDraft, setProfileDraft] =
    useState<FranchiseProfileInput | null>(null);
  const profileForm = profileDraft ?? baseProfile;

  const updateProfileDraft = (
    updater: (prev: FranchiseProfileInput) => FranchiseProfileInput,
  ) => {
    setProfileDraft((prev) => updater(prev ?? baseProfile));
  };

  const [areaDraft, setAreaDraft] = useState("");
  const [profileErrors, setProfileErrors] = useState<Record<string, string>>(
    {},
  );

  const [passwordForm, setPasswordForm] =
    useState<FranchisePasswordChangeInput>({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
  const [passwordErrors, setPasswordErrors] = useState<Record<string, string>>(
    {},
  );

  const updateProfileMutation = useMutation({
    ...franchiseProfileMutations.updateBusiness(),
    onSuccess: async () => {
      setProfileDraft(null);
      await queryClient.invalidateQueries({ queryKey: rpc.franchises.key() });
    },
  });

  const changePasswordMutation = useMutation({
    ...franchiseProfileMutations.changePassword(),
    onSuccess: () => {
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    },
  });

  const handleAddArea = () => {
    const tokens = areaDraft
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
    if (tokens.length === 0) {
      return;
    }
    updateProfileDraft((prev) => ({
      ...prev,
      postalCodes: [...new Set([...prev.postalCodes, ...tokens])],
    }));
    setAreaDraft("");
    setProfileErrors((prev) => {
      const { postalCodes: _removed, ...rest } = prev;
      return rest;
    });
  };

  const handleRemoveArea = (codeToRemove: string) => {
    updateProfileDraft((prev) => ({
      ...prev,
      postalCodes: prev.postalCodes.filter((item) => item !== codeToRemove),
    }));
  };

  const handleProfileSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const pendingCodes = areaDraft
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
    const candidate: FranchiseProfileInput = {
      ...profileForm,
      postalCodes: [...new Set([...profileForm.postalCodes, ...pendingCodes])],
    };
    const parsed = franchiseProfileSchema.safeParse(candidate);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        nextErrors[String(issue.path[0])] = issue.message;
      }
      setProfileErrors(nextErrors);
      return;
    }
    setProfileErrors({});
    setAreaDraft("");
    updateProfileMutation.mutate(parsed.data);
  };

  const handlePasswordSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = franchisePasswordChangeSchema.safeParse(passwordForm);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        nextErrors[String(issue.path[0])] = issue.message;
      }
      setPasswordErrors(nextErrors);
      return;
    }
    setPasswordErrors({});
    changePasswordMutation.mutate(parsed.data);
  };

  const handleLogout = async () => {
    await signOutFranchise();
    queryClient.clear();
    toast.success("Signed out");
    void navigate({ to: "/login" });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Settings}
        title="Profile & Settings"
        description="Manage your synced franchise profile, service postal codes, and account credentials."
      />

      {loadedProfile && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-orange-200/70 bg-orange-50/50 px-5 py-3.5 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-extrabold text-slate-900">
              {loadedProfile.name}
            </span>
            <span className="rounded-full bg-white px-2.5 py-0.5 font-bold capitalize text-emerald-700 ring-1 ring-emerald-200">
              Status: {loadedProfile.status}
            </span>
            <span className="rounded-full bg-white px-2.5 py-0.5 font-mono font-bold text-slate-700 ring-1 ring-slate-200">
              Commission: {loadedProfile.commissionPercentage}%
            </span>
          </div>
          <span className="font-medium text-slate-500">
            {loadedProfile.partnerCount} partners · {loadedProfile.bookingCount}{" "}
            bookings
          </span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <button
          type="button"
          onClick={() => {
            setTab("profile");
          }}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
            tab === "profile"
              ? "bg-orange-50 text-[#e67300] ring-1 ring-orange-200"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <Building2 size={14} />
          <span>Franchise Business Profile</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setTab("account");
          }}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
            tab === "account"
              ? "bg-orange-50 text-[#e67300] ring-1 ring-orange-200"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <Lock size={14} />
          <span>Account Settings</span>
        </button>
      </div>

      {/* Business Profile Tab */}
      {tab === "profile" && (
        <form
          onSubmit={(e) => {
            handleProfileSubmit(e);
          }}
          className="space-y-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
        >
          {profileQuery.isLoading ? (
            <div className="flex items-center justify-center py-12 text-xs font-medium text-slate-400">
              <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#ff8c00]" />
              Loading franchise profile...
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div>
                  <label
                    htmlFor="biz-name"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500"
                  >
                    Franchise Name
                  </label>
                  <input
                    id="biz-name"
                    type="text"
                    value={profileForm.name}
                    onChange={(e) => {
                      updateProfileDraft((prev) => ({
                        ...prev,
                        name: e.target.value,
                      }));
                    }}
                    placeholder="Enter registered franchise name"
                    className={inputClass}
                  />
                  {profileErrors.name !== undefined && (
                    <p className="mt-1 text-xs font-medium text-rose-500">
                      {profileErrors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="biz-email"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500"
                  >
                    Contact Email
                  </label>
                  <input
                    id="biz-email"
                    type="email"
                    value={profileForm.contactEmail}
                    onChange={(e) => {
                      updateProfileDraft((prev) => ({
                        ...prev,
                        contactEmail: e.target.value,
                      }));
                    }}
                    placeholder="contact@franchise.com"
                    className={inputClass}
                  />
                  {profileErrors.contactEmail !== undefined && (
                    <p className="mt-1 text-xs font-medium text-rose-500">
                      {profileErrors.contactEmail}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="biz-phone"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500"
                  >
                    Contact Phone
                  </label>
                  <input
                    id="biz-phone"
                    type="tel"
                    value={profileForm.contactPhone}
                    onChange={(e) => {
                      updateProfileDraft((prev) => ({
                        ...prev,
                        contactPhone: e.target.value,
                      }));
                    }}
                    placeholder="Primary contact number"
                    className={inputClass}
                  />
                  {profileErrors.contactPhone !== undefined && (
                    <p className="mt-1 text-xs font-medium text-rose-500">
                      {profileErrors.contactPhone}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="biz-city"
                      className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500"
                    >
                      City
                    </label>
                    <input
                      id="biz-city"
                      type="text"
                      value={profileForm.city}
                      onChange={(e) => {
                        updateProfileDraft((prev) => ({
                          ...prev,
                          city: e.target.value,
                        }));
                      }}
                      placeholder="City"
                      className={inputClass}
                    />
                    {profileErrors.city !== undefined && (
                      <p className="mt-1 text-xs font-medium text-rose-500">
                        {profileErrors.city}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="biz-state"
                      className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500"
                    >
                      State
                    </label>
                    <input
                      id="biz-state"
                      type="text"
                      value={profileForm.state}
                      onChange={(e) => {
                        updateProfileDraft((prev) => ({
                          ...prev,
                          state: e.target.value,
                        }));
                      }}
                      placeholder="State"
                      className={inputClass}
                    />
                    {profileErrors.state !== undefined && (
                      <p className="mt-1 text-xs font-medium text-rose-500">
                        {profileErrors.state}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Service Postal Codes */}
              <div className="space-y-3 border-t border-slate-100 pt-5">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    Covered Territory Postal Codes
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Exclusive pincodes mapped to your franchise in the database.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={areaDraft}
                    onChange={(e) => {
                      setAreaDraft(e.target.value);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddArea();
                      }
                    }}
                    placeholder="Type pincode (e.g. 263153)…"
                    className="min-w-56 flex-1 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-xs text-slate-800 focus:border-orange-500 focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddArea}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-orange-200 bg-orange-50 px-3.5 py-2 text-xs font-bold text-[#e67300] hover:bg-orange-100"
                  >
                    <Plus size={14} />
                    <span>Add Pincode</span>
                  </button>
                </div>

                {profileForm.postalCodes.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-3 text-xs text-slate-400">
                    No postal codes configured yet.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {profileForm.postalCodes.map((code) => (
                      <span
                        key={code}
                        className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50/80 px-3 py-1 font-mono text-xs font-bold text-[#e67300]"
                      >
                        <MapPin size={12} />
                        <span>{code}</span>
                        <button
                          type="button"
                          aria-label={`Remove ${code}`}
                          onClick={() => {
                            handleRemoveArea(code);
                          }}
                          className="rounded-full p-0.5 hover:bg-orange-200/60"
                        >
                          <X size={12} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
                {profileErrors.postalCodes !== undefined && (
                  <p className="text-xs font-medium text-rose-500">
                    {profileErrors.postalCodes}
                  </p>
                )}
              </div>

              <div className="flex justify-end border-t border-slate-100 pt-4">
                <button
                  type="submit"
                  disabled={updateProfileMutation.isPending}
                  className="rounded-xl bg-[#ff8c00] px-5 py-2.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#e67e00] disabled:opacity-60"
                >
                  {updateProfileMutation.isPending
                    ? "Saving Profile…"
                    : "Save Business Profile"}
                </button>
              </div>
            </>
          )}
        </form>
      )}

      {/* Account Settings Tab */}
      {tab === "account" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <form
            onSubmit={(e) => {
              handlePasswordSubmit(e);
            }}
            className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
          >
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Update Account Password
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Update your Franchise Portal sign-in password.
              </p>
            </div>

            <div>
              <label
                htmlFor="current-password"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500"
              >
                Current Password
              </label>
              <input
                id="current-password"
                type="password"
                value={passwordForm.currentPassword}
                onChange={(e) => {
                  setPasswordForm((prev) => ({
                    ...prev,
                    currentPassword: e.target.value,
                  }));
                }}
                className={inputClass}
              />
              {passwordErrors.currentPassword !== undefined && (
                <p className="mt-1 text-xs font-medium text-rose-500">
                  {passwordErrors.currentPassword}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="new-password"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500"
              >
                New Password
              </label>
              <input
                id="new-password"
                type="password"
                value={passwordForm.newPassword}
                onChange={(e) => {
                  setPasswordForm((prev) => ({
                    ...prev,
                    newPassword: e.target.value,
                  }));
                }}
                className={inputClass}
              />
              {passwordErrors.newPassword !== undefined && (
                <p className="mt-1 text-xs font-medium text-rose-500">
                  {passwordErrors.newPassword}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="confirm-password"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500"
              >
                Confirm New Password
              </label>
              <input
                id="confirm-password"
                type="password"
                value={passwordForm.confirmPassword}
                onChange={(e) => {
                  setPasswordForm((prev) => ({
                    ...prev,
                    confirmPassword: e.target.value,
                  }));
                }}
                className={inputClass}
              />
              {passwordErrors.confirmPassword !== undefined && (
                <p className="mt-1 text-xs font-medium text-rose-500">
                  {passwordErrors.confirmPassword}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={changePasswordMutation.isPending}
              className="rounded-xl bg-[#ff8c00] px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#e67e00] disabled:opacity-60"
            >
              {changePasswordMutation.isPending
                ? "Updating…"
                : "Update Password"}
            </button>
          </form>

          <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Session Information
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Verified Better Auth session details for the Franchise Portal.
                </p>
              </div>

              <div className="space-y-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-500">
                    Signed In Owner
                  </span>
                  <span className="font-bold text-slate-800">
                    {sessionData?.user.name ?? "—"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-500">
                    Signed In Email
                  </span>
                  <span className="font-bold text-slate-800">
                    {sessionData?.user.email ?? "—"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-500">
                    Auth Role
                  </span>
                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-emerald-700">
                    {sessionData?.user.role ?? "franchise"}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => {
                  void handleLogout();
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-600 transition-colors hover:bg-rose-100"
              >
                <LogOut size={14} />
                <span>Sign Out of Franchise Panel</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
