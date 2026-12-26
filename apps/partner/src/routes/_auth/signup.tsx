import { useMutation } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Briefcase, ShieldCheck, Wallet } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { BrandLogo } from "@shared/components/brand/brand-logo";
import { PasswordInput } from "@shared/components/ui/password-input";
import { authClient } from "@shared/lib/auth-client";
import { rpc } from "@shared/lib/rpc";

export const Route = createFileRoute("/_auth/signup")({
  component: PartnerSignup,
});

const SignupSchema = z
  .object({
    fullName: z.string().trim().min(2, "Enter your full name").max(255),
    phone: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
    email: z.email("Enter a valid email"),
    experienceYears: z.string().regex(/^\d{1,2}$/, "Enter years of experience"),
    postalCode: z.string().regex(/^\d{6}$/, "Enter the 6-digit pincode of your work area"),
    bio: z.string().max(300),
    password: z.string().min(8, "At least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type Form = z.input<typeof SignupSchema>;

const defaults: Form = {
  fullName: "",
  phone: "",
  email: "",
  experienceYears: "",
  postalCode: "",
  bio: "",
  password: "",
  confirmPassword: "",
};

const inputCls = (err?: string) =>
  `w-full px-4 py-2.5 border rounded-xl bg-slate-50/50 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#2B49F8] focus:bg-white transition-all text-sm ${
    err ? "border-red-500" : "border-slate-200"
  }`;
const labelCls =
  "block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1";

function PartnerSignup() {
  const navigate = Route.useNavigate();
  const [form, setForm] = useState(defaults);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const register = useMutation(rpc.partners.profile.register.mutationOptions());

  const set = (key: keyof Form, value: string) => {
    setForm((p) => ({ ...p, [key]: value }));
    setErrors((p) => {
      const { [key]: _removed, ...rest } = p;
      return rest;
    });
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = SignupSchema.safeParse(form);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        next[String(issue.path[0])] ??= issue.message;
      }
      setErrors(next);
      return;
    }
    const d = parsed.data;
    try {
      await register.mutateAsync({
        fullName: d.fullName,
        phone: d.phone,
        alternatePhone: null,
        bio: d.bio.trim() === "" ? null : d.bio.trim(),
        experienceYears: Number(d.experienceYears),
        postalCode: d.postalCode,
        email: d.email,
        password: d.password,
      });
      const { error } = await authClient.signIn.email({
        email: d.email,
        password: d.password,
      });
      if (error) {
        toast.success("Account created. Please log in.");
        await navigate({ to: "/login", search: {} });
        return;
      }
      toast.success("Welcome! Complete your KYC to get approved.");
      await navigate({ to: "/" });
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not create your account",
      );
    }
  };

  const field = (
    key: keyof Form,
    label: string,
    { type, ...props }: React.InputHTMLAttributes<HTMLInputElement> = {},
  ) => (
    <div>
      <label htmlFor={key} className={labelCls}>
        {label}
      </label>
      {type === "password" ? (
        <PasswordInput
          id={key}
          value={form[key]}
          onChange={(e) => {
            set(key, e.target.value);
          }}
          className={inputCls(errors[key])}
          {...props}
        />
      ) : (
        <input
          id={key}
          type={type}
          value={form[key]}
          onChange={(e) => {
            set(key, e.target.value);
          }}
          className={inputCls(errors[key])}
          {...props}
        />
      )}
      {errors[key] && (
        <p className="text-xs text-red-500 mt-1 font-medium">{errors[key]}</p>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 sm:p-6 md:p-10">
      <div className="w-full max-w-6xl md:bg-white rounded-3xl md:shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-2 md:border border-slate-100">
        <div className="relative bg-linear-to-br from-[#2B49F8] via-[#213CE0] to-[#162B9E] p-8 md:p-12 text-white hidden md:flex flex-col justify-between overflow-hidden">
          <div className="absolute -top-10 -left-10 w-40 h-40 bg-white/10 rounded-full blur-xl" />
          <div className="absolute -bottom-20 -right-20 w-60 h-60 bg-[#FC7A1B]/25 rounded-full blur-2xl" />
          <div className="relative z-10 flex items-center gap-3">
            <div className="inline-flex rounded-2xl bg-white px-4 py-2.5 shadow-lg shadow-blue-950/25">
              <BrandLogo height={28} className="block" />
            </div>
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-blue-100">
              Partner
            </span>
          </div>
          <div className="relative z-10 my-auto py-8">
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight mb-4">
              Grow your business <br />
              <span className="text-[#FFD2AD]">with OdyNow.</span>
            </h1>
            <p className="text-blue-50/90 text-sm md:text-base max-w-sm mb-8">
              Join as a professional, get jobs near you and earn on your own
              schedule.
            </p>
            <div className="space-y-4">
              {[
                [ShieldCheck, "Every partner is verified before the first job"],
                [Briefcase, "Steady job requests from nearby customers"],
                [Wallet, "Earnings paid out to your bank account"],
              ].map(([Icon, text]) => (
                <div
                  key={text as string}
                  className="flex items-center gap-3 bg-white/10 p-3 rounded-2xl backdrop-blur-sm border border-white/15"
                >
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {(() => {
                    const I = Icon as typeof ShieldCheck;
                    return <I className="w-5 h-5 text-[#FC7A1B]" />;
                  })()}
                  <span className="text-sm font-medium">{text as string}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="relative z-10 text-xs text-blue-100/75">
            © 2026 OdyNow. All rights reserved.
          </div>
        </div>

        <div className="p-6 sm:p-8 md:p-12 flex flex-col justify-center w-full">
          <div className="max-w-md w-full mx-auto py-2">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
              Join as a Partner
            </h2>
            <p className="text-slate-500 text-sm mt-2">
              Already a partner?{" "}
              <Link
                to="/login"
                search={{}}
                className="font-semibold text-[#2B49F8] hover:text-[#1E37D4]"
              >
                Sign in
              </Link>
            </p>

            <form
              className="mt-6 space-y-4"
              onSubmit={(e) => {
                void submit(e);
              }}
            >
              {field("fullName", "Full Name", {
                placeholder: "As on your ID",
                autoComplete: "name",
              })}
              {field("phone", "Mobile Number", {
                placeholder: "9876543210",
                inputMode: "numeric",
                maxLength: 10,
                autoComplete: "tel",
              })}
              {field("email", "Email", {
                type: "email",
                placeholder: "you@example.com",
                autoComplete: "email",
              })}
              {field("experienceYears", "Years of Experience", {
                placeholder: "0",
                inputMode: "numeric",
                maxLength: 2,
              })}
              {field("postalCode", "Work Area Pincode", {
                placeholder: "6-digit pincode",
                inputMode: "numeric",
                maxLength: 6,
                autoComplete: "postal-code",
              })}
              <p className="-mt-2 text-xs text-slate-500">
                The pincode where you will take jobs. It decides which franchise you join.
              </p>
              <div>
                <label htmlFor="bio" className={labelCls}>
                  About you (optional)
                </label>
                <textarea
                  id="bio"
                  rows={3}
                  maxLength={300}
                  value={form.bio}
                  onChange={(e) => {
                    set("bio", e.target.value);
                  }}
                  placeholder="What you do best"
                  className={inputCls(errors.bio)}
                />
              </div>
              {field("password", "Password", {
                type: "password",
                placeholder: "At least 8 characters",
                autoComplete: "new-password",
              })}
              {field("confirmPassword", "Confirm Password", {
                type: "password",
                placeholder: "••••••••",
                autoComplete: "new-password",
              })}

              <button
                type="submit"
                disabled={register.isPending}
                className="w-full mt-2 py-3 px-4 rounded-xl shadow-md shadow-blue-600/20 text-sm font-bold text-white bg-linear-to-r from-[#2B49F8] to-[#1E37D4] hover:from-[#233FE0] hover:to-[#182EB8] disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#2B49F8] transition-all active:scale-[0.98] cursor-pointer"
              >
                {register.isPending ? "Creating account..." : "Create partner account"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
