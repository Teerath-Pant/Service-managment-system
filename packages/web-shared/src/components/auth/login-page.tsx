import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowLeft,
  Briefcase,
  Building2,
  Clock,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { z } from "zod";
import { SUPPORT_HOURS } from "@repo/shared/service-area";
import { toast } from "sonner";
import { BrandLogo } from "@shared/components/brand/brand-logo";
import { PasswordInput } from "@shared/components/ui/password-input";
import { authClient } from "@shared/lib/auth-client";
import { isValidSignInResponse } from "@shared/types/auth";

// Messages are written for the person typing: an empty box says it is required, not "invalid".
const SignInSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .pipe(z.email("Enter a valid email address")),
  password: z
    .string()
    .min(1, "Password is required")
    .min(8, "Password must be at least 8 characters"),
});

type Audience = "customer" | "partner" | "admin";

// What the orange panel says. Each app shows its own, so a partner never reads the customer pitch.
const AUDIENCE_COPY: Record<
  Audience,
  {
    title: [string, string];
    body: string;
    features: { icon: LucideIcon; text: string }[];
  }
> = {
  customer: {
    title: ["Your Home Services,", "Just a Click Away."],
    body: "Log in to book verified professionals for AC repair, plumbing, electrical work, cleaning and more.",
    features: [
      { icon: ShieldCheck, text: "100% Verified Professionals" },
      { icon: Clock, text: `Instant Booking & Support ${SUPPORT_HOURS}` },
    ],
  },
  partner: {
    title: ["Your Jobs,", "All in One Place."],
    body: "Log in to see the jobs assigned to you, update their status and track your earnings.",
    features: [
      { icon: Briefcase, text: "Jobs assigned to you, with the address" },
      { icon: Wallet, text: "Your earnings and payouts, clearly" },
    ],
  },
  admin: {
    title: ["Run OdyNow,", "From One Place."],
    body: "Log in to manage bookings, partners, franchises, the catalog and payouts.",
    features: [
      { icon: Briefcase, text: "Bookings and partner assignment" },
      { icon: Building2, text: "Franchises, pricing and payouts" },
    ],
  },
};

const defaultValues: z.input<typeof SignInSchema> = {
  email: "",
  password: "",
};

type Props = {
  // Page to return to after signing in.
  redirect?: string;
  // Where to go when there is no `redirect`. Defaults to "/".
  defaultRedirect?: string;
  // Extra line under the heading, e.g. the sign-up link (customer app only).
  prompt?: React.ReactNode;
  // Whose login this is: picks the text on the orange panel. Defaults to the customer one.
  audience?: Audience;
  // Where the logo and the "Back to home" link go. Only the customer app has a public home.
  homeTo?: string;
};

export default function LoginPage({
  redirect,
  defaultRedirect = "/",
  prompt,
  audience = "customer",
  homeTo,
}: Props) {
  const copy = AUDIENCE_COPY[audience];
  const [form, setForm] = useState(defaultValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const navigate = useNavigate();

  // eslint-disable-next-line typescript/no-deprecated
  const submitForm = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Zod validation execute karna
    const result = SignInSchema.safeParse(form);

    if (!result.success) {
      const formattedErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const fieldName = String(issue.path[0]);
        formattedErrors[fieldName] ??= issue.message;
      }
      setErrors(formattedErrors);
      return;
    }

    await authClient.signIn.email(
      { email: form.email, password: form.password },
      {
        onSuccess: async ({ data }) => {
          setErrors({});
          if (!isValidSignInResponse(data)) {
            toast.error("Unexpected response from server");
            return;
          }
          await navigate({
            to:
              redirect === undefined || redirect === ""
                ? defaultRedirect
                : redirect,
          });
          toast.success("Account signed in successfully!");
        },

        onError: (error) => {
          toast.error(error.error.message || error.error.statusText);
        },
      },
    );
  };

  // eslint-disable-next-line typescript/no-deprecated
  const handleSubmit: React.FormEventHandler<HTMLFormElement> = (e) => {
    void submitForm(e);
  };

  const handleOnChange = ({
    key,
    value,
  }: {
    key: keyof typeof form;
    value: string;
  }) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
    if (errors[key]) {
      setErrors((prev) => {
        const { [key]: _removed, ...updatedErrors } = prev;
        return updatedErrors;
      });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 md:p-10">
      <div className="max-w-6xl w-full md:bg-white rounded-3xl md:shadow-xl overflow-hidden grid md:grid-cols-2 min-h-150 md:border border-slate-100">
        {/* LEFT SIDE: Hero Section / Branding Area */}
        <div className="hidden relative bg-linear-to-br from-[#2B49F8] via-[#213CE0] to-[#162B9E] p-8 md:p-12 text-white md:flex flex-col justify-between overflow-hidden">
          {/* Background Decorative Circles */}
          <div className="absolute -top-10 -left-10 w-40 h-40 bg-white/10 rounded-full blur-xl" />
          <div className="absolute -bottom-20 -right-20 w-60 h-60 bg-[#FC7A1B]/25 rounded-full blur-2xl" />

          {/* Top Logo/Brand Name */}
          <div className="relative z-10">
            <div className="inline-flex rounded-2xl bg-white px-4 py-2.5 shadow-lg shadow-blue-950/25">
              {homeTo === undefined ? (
                <BrandLogo height={30} className="block" />
              ) : (
                <Link to={homeTo} aria-label="OdyNow home">
                  <BrandLogo height={30} className="block" />
                </Link>
              )}
            </div>
          </div>

          {/* Hero Main Content */}
          <div className="relative z-10 my-auto py-8">
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight mb-4">
              {copy.title[0]} <br />
              <span className="text-[#FFD2AD]">{copy.title[1]}</span>
            </h1>
            <p className="text-blue-50/90 text-sm md:text-base max-w-sm mb-8">
              {copy.body}
            </p>

            {/* Feature Highlights */}
            <div className="space-y-4">
              {copy.features.map(({ icon: Icon, text }) => (
                <div
                  key={text}
                  className="flex items-center gap-3 bg-white/10 p-3 rounded-2xl backdrop-blur-sm border border-white/15"
                >
                  <Icon className="w-5 h-5 text-[#FC7A1B]" />
                  <span className="text-sm font-medium">{text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Footer Note */}
          <div className="relative z-10 text-xs text-blue-100/75">
            © 2026 OdyNow. All rights reserved.
          </div>
        </div>

        {/* RIGHT SIDE: Clean Login Form */}
        <div className="p-8 md:p-12 flex flex-col justify-center">
          <div className="max-w-md w-full mx-auto">
            <div className="mb-8 flex items-center justify-between md:hidden">
              {homeTo === undefined ? (
                <BrandLogo height={28} className="block" />
              ) : (
                <Link to={homeTo} aria-label="OdyNow home">
                  <BrandLogo height={28} className="block" />
                </Link>
              )}
            </div>
            {homeTo !== undefined && (
              <Link
                to={homeTo}
                className="mb-4 inline-flex items-center gap-1 text-xs font-semibold text-slate-500 transition-colors hover:text-[#2B49F8]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to home
              </Link>
            )}
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
              Welcome Back
            </h2>
            {prompt}

            {/* Form */}
            <form
              className="mt-8 space-y-5"
              onSubmit={handleSubmit}
              // onSubmit={(e) => {
              //   void handleSubmit(e);
              // }}
            >
              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2"
                >
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={(e) => {
                    handleOnChange({ key: "email", value: e.target.value });
                  }}
                  placeholder="name@example.com"
                  className={`w-full px-4 py-3 border rounded-xl bg-slate-50/50 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2B49F8] focus:bg-white transition-all text-sm ${
                    errors.email ? "border-red-500" : "border-slate-200"
                  }`}
                />
                {errors.email && (
                  <p className="text-xs text-red-500 mt-1.5 font-medium">
                    {errors.email}
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label
                    htmlFor="password"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-600"
                  >
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-xs font-semibold text-[#2B49F8] hover:text-[#1E37D4] transition-colors"
                  >
                    Forgot password?
                  </Link>
                </div>
                <PasswordInput
                  id="password"
                  value={form.password}
                  onChange={(e) => {
                    handleOnChange({ key: "password", value: e.target.value });
                  }}
                  placeholder="••••••••"
                  className={`w-full px-4 py-3 border rounded-xl bg-slate-50/50 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2B49F8] focus:bg-white transition-all text-sm ${
                    errors.password ? "border-red-500" : "border-slate-200"
                  }`}
                />
                {errors.password && (
                  <p className="text-xs text-red-500 mt-1.5 font-medium">
                    {errors.password}
                  </p>
                )}
              </div>

              {/* Sign In Button */}
              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl shadow-md shadow-blue-600/20 text-sm font-bold text-white bg-linear-to-r from-[#2B49F8] to-[#1E37D4] hover:from-[#233FE0] hover:to-[#182EB8] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#2B49F8] transition-all transform active:scale-[0.98] cursor-pointer"
              >
                Sign In
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
