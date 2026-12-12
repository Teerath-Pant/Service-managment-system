import { rpc } from "@shared/lib/rpc";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  ArrowRight,
  Calendar,
  CalendarCheck,
  Clock,
  Mail,
  PenLine,
  Phone,
  Save,
  ShieldAlert,
  ShieldCheck,
  User,
  UserCircle2,
  Wallet,
  X,
} from "lucide-react";
import type { Gender } from "@repo/shared/enums";
import { authClient } from "@shared/lib/auth-client";
import AddressSection from "@/components/address/address-section";

const formatGender = (gender: string | null) => {
  if (gender === null) {
    return "Not Specified";
  }
  return gender
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

function isGender(value: string): value is Gender {
  return (
    value === "male" ||
    value === "female" ||
    value === "non_binary" ||
    value === "prefer_not_to_say"
  );
}

const getInitial = (name: string | undefined): string => {
  if (name === undefined || name.trim() === "") {
    return "";
  }
  return name.trim().charAt(0).toUpperCase();
};

const UserProfile = () => {
  const queryClient = useQueryClient();
  const { data } = authClient.useSession();
  const [isEditing, setIsEditing] = useState(false);

  const [gender, setGender] = useState<Gender | null>(null);
  const [dob, setDob] = useState("");

  const myProfileQuery = rpc.customerProfiles.getMy.queryOptions();
  const { data: myProfile, isLoading } = useQuery(myProfileQuery);

  const updateProfileMutation = useMutation(
    rpc.customerProfiles.update.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: myProfileQuery.queryKey,
        });
        setIsEditing(false);
      },
    }),
  );

  useEffect(() => {
    if (myProfile) {
      setGender(myProfile.gender);
      setDob(
        myProfile.dob !== null && myProfile.dob !== ""
          ? new Date(myProfile.dob).toISOString().split("T")[0]
          : "",
      );
    }
  }, [myProfile]);

  const handleSave = () => {
    if (!myProfile) {
      return;
    }
    updateProfileMutation.mutate({
      id: myProfile.id,
      gender: gender ?? null,
      dob: dob || null,
    });
  };

  const handleCancel = () => {
    if (myProfile) {
      setGender(myProfile.gender);
      setDob(
        myProfile.dob !== null && myProfile.dob !== ""
          ? new Date(myProfile.dob).toISOString().split("T")[0]
          : "",
      );
    }
    setIsEditing(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-[70vh] bg-slate-50/70 flex items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-slate-200 border-t-[#ff8c00]" />
      </div>
    );
  }

  if (!myProfile) {
    return (
      <div className="min-h-[70vh] bg-slate-50/70 flex items-center justify-center p-4">
        <div className="max-w-sm rounded-3xl border border-slate-200/80 bg-white p-8 text-center shadow-xs">
          <p className="text-sm font-semibold text-slate-500">
            No profile data found.
          </p>
        </div>
      </div>
    );
  }

  const userName = data?.user.name ?? "My Profile";
  const userImage = data?.user.image;
  const hasImage =
    userImage !== null && userImage !== undefined && userImage !== "";
  const isVerified =
    data?.user.emailVerified !== null && data?.user.emailVerified !== undefined;
  const isAccountActive = data?.user.isActive === true;
  const userEmail = data?.user.email;
  const userPhone = data?.user.phone;
  const avatarInitial = getInitial(data?.user.name);

  const avatarContent = (() => {
    if (hasImage) {
      return (
        <img
          src={userImage}
          alt={userName}
          className="h-full w-full object-cover"
        />
      );
    }
    if (avatarInitial === "") {
      return <User size={36} strokeWidth={1.6} />;
    }
    return (
      <span className="text-3xl font-extrabold tracking-tight">
        {avatarInitial}
      </span>
    );
  })();

  return (
    <div className="min-h-screen bg-slate-50/60 py-6 sm:py-10 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Hero Profile Banner */}
        <section className="relative overflow-hidden rounded-3xl bg-[#111820] p-6 sm:p-8 text-white shadow-xl">
          <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#ff8c00]/20 blur-3xl" />
          <div className="pointer-events-none absolute -left-16 -bottom-24 h-56 w-56 rounded-full bg-orange-400/10 blur-3xl" />

          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
              <div className="relative shrink-0">
                <div className="flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#ff8c00] to-[#e67300] text-white ring-4 ring-white/10 shadow-lg">
                  {avatarContent}
                </div>
                <span
                  title={isAccountActive ? "Active account" : "Inactive account"}
                  className={`absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-2 border-[#111820] ${
                    isAccountActive ? "bg-emerald-400" : "bg-rose-500"
                  }`}
                />
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                  <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                    {userName}
                  </h1>
                  {isVerified ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/30">
                      <ShieldCheck size={13} /> Verified Account
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-3 py-1 text-xs font-semibold text-rose-300 ring-1 ring-rose-400/30">
                      <ShieldAlert size={13} /> Unverified Account
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-slate-300">
                  Manage your personal details, saved addresses, and account preferences
                </p>

                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                  {userEmail !== null &&
                    userEmail !== undefined &&
                    userEmail !== "" && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/8 px-3 py-1 text-xs font-medium text-slate-200 ring-1 ring-white/10">
                        <Mail size={12} className="text-[#ff8c00]" />
                        {userEmail}
                      </span>
                    )}
                  {userPhone !== null &&
                    userPhone !== undefined &&
                    userPhone !== "" && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/8 px-3 py-1 text-xs font-medium text-slate-200 ring-1 ring-white/10">
                        <Phone size={12} className="text-[#ff8c00]" />
                        {userPhone}
                      </span>
                    )}
                </div>
              </div>
            </div>

            <div className="shrink-0">
              {isEditing ? (
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleCancel}
                    disabled={updateProfileMutation.isPending}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/20 disabled:opacity-50"
                  >
                    <X size={16} /> Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={updateProfileMutation.isPending}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#ff8c00] px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-orange-500/20 transition hover:bg-[#e67300] active:scale-[0.98] disabled:opacity-50"
                  >
                    <Save size={16} />
                    {updateProfileMutation.isPending ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(true);
                  }}
                  className="inline-flex w-full md:w-auto items-center justify-center gap-2 rounded-xl bg-[#ff8c00] px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-orange-500/20 transition hover:bg-[#e67300] active:scale-[0.98]"
                >
                  <PenLine size={15} /> Edit Profile
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Main Info Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Personal Information Card */}
          <div className="lg:col-span-2 rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-7 shadow-xs space-y-5">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-orange-50 text-[#ff8c00] ring-1 ring-orange-100">
                <UserCircle2 size={20} />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900">
                  Personal Information
                </h2>
                <p className="text-xs text-slate-400">
                  Your basic profile details
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 space-y-2">
                <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <User size={13} className="text-[#ff8c00]" /> Gender
                </span>
                {isEditing ? (
                  <select
                    value={gender ?? ""}
                    onChange={(e) => {
                      const { value } = e.target;
                      if (value === "") {
                        setGender(null);
                        return;
                      }
                      if (isGender(value)) {
                        setGender(value);
                      }
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-800 focus:border-[#ff8c00] focus:outline-none focus:ring-2 focus:ring-[#ff8c00]/20"
                  >
                    <option value="">Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="non_binary">Non Binary</option>
                    <option value="prefer_not_to_say">Prefer Not To Say</option>
                  </select>
                ) : (
                  <p className="text-base font-bold text-slate-800">
                    {formatGender(myProfile.gender)}
                  </p>
                )}
              </div>

              <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 space-y-2">
                <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <Calendar size={13} className="text-[#ff8c00]" /> Date of Birth
                </span>
                {isEditing ? (
                  <input
                    type="date"
                    value={dob}
                    onChange={(e) => {
                      setDob(e.target.value);
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-800 focus:border-[#ff8c00] focus:outline-none focus:ring-2 focus:ring-[#ff8c00]/20"
                  />
                ) : (
                  <p className="text-base font-bold text-slate-800">
                    {myProfile.dob === null
                      ? "Not Added"
                      : new Date(myProfile.dob).toLocaleDateString("en-US", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Right Side: Account Metadata + Quick Links */}
          <div className="space-y-4">
            <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Account Overview
              </h3>

              <div className="flex items-center gap-3 rounded-2xl bg-slate-50/80 p-3.5 border border-slate-100">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#ff8c00] shadow-2xs ring-1 ring-slate-200/70">
                  <Calendar size={16} />
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Member Since
                  </p>
                  <p className="text-sm font-bold text-slate-800">
                    {new Date(myProfile.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-2xl bg-slate-50/80 p-3.5 border border-slate-100">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-slate-600 shadow-2xs ring-1 ring-slate-200/70">
                  <Clock size={16} />
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Last Updated
                  </p>
                  <p className="text-sm font-bold text-slate-800">
                    {new Date(myProfile.updatedAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Link
                to="/booking"
                className="group flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition hover:border-orange-200 hover:bg-orange-50/40"
              >
                <div className="space-y-1">
                  <CalendarCheck size={18} className="text-[#ff8c00]" />
                  <p className="text-xs font-bold text-slate-800">Bookings</p>
                </div>
                <ArrowRight
                  size={14}
                  className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-[#ff8c00]"
                />
              </Link>

              <Link
                to="/wallet"
                className="group flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition hover:border-orange-200 hover:bg-orange-50/40"
              >
                <div className="space-y-1">
                  <Wallet size={18} className="text-[#ff8c00]" />
                  <p className="text-xs font-bold text-slate-800">My Wallet</p>
                </div>
                <ArrowRight
                  size={14}
                  className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-[#ff8c00]"
                />
              </Link>
            </div>
          </div>
        </div>

        {/* Address Section — Add/Edit via Modal */}
        <AddressSection />
      </div>
    </div>
  );
};

export default UserProfile;
