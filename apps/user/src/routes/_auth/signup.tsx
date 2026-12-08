import { createFileRoute, Link,useLocation } from "@tanstack/react-router";
import { useState } from "react";
import { ShieldCheck, Sparkles, Briefcase, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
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
      // setErrors((prev) => {
      //   const newErrors = { ...prev };
      //   delete newErrors[name];
      //   return newErrors;
      // });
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
        <div className="relative bg-linear-to-br from-orange-600 to-amber-500 p-8 md:p-12 text-white hidden md:flex flex-col justify-between overflow-hidden">
          {/* Decorative Circles */}
          <div className="absolute -top-10 -left-10 w-40 h-40 bg-white/10 rounded-full blur-xl" />
          <div className="absolute -bottom-20 -right-20 w-60 h-60 bg-amber-400/20 rounded-full blur-2xl" />

          {/* Logo */}
          <div className="relative z-10 flex items-center gap-2">
            <div className="bg-white/20 p-2 rounded-xl backdrop-blur-md">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <span className="font-black text-xl tracking-wide uppercase">
              PremiumServe
            </span>
          </div>

          {/* Hero Content */}
          <div className="relative z-10 my-auto py-8">
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight mb-4">
              Join Us Today & <br />
              <span className="text-amber-100">Simplify Your Life.</span>
            </h1>
            <p className="text-orange-50/90 text-sm md:text-base max-w-sm mb-8">
              Create an account to book top-rated professionals for all your
              home repair and custom setup needs.
            </p>

            {/* Features */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 bg-white/10 p-3 rounded-2xl backdrop-blur-sm border border-white/10">
                <ShieldCheck className="w-5 h-5 text-amber-200" />
                <span className="text-sm font-medium">
                  Safe & Encrypted Registrations
                </span>
              </div>
              <div className="flex items-center gap-3 bg-white/10 p-3 rounded-2xl backdrop-blur-sm border border-white/10">
                <Briefcase className="w-5 h-5 text-amber-200" />
                <span className="text-sm font-medium">
                  Access to 50+ Verified Services
                </span>
              </div>
            </div>
          </div>

          <div className="relative z-10 text-xs text-orange-100/70">
            © 2026 PremiumServe. All rights reserved.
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
                className="font-semibold text-orange-600 hover:text-orange-700 transition-colors inline-flex items-center gap-0.5"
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
                  className={`w-full px-4 py-2.5 border rounded-xl bg-slate-50/50 text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all text-sm ${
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
                  className={`w-full px-4 py-2.5 border rounded-xl bg-slate-50/50 text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all text-sm ${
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
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="••••••••"
                  className={`w-full px-4 py-2.5 border rounded-xl bg-slate-50/50 text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all text-sm ${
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
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  placeholder="••••••••"
                  className={`w-full px-4 py-2.5 border rounded-xl bg-slate-50/50 text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all text-sm ${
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
                className="w-full mt-2 py-3 px-4 rounded-xl shadow-md text-sm font-bold text-white bg-linear-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 transition-all transform active:scale-[0.98] cursor-pointer"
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
