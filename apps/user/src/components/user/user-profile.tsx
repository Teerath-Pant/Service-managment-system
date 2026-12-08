import { rpc } from "@shared/lib/rpc";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import {
  User,
  Calendar,
  ShieldCheck,
  Clock,
  Save,
  X,
  ShieldAlert,
} from "lucide-react";
import type { Gender } from "@repo/shared/enums";
import { authClient } from "@shared/lib/auth-client";
import AddressSection from "@/components/address/address-section";

const formatGender = (gender: string | null) => {
  if (gender === null) {
    return "Not Specified";
  }
    return gender.split("_").map((word) => word.charAt(0).toUpperCase()+ word.slice(1)).join(" ");
  
};

function isGender(value: string): value is Gender {
  return (
    value === "male" ||
    value === "female" ||
    value === "non_binary" ||
    value === "prefer_not_to_say"
  );
}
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
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#ff8f00]"></div>
      </div>
    );
  }

  if (!myProfile) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-sm text-center max-w-sm border border-slate-100">
          <p className="text-slate-500 font-medium">No profile data found.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 py-10 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Top Header Card / Banner */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 md:p-8 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-orange-50 rounded-full blur-3xl -z-10" />

          <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
            <div className="w-20 h-20 relative bg-orange-50 border-2 border-orange-100 rounded-full flex items-center justify-center text-[#ff8f00] shadow-inner">
              {data?.user.image !== null &&
              data?.user.image !== "" &&
              data?.user.image !== undefined ? (
                <img
                  src={data.user.image ?? "/user.jpg"}
                  alt=""
                  className="w-full h-full object-cover rounded-full"
                />
              ) : (
                <User size={36} strokeWidth={1.5} />
              )}
              <span
                className={`absolute w-4 h-4 bottom-1 right-1 rounded-full ${
                  data?.user.isActive === true &&
                  data?.user.isActive !== undefined
                    ? "bg-emerald-400"
                    : "bg-rose-500"
                }`}
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-2">
                <h1 className="text-2xl font-bold text-slate-900">
                  {data?.user.name ?? "My Profile"}
                </h1>
                {data?.user.emailVerified !== null &&
                data?.user.emailVerified !== undefined ? (
                  <span className="bg-emerald-50 text-emerald-700 text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1 border border-emerald-100">
                    <ShieldCheck size={12} /> Verified Account
                  </span>
                ) : (
                  <span className="bg-rose-50 text-rose-700 text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1 border border-emerald-100">
                    <ShieldAlert size={12} /> Unverified Account
                  </span>
                )}
              </div>
              <div>
                {data?.user.email !== null && (
                  <p className="text-xs text-slate-500">{data?.user.email}</p>
                )}
                {data?.user.phone !== null && (
                  <p className="text-xs text-slate-500">{data?.user.phone}</p>
                )}
              </div>
              <p className="text-sm text-slate-500 mt-1">
                Manage your personal details and preferences
              </p>
            </div>
          </div>

          {isEditing ? (
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                onClick={handleCancel}
                disabled={updateProfileMutation.isPending}
                className="flex items-center justify-center gap-1.5 w-full sm:w-auto bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-4 py-2.5 rounded-xl transition-all duration-200 text-sm disabled:opacity-50"
              >
                <X size={16} /> Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={updateProfileMutation.isPending}
                className="flex items-center justify-center gap-1.5 w-full sm:w-auto bg-[#ff8f00] hover:bg-[#e68000] text-white font-semibold px-4 py-2.5 rounded-xl transition-all duration-200 shadow-md shadow-orange-500/10 active:scale-95 text-sm disabled:opacity-50"
              >
                <Save size={16} />
                {updateProfileMutation.isPending ? "Saving..." : "Save"}
              </button>
            </div>
          ) : (
            <button
              onClick={() => {
                setIsEditing(true);
              }}
              className="w-full sm:w-auto bg-[#ff8f00] hover:bg-[#e68000] text-white font-semibold px-6 py-2.5 rounded-xl transition-all duration-200 shadow-md shadow-orange-500/10 hover:shadow-orange-500/20 active:scale-95 text-sm"
            >
              Edit Profile
            </button>
          )}
        </div>

        {/* Grid Container for details */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Left Side: Profile Info */}
          <div className="md:col-span-2 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-6">
            <h3 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-3">
              Personal Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* <div className="space-y-1.5">
                <span className="text-xs font-medium text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <UserCheck size={14} className="text-slate-400" /> Customer ID
                </span>
                <p className="text-sm font-semibold text-slate-800 bg-slate-50 px-3 py-2 rounded-lg border border-slate-100 font-mono overflow-x-auto select-all">
                  {myProfile.id}
                </p>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-medium text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <User size={14} className="text-slate-400" /> User ID
                </span>
                <p className="text-sm font-semibold text-slate-800 bg-slate-50 px-3 py-2 rounded-lg border border-slate-100 font-mono overflow-x-auto select-all">
                  {myProfile.userId}
                </p>
              </div> */}

              <div className="space-y-1.5">
                <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                  Gender
                </span>
                {isEditing ? (
                  <select
                    value={gender ?? ""}
                    // onChange={(e) => {
                    //   setGender(
                    //     e.target.value ? (e.target.value as Gender) : null,
                    //   );
                    // }}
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
                    className="w-full text-sm font-medium text-slate-800 bg-slate-50/50 px-3 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:border-[#ff8f00] focus:ring-1 focus:ring-[#ff8f00]"
                  >
                    <option value="">Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="non_binary">Non Binary</option>
                    <option value="prefer_not_to_say">Prefer Not To Say</option>
                  </select>
                ) : (
                  <p className="text-base font-medium text-slate-800 py-1">
                    {formatGender(myProfile.gender)}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-medium text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Calendar size={14} className="text-slate-400" /> Date of
                  Birth
                </span>
                {isEditing ? (
                  <input
                    type="date"
                    value={dob}
                    onChange={(e) => {
                      setDob(e.target.value);
                    }}
                    className="w-full text-sm font-medium text-slate-800 bg-slate-50/50 px-3 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:border-[#ff8f00] focus:ring-1 focus:ring-[#ff8f00]"
                  />
                ) : (
                  <p className="text-base font-medium text-slate-800 py-1">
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

          {/* Right Side: Meta Details */}
          <div className="space-y-6">
            <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm space-y-3.5">
              <div className="flex items-start gap-3">
                <Clock size={16} className="text-slate-400 mt-0.5" />
                <div>
                  <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wide">
                    Member Since
                  </p>
                  <p className="text-xs font-medium text-slate-700">
                    {new Date(myProfile.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-slate-50 pt-3">
                <Clock size={16} className="text-slate-400 mt-0.5" />
                <div>
                  <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wide">
                    Last Updated
                  </p>
                  <p className="text-xs font-medium text-slate-700">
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
          </div>
        </div>

        {/* Address Section — Add/Edit via Modal */}
        <AddressSection />
      </div>
    </div>
  );
};

export default UserProfile;
