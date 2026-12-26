import { createFileRoute, Link,useLocation } from "@tanstack/react-router";
import { useState } from "react";
import { ShieldCheck, Briefcase, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { BrandLogo } from "@shared/components/brand/brand-logo";
import { PasswordInput } from "@shared/components/ui/password-input";
import { authClient } from "@shared/lib/auth-client";

export const Route = createFileRoute("/_auth/signup")({
  component: Signup,
});

const SignUpSchema = z
  .object({
    name: z.string().min(1).max(255),
    email: z.email(),
    password: z.string().min(8),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

const defaultValues: z.input<typeof SignUpSchema> = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
};

function Signup() {
  const navigate = Route.useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState(defaultValues);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const { [name]: _removedField, ...newErrors } = prev;
        return newErrors;
      });
    }
  };

  // eslint-disable-next-line typescript/no-deprecated
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const result = SignUpSchema.safeParse(formData);
    if (!result.success) {
      const formattedErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        // Path array se field ka naam nikalne ke liye
        const fieldName = String(issue.path[0]);
        formattedErrors[fieldName] = issue.message;
      };
      setErrors(formattedErrors);
      return;
    }
    await authClient.signUp.email(
      {
        name: formData.name,
        email: formData.email,
        password: formData.password,
      },
      {
        onSuccess: async () => {
          setErrors({});
          await navigate({ to: "/login", search: { redirect: location.href } });
          toast.success("Account created successfully!");
        },
        onError: (error) => {
          toast.error(error.error.message || error.error.statusText);
        },
      },
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 sm:p-6 md:p-10">
      <div className="w-full max-w-6xl md:bg-white rounded-3xl md:shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-2 min-h-162.5 md:border border-slate-100">
        {/* LEFT SIDE: Hero Section / Branding Area */}
        <div className="relative bg-linear-to-br from-[#2B49F8] via-[#213CE0] to-[#162B9E] p-8 md:p-12 text-white hidden md:flex flex-col justify-between overflow-hidden">
          {/* Decorative Circles */}
          <div className="absolute -top-10 -left-10 w-40 h-40 bg-white/10 rounded-full blur-xl" />
          <div className="absolute -bottom-20 -right-20 w-60 h-60 bg-[#FC7A1B]/25 rounded-full blur-2xl" />

          {/* Logo */}
          <div className="relative z-10">
            <div className="inline-flex rounded-2xl bg-white px-4 py-2.5 shadow-lg shadow-blue-950/25">
              <BrandLogo height={30} className="block" />
            </div>
          </div>

          {/* Hero Content */}
          <div className="relative z-10 my-auto py-8">
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight mb-4">
              Join Us Today & <br />
              <span className="text-[#FFD2AD]">Simplify Your Life.</span>
            </h1>
            <p className="text-blue-50/90 text-sm md:text-base max-w-sm mb-8">
              Create an account to book top-rated professionals for all your
              home repair and custom setup needs.
            </p>

            {/* Features */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 bg-white/10 p-3 rounded-2xl backdrop-blur-sm border border-white/15">
                <ShieldCheck className="w-5 h-5 text-[#FC7A1B]" />
                <span className="text-sm font-medium">
                  Safe & Encrypted Registrations
                </span>
              </div>
              <div className="flex items-center gap-3 bg-white/10 p-3 rounded-2xl backdrop-blur-sm border border-white/15">
                <Briefcase className="w-5 h-5 text-[#FC7A1B]" />
                <span className="text-sm font-medium">
                  Access to 50+ Verified Services
                </span>
              </div>
            </div>
          </div>

          <div className="relative z-10 text-xs text-blue-100/75">
            © 2026 OdyNow. All rights reserved.
          </div>
        </div>

        {/* RIGHT SIDE: Dynamic Register Form */}
        <div className="p-6 sm:p-8 md:p-12 flex flex-col justify-center h-full w-full overflow-y-auto">
          <div className="max-w-md w-full mx-auto py-2">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
              Create Account
            </h2>
            <p className="text-slate-500 text-sm mt-2">
              Already have an account?{" "}
              <Link
                to="/login"
                search={{ redirect: location.href }}
                className="font-semibold text-[#2B49F8] hover:text-[#1E37D4] transition-colors inline-flex items-center gap-0.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Sign in instead
              </Link>
            </p>

            {/* FORM */}
            <form
              className="mt-6 space-y-4"
              onSubmit={(e) => {
                void handleSubmit(e);
              }}
            >
              {/* Name */}
              <div>
                <label
                  htmlFor="name"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1"
                >
                  Full Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="John Doe"
                  className={`w-full px-4 py-2.5 border rounded-xl bg-slate-50/50 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#2B49F8] focus:bg-white transition-all text-sm ${
                    errors.name ? "border-red-500" : "border-slate-200"
                  }`}
                />
                {errors.name && (
                  <p className="text-xs text-red-500 mt-1 font-medium">
                    {errors.name}
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1"
                >
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="john@example.com"
                  className={`w-full px-4 py-2.5 border rounded-xl bg-slate-50/50 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#2B49F8] focus:bg-white transition-all text-sm ${
                    errors.email ? "border-red-500" : "border-slate-200"
                  }`}
                />
                {errors.email && (
                  <p className="text-xs text-red-500 mt-1 font-medium">
                    {errors.email}
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1"
                >
                  Password
                </label>
                <PasswordInput
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="••••••••"
                  className={`w-full px-4 py-2.5 border rounded-xl bg-slate-50/50 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#2B49F8] focus:bg-white transition-all text-sm ${
                    errors.password ? "border-red-500" : "border-slate-200"
                  }`}
                />
                {errors.password && (
                  <p className="text-xs text-red-500 mt-1 font-medium">
                    {errors.password}
                  </p>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1"
                >
                  Confirm Password
                </label>
                <PasswordInput
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  placeholder="••••••••"
                  className={`w-full px-4 py-2.5 border rounded-xl bg-slate-50/50 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#2B49F8] focus:bg-white transition-all text-sm ${
                    errors.confirmPassword
                      ? "border-red-500"
                      : "border-slate-200"
                  }`}
                />
                {errors.confirmPassword && (
                  <p className="text-xs text-red-500 mt-1 font-medium">
                    {errors.confirmPassword}
                  </p>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full mt-2 py-3 px-4 rounded-xl shadow-md shadow-blue-600/20 text-sm font-bold text-white bg-linear-to-r from-[#2B49F8] to-[#1E37D4] hover:from-[#233FE0] hover:to-[#182EB8] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#2B49F8] transition-all transform active:scale-[0.98] cursor-pointer"
              >
                Register
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
