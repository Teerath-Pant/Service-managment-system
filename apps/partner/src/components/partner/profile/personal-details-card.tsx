import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { User, Briefcase, Edit2, Save, X, AlertCircle } from "lucide-react";
import { z } from "zod";

type MyProfileQueryKey = ReturnType<typeof rpc.partners.profile.getMy.queryKey>;

const formSchema = z.object({
  fullName: z
    .string()
    .min(3, "Full name must be at least 3 characters")
    .max(50),
  phone: z
    .string()
    .regex(/^[6-9]\d{9}$/u, "Enter a valid 10-digit phone number"),
  alternatePhone: z
    .string()
    .regex(/^[6-9]\d{9}$/u, "Invalid phone number")
    .or(z.literal("")),
  bio: z.string().max(500, "Bio cannot exceed 500 characters"),
  experienceYears: z.number().min(0).max(50, "Invalid experience years"),
});

interface PersonalDetailsCardProps {
  myProfile: {
    id: string;
    fullName: string;
    phone: string;
    alternatePhone: string | null;
    bio: string | null;
    experienceYears: number;
  };
  sessionData: { user?: { email?: string } } | null | undefined;
  myProfileQueryKey: MyProfileQueryKey;
}

const PersonalDetailsCard = ({
  myProfile,
  sessionData,
  myProfileQueryKey,
}: PersonalDetailsCardProps) => {
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [alternatePhone, setAlternatePhone] = useState("");
  const [bio, setBio] = useState("");
  const [experienceYears, setExperienceYears] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const syncData = () => {
    setFullName(myProfile.fullName ?? "");
    setPhone(myProfile.phone ?? "");
    setAlternatePhone(myProfile.alternatePhone ?? "");
    setBio(myProfile.bio ?? "");
    setExperienceYears(myProfile.experienceYears ?? 0);
  };

  useEffect(syncData, [myProfile]);

  const updateMutation = useMutation(
    rpc.partners.profile.updateProfile.mutationOptions({
      meta: { successMessage: "Profile updated!" },
      onSuccess: async() => {
        await queryClient.invalidateQueries({ queryKey: myProfileQueryKey });
        setIsEditing(false);
        setErrors({});
      },
    }),
  );

  const handleSave = () => {
    setErrors({});
    const result = formSchema.safeParse({
      fullName: fullName.trim(),
      phone: phone.trim(),
      alternatePhone: alternatePhone.trim(),
      bio: bio.trim(),
      experienceYears,
    });

    if (!result.success) {
      const errObj: Record<string, string> = {};
      for (const issue of result.error.issues){
      // result.error.issues.forEach((issue) => {
        errObj[String(issue.path[0])] = issue.message;
      };
      setErrors(errObj);
      return;
    }

    // update schema is `.partial()` on the backend — sending all fields is safe
    updateMutation.mutate({
      id: myProfile.id,
      fullName: result.data.fullName,
      phone: result.data.phone,
      alternatePhone: result.data.alternatePhone || null,
      bio: result.data.bio || null,
      experienceYears: result.data.experienceYears,
    });
  };

  const handleCancel = () => {
    syncData();
    setErrors({});
    setIsEditing(false);
  };

  return (
    <div className="bg-white p-6 md:p-8 rounded-2xl border border-slate-100 shadow-sm space-y-8 relative">
      <div className="absolute top-6 right-6 md:top-8 md:right-8 z-10">
        {isEditing ? (
          <div className="flex items-center gap-2">
            <button
              onClick={handleCancel}
              disabled={updateMutation.isPending}
              className="flex items-center gap-1 px-3 py-2 text-xs font-bold bg-slate-50 text-slate-600 hover:bg-slate-100 rounded-xl transition"
            >
              <X size={14} /> Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={updateMutation.isPending}
              className="flex items-center gap-1 px-3 py-2 text-xs font-bold bg-orange-500 text-white hover:bg-orange-600 rounded-xl transition shadow-sm"
            >
              <Save size={14} />{" "}
              {updateMutation.isPending ? "Saving..." : "Save"}
            </button>
          </div>
        ) : (
          <button
            onClick={() => {setIsEditing(true)}}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-orange-50 text-orange-600 hover:bg-orange-100/80 rounded-xl transition-all"
          >
            <Edit2 size={14} /> <span className="hidden sm:inline">Edit Details</span>
          </button>
        )}
      </div>

      {/* Personal Details */}
      <div className="space-y-5">
        <h3 className="text-base font-bold text-slate-800 border-b border-slate-50 pb-3 flex items-center gap-2 max-w-[70%]">
          <User size={18} className="text-[#ff8f00]" /> Personal Details
        </h3>

        <div className="grid sm:grid-cols-2 gap-5">
          <Field label="Full Name" error={errors.fullName}>
            {isEditing ? (
              <input
                type="text"
                value={fullName}
                onChange={(e) => {setFullName(e.target.value)}}
                className={inputClass(!!errors.fullName)}
              />
            ) : (
              <ReadValue>{myProfile.fullName}</ReadValue>
            )}
          </Field>

          <Field label="Email Address">
            <p className="text-sm font-semibold text-slate-500 bg-slate-100/50 px-3 py-2.5 rounded-xl border border-slate-200 font-mono select-all">
              {sessionData?.user?.email ?? "No email bound"}
            </p>
          </Field>
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          <Field label="Primary Phone" error={errors.phone}>
            {isEditing ? (
              <input
                type="tel"
                value={phone}
                onChange={(e) => {setPhone(e.target.value)}}
                className={inputClass(!!errors.phone)}
              />
            ) : (
              <ReadValue>{myProfile.phone}</ReadValue>
            )}
          </Field>

          <Field label="Alternate Phone" error={errors.alternatePhone}>
            {isEditing ? (
              <input
                type="tel"
                value={alternatePhone}
                onChange={(e) => {setAlternatePhone(e.target.value)}}
                placeholder="Optional"
                className={inputClass(!!errors.alternatePhone)}
              />
            ) : (
              <ReadValue>{myProfile.alternatePhone ?? "Not Added"}</ReadValue>
            )}
          </Field>
        </div>
      </div>

      {/* Professional */}
      <div className="space-y-5">
        <h3 className="text-base font-bold text-slate-800 border-b border-slate-50 pb-3 flex items-center gap-2">
          <Briefcase size={18} className="text-[#ff8f00]" /> Professional
          Experience
        </h3>

        <Field label="Bio / Profile Narrative" error={errors.bio}>
          {isEditing ? (
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => {setBio(e.target.value)}}
              className={inputClass(!!errors.bio)}
            />
          ) : (
            <p className="text-sm font-medium text-slate-600 leading-relaxed bg-slate-50/40 p-3 rounded-xl border border-slate-100 whitespace-pre-wrap">
              {myProfile.bio ?? "No description loaded."}
            </p>
          )}
        </Field>

        <div className="grid sm:grid-cols-2 gap-5">
          <Field label="Experience (Years)" error={errors.experienceYears}>
            {isEditing ? (
              <input
                type="number"
                min={0}
                value={experienceYears}
                onChange={(e) => {setExperienceYears(Number(e.target.value))}}
                className={inputClass(!!errors.experienceYears)}
              />
            ) : (
              <ReadValue>{myProfile.experienceYears} Years</ReadValue>
            )}
          </Field>
        </div>
      </div>
    </div>
  );
};

// small shared helpers
const inputClass = (hasError: boolean) =>
  `w-full text-sm font-medium text-slate-800 bg-slate-50/50 px-3 py-2.5 rounded-xl border focus:outline-none transition-all ${
    hasError
      ? "border-red-300 focus:border-red-500 focus:ring-red-500"
      : "border-slate-200 focus:border-[#ff8f00]"
  }`;

const ReadValue = ({ children }: { children: React.ReactNode }) => (
  <p className="text-sm font-semibold text-slate-800 bg-slate-50/40 px-3 py-2.5 rounded-xl border border-slate-100">
    {children}
  </p>
);

const Field = ({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) => (
  <div className="space-y-1.5">
    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
      {label}
    </label>
    {children}
    {error!==undefined && (
      <p className="text-red-500 text-xs font-medium flex items-center gap-1 mt-1">
        <AlertCircle size={12} /> {error}
      </p>
    )}
  </div>
);

export default PersonalDetailsCard;
