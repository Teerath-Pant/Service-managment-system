import { authClient } from "@/lib/auth-client";
import { rpc } from "@/lib/rpc";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import type { FormEvent } from "react";
import { z } from "zod";
import { Briefcase, User, Phone, FileText, AlertCircle } from "lucide-react";

const partnerSchema = z.object({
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
  experienceYears: z.number().min(1, "Experience must be at least 1 year"),
});

/* oxlint-disable typescript/only-throw-error */
export const Route = createFileRoute("/_user/become-partner")({
  beforeLoad: async ({ location }) => {
    const session = await authClient.getSession();
    if (!session.data) {
      throw redirect({
        to: "/login",
        search: { redirect: location.href },
      });
    }
    if (session.data.user.role === "partner") {
      throw redirect({ to: "/partner" });
    }
    if (session.data.user.role === "admin") {
      throw redirect({ to: "/admin" });
    }
    return { session: session.data };
  },
  loader: ({ context: { session } }) => session,
  component: CreatePartnerProfile,
});

function CreatePartnerProfile() {
  const queryClient = useQueryClient();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [alternatePhone, setAlternatePhone] = useState("");
  const [bio, setBio] = useState("");
  const [experienceYears, setExperienceYears] = useState<number>(0);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const navigate = useNavigate();

  const createPartnerMutation = useMutation(
    rpc.partners.profile.create.mutationOptions({
      meta: {
        successMessage: "Partner profile created successfully!",
      },

      onSuccess: async () => {
        await queryClient.invalidateQueries({ queryKey: ["session"] });
        await queryClient.invalidateQueries({
          queryKey: rpc.partners.profile.getMy.queryKey(),
        });
        await navigate({ to: "/partner" });
      },
    }),
  );

  // eslint-disable-next-line typescript/no-deprecated
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormErrors({});

    const formData = {
      fullName,
      phone,
      alternatePhone,
      bio,
      experienceYears,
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
      fullName: result.data.fullName,
      phone: result.data.phone,
      alternatePhone: result.data.alternatePhone ?? null,
      bio: result.data.bio ?? null,
      experienceYears: result.data.experienceYears,
    });
  };

  return (
    <div className="min-h-screen bg-slate-50/50 py-12 px-4 sm:px-6 lg:px-8 font-sans flex items-center justify-center">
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
            Fill in your professional details to set up your partner workspace
          </p>
        </div>

        {/* Form Container */}
        <form onSubmit={handleSubmit} className="space-y-5">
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
              ? "Setting up profile..."
              : "Become a Partner"}
          </button>
        </form>
      </div>
    </div>
  );
}
