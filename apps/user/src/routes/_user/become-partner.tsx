import { authClient } from "@shared/lib/auth-client";
import { rpc } from "@shared/lib/rpc";
import { useMutation } from "@tanstack/react-query";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@shared/components/ui/alert-dialog";
import { toast } from "sonner";
import { partnerUrl } from "@shared/lib/urls";
import { useState } from "react";
import type { FormEvent } from "react";
import { z } from "zod";
import { Briefcase, User, Phone, FileText, AlertCircle, Mail, Lock, MapPin } from "lucide-react";

const partnerSchema = z
  .object({
  email: z.email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string(),
  fullName: z
    .string()
    .min(3, "Full name must be at least 3 characters long")
    .max(50, "Name is too long"),
  phone: z
    .string()
    .regex(
      /^[6-9]\d{9}$/u,
      "Please enter a valid 10-digit Indian phone number",
    ),
  alternatePhone: z
    .string()
    .regex(/^[6-9]\d{9}$/u, "Please enter a valid 10-digit phone number")
    .optional()
    .or(z.literal("")),
  bio: z
    .string()
    .max(300, "Bio cannot exceed 300 characters")
    .optional()
    .or(z.literal("")),
  experienceYears: z
    .number()
    .int("Enter whole years")
    .min(0, "Experience cannot be negative")
    .max(99, "Enter a valid number of years"),
  // The area the partner works in: it decides which franchise they join.
  postalCode: z
    .string()
    .regex(/^\d{6}$/u, "Enter the 6-digit pincode of your work area"),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

const partnerLoginUrl = `${partnerUrl}/login`;

export const Route = createFileRoute("/_user/become-partner")({
  // Partner accounts are separate from customer accounts: this page is a
  // fresh registration, never an upgrade of a signed-in customer. A signed-in
  // customer is signed out first, then sent back here so the layout reloads
  // its (now empty) session.
  // A signed-in user is asked (in the page) before being signed out.
  beforeLoad: async () => {
    const session = await authClient.getSession();
    return { signedIn: Boolean(session.data) };
  },
  component: CreatePartnerProfile,
});

function SignOutPrompt() {
  const router = useRouter();
  const navigate = Route.useNavigate();
  const [busy, setBusy] = useState(false);

  const cancel = () => {
    if (busy) {
      return;
    }
    void navigate({ to: "/" });
  };

  const confirm = async () => {
    setBusy(true);
    try {
      await authClient.signOut();
      // Re-runs the layout's session check so the navbar shows signed out.
      await router.invalidate();
    } catch {
      setBusy(false);
      toast.error("Could not sign you out. Please try again.");
    }
  };

  return (
    <AlertDialog
      open
      onOpenChange={(open) => {
        if (!open) {
          cancel();
        }
      }}
    >
      <AlertDialogContent className="bg-white rounded-2xl p-6 ring-slate-100 shadow-xl sm:max-w-md">
        <AlertDialogHeader className="sm:place-items-start sm:text-left">
          <div className="mb-1 inline-flex size-11 items-center justify-center rounded-xl bg-orange-50">
            <Briefcase className="text-[#ff8f00]" size={22} />
          </div>
          <AlertDialogTitle className="text-lg font-bold text-slate-900">
            Sign out to become a partner?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-sm text-slate-500">
            You are currently signed in. A partner account is a separate,
            new account, so you will be signed out first and can then register
            as a partner with a different email.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="-mx-6 -mb-6 mt-2 rounded-b-2xl border-slate-100 bg-slate-50/70 px-6 py-4">
          <button
            type="button"
            onClick={cancel}
            disabled={busy}
            className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Stay signed in
          </button>
          <button
            type="button"
            onClick={() => {
              void confirm();
            }}
            disabled={busy}
            className="rounded-xl bg-[#ff8f00] px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-orange-500/10 transition hover:bg-[#e68000] active:scale-[0.98] disabled:opacity-50"
          >
            {busy ? "Signing out..." : "Sign out & continue"}
          </button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function CreatePartnerProfile() {
  const { signedIn } = Route.useRouteContext();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [alternatePhone, setAlternatePhone] = useState("");
  const [bio, setBio] = useState("");
  const [experienceYears, setExperienceYears] = useState<number>(0);
  const [postalCode, setPostalCode] = useState("");
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const createPartnerMutation = useMutation(
    rpc.partners.profile.register.mutationOptions({
      meta: {
        successMessage: "Partner account created. Please sign in.",
      },
      onSuccess: async () => {
        window.location.assign(partnerLoginUrl);
      },
    }),
  );

  // eslint-disable-next-line typescript/no-deprecated
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormErrors({});

    const formData = {
      email,
      password,
      confirmPassword,
      fullName,
      phone,
      alternatePhone,
      bio,
      experienceYears,
      postalCode,
    };

    const result = partnerSchema.safeParse(formData);

    if (!result.success) {
      const errorsObj: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const path = String(issue.path[0]);
        errorsObj[path] = issue.message;
      }
      setFormErrors(errorsObj);
      return;
    }
    createPartnerMutation.mutate({
      email: result.data.email,
      password: result.data.password,
      fullName: result.data.fullName,
      phone: result.data.phone,
      alternatePhone: result.data.alternatePhone ?? null,
      bio: result.data.bio ?? null,
      experienceYears: result.data.experienceYears,
      postalCode: result.data.postalCode,
    });
  };

  return (
    <div className="min-h-screen bg-slate-50/50 py-12 px-4 sm:px-6 lg:px-8 font-sans flex items-center justify-center">
      {signedIn && <SignOutPrompt />}
      <div className="max-w-xl w-full bg-white border border-slate-100 rounded-2xl p-6 md:p-8 shadow-sm relative overflow-hidden">
        {/* Top Decorative Glow */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-orange-50 rounded-full blur-3xl -z-10" />

        {/* Header Section */}
        <div className="text-center sm:text-left mb-8 border-b border-slate-100 pb-5">
          <h1 className="text-2xl font-bold text-slate-900 flex items-center justify-center sm:justify-start gap-2">
            <Briefcase className="text-[#ff8f00]" size={26} />
            Become a Partner
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Create your partner account and add your professional details
          </p>
        </div>

        {/* Form Container */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {(
            [
              ["email", "Email *", "email", email, setEmail, Mail, "you@example.com", "email"],
              ["password", "Password *", "password", password, setPassword, Lock, "At least 8 characters", "new-password"],
              ["confirmPassword", "Confirm Password *", "password", confirmPassword, setConfirmPassword, Lock, "Repeat password", "new-password"],
            ] as const
          ).map(([id, label, type, value, setValue, Icon, placeholder, autoComplete]) => (
            <div key={id} className="space-y-1.5">
              <label
                htmlFor={id}
                className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5"
              >
                <Icon size={14} className="text-slate-400" /> {label}
              </label>
              <input
                id={id}
                type={type}
                autoComplete={autoComplete}
                value={value}
                onChange={(e) => {
                  setValue(e.target.value);
                }}
                className={`w-full text-sm font-medium text-slate-800 bg-slate-50/50 px-3 py-2.5 rounded-lg border focus:outline-none transition-all ${
                  formErrors[id]
                    ? "border-red-300 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                    : "border-slate-200 focus:border-[#ff8f00] focus:ring-1 focus:ring-[#ff8f00]"
                }`}
                placeholder={placeholder}
              />
              {formErrors[id] && (
                <p className="text-red-500 text-xs font-medium flex items-center gap-1 mt-1">
                  <AlertCircle size={12} /> {formErrors[id]}
                </p>
              )}
            </div>
          ))}

          {/* Full Name */}
          <div className="space-y-1.5">
            <label
              htmlFor="fullName"
              className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5"
            >
              <User size={14} className="text-slate-400" /> Full Name *
            </label>
            <input
              id="fullName"
              type="text"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
              }}
              className={`w-full text-sm font-medium text-slate-800 bg-slate-50/50 px-3 py-2.5 rounded-lg border focus:outline-none transition-all ${
                formErrors.fullName
                  ? "border-red-300 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                  : "border-slate-200 focus:border-[#ff8f00] focus:ring-1 focus:ring-[#ff8f00]"
              }`}
              placeholder="John Doe"
            />
            {formErrors.fullName && (
              <p className="text-red-500 text-xs font-medium flex items-center gap-1 mt-1">
                <AlertCircle size={12} /> {formErrors.fullName}
              </p>
            )}
          </div>

          {/* Grid for Phones */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Phone */}
            <div className="space-y-1.5">
              <label
                htmlFor="phone"
                className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5"
              >
                <Phone size={14} className="text-slate-400" /> Phone Number *
              </label>
              <input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                }}
                className={`w-full text-sm font-medium text-slate-800 bg-slate-50/50 px-3 py-2.5 rounded-lg border focus:outline-none transition-all ${
                  formErrors.phone
                    ? "border-red-300 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                    : "border-slate-200 focus:border-[#ff8f00] focus:ring-1 focus:ring-[#ff8f00]"
                }`}
                placeholder="9876543210"
              />
              {formErrors.phone && (
                <p className="text-red-500 text-xs font-medium flex items-center gap-1 mt-1">
                  <AlertCircle size={12} /> {formErrors.phone}
                </p>
              )}
            </div>

            {/* Alternate Phone */}
            <div className="space-y-1.5">
              <label
                htmlFor="alternatePhone"
                className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5"
              >
                <Phone size={14} className="text-slate-400" /> Alternate Phone
              </label>
              <input
                id="alternatePhone"
                type="tel"
                value={alternatePhone}
                onChange={(e) => {
                  setAlternatePhone(e.target.value);
                }}
                className={`w-full text-sm font-medium text-slate-800 bg-slate-50/50 px-3 py-2.5 rounded-lg border focus:outline-none transition-all ${
                  formErrors.alternatePhone
                    ? "border-red-300 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                    : "border-slate-200 focus:border-[#ff8f00] focus:ring-1 focus:ring-[#ff8f00]"
                }`}
                placeholder="Optional"
              />
              {formErrors.alternatePhone && (
                <p className="text-red-500 text-xs font-medium flex items-center gap-1 mt-1">
                  <AlertCircle size={12} /> {formErrors.alternatePhone}
                </p>
              )}
            </div>
          </div>

          {/* Experience Years */}
          <div className="space-y-1.5">
            <label
              htmlFor="experience"
              className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5"
            >
              <Briefcase size={14} className="text-slate-400" /> Experience
              (Years) *
            </label>
            <input
              id="experience"
              type="number"
              min={0}
              value={experienceYears}
              onChange={(e) => {
                setExperienceYears(Number(e.target.value));
              }}
              className={`w-full text-sm font-medium text-slate-800 bg-slate-50/50 px-3 py-2.5 rounded-lg border focus:outline-none transition-all ${
                formErrors.experienceYears
                  ? "border-red-300 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                  : "border-slate-200 focus:border-[#ff8f00] focus:ring-1 focus:ring-[#ff8f00]"
              }`}
            />
            {formErrors.experienceYears && (
              <p className="text-red-500 text-xs font-medium flex items-center gap-1 mt-1">
                <AlertCircle size={12} /> {formErrors.experienceYears}
              </p>
            )}
          </div>

          {/* Work area pincode: picks the franchise the partner joins */}
          <div className="space-y-1.5">
            <label
              htmlFor="postalCode"
              className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5"
            >
              <MapPin size={14} className="text-slate-400" /> Work Area Pincode *
            </label>
            <input
              id="postalCode"
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="6-digit pincode"
              autoComplete="postal-code"
              value={postalCode}
              onChange={(e) => {
                setPostalCode(e.target.value.replace(/\D/gu, "").slice(0, 6));
              }}
              className={`w-full text-sm font-medium text-slate-800 bg-slate-50/50 px-3 py-2.5 rounded-lg border focus:outline-none transition-all ${
                formErrors.postalCode
                  ? "border-red-300 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                  : "border-slate-200 focus:border-[#ff8f00] focus:ring-1 focus:ring-[#ff8f00]"
              }`}
            />
            <p className="text-xs text-slate-400">
              The pincode where you will take jobs. It decides which franchise you join.
            </p>
            {formErrors.postalCode && (
              <p className="text-red-500 text-xs font-medium flex items-center gap-1 mt-1">
                <AlertCircle size={12} /> {formErrors.postalCode}
              </p>
            )}
          </div>

          {/* Bio */}
          <div className="space-y-1.5">
            <label
              htmlFor="bio"
              className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5"
            >
              <FileText size={14} className="text-slate-400" /> Professional Bio
            </label>
            <textarea
              id="bio"
              rows={3}
              value={bio}
              onChange={(e) => {
                setBio(e.target.value);
              }}
              className={`w-full text-sm font-medium text-slate-800 bg-slate-50/50 px-3 py-2.5 rounded-lg border focus:outline-none transition-all ${
                formErrors.bio
                  ? "border-red-300 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                  : "border-slate-200 focus:border-[#ff8f00] focus:ring-1 focus:ring-[#ff8f00]"
              }`}
              placeholder="Tell us about your services, skills, or background..."
            />
            {formErrors.bio && (
              <p className="text-red-500 text-xs font-medium flex items-center gap-1 mt-1">
                <AlertCircle size={12} /> {formErrors.bio}
              </p>
            )}
          </div>

          {/* Global/Mutation Error Display */}
          {createPartnerMutation.isError && (
            <div className="bg-red-50 border border-red-100 p-3 rounded-xl flex items-start gap-2.5 text-red-700 text-sm font-medium">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <p>
                {createPartnerMutation.error.message || "Something went wrong!"}
              </p>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={createPartnerMutation.isPending}
            className="w-full bg-[#ff8f00] hover:bg-[#e68000] text-white font-semibold py-3 rounded-xl transition-all duration-200 shadow-md shadow-orange-500/10 hover:shadow-orange-500/20 active:scale-[0.98] text-sm disabled:opacity-50 disabled:pointer-events-none mt-2 flex items-center justify-center"
          >
            {createPartnerMutation.isPending
              ? "Creating account..."
              : "Register as Partner"}
          </button>
          <p className="text-center text-sm text-slate-500">
            Already registered?{" "}
            <a
              href={partnerLoginUrl}
              className="font-semibold text-[#b85f00] underline"
            >
              Sign in
            </a>
          </p>
        </form>
      </div>
    </div>
  );
}
