import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ShieldCheck, Sparkles, Clock, ArrowRight } from "lucide-react";
import { z } from "zod";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { isValidSignInResponse } from "@/types/auth";
// import type { Role } from "@repo/shared/enums";

const loginSearchSchema = z.object({
  redirect: z.string().optional(),
});

export const Route = createFileRoute("/_auth/login")({
  validateSearch: loginSearchSchema,
  component: Login,
});

const SignInSchema = z.object({
  email: z.email(),
  password: z.string().min(8),
});

const defaultValues: z.input<typeof SignInSchema> = {
  email: "",
  password: "",
};

function Login() {
  const [form, setForm] = useState(defaultValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const navigate = Route.useNavigate();
  const { redirect } = Route.useSearch();

  // eslint-disable-next-line typescript/no-deprecated
  const submitForm = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Zod validation execute karna
    const result = SignInSchema.safeParse(form);

    if (!result.success) {
      const formattedErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const fieldName = String(issue.path[0]);
        formattedErrors[fieldName] = issue.message;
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
          const { role } = data.user;
          if (role === "admin") {
            await navigate({ to: "/admin" });
          } else if (role === "partner") {
            await navigate({ to: "/partner" });
          } else if (redirect !== undefined && redirect !== "") {
            await navigate({ to: redirect });
          } else {
            await navigate({ to: "/" });
          }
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
        // const updatedErrors = { ...prev };
        // delete updatedErrors[key];
        // return updatedErrors;
        const { [key]: _removed, ...updatedErrors } = prev;
        return updatedErrors;
      });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 md:p-10">
      <div className="max-w-6xl w-full md:bg-white rounded-3xl md:shadow-xl overflow-hidden grid md:grid-cols-2 min-h-150 md:border border-slate-100">
        {/* LEFT SIDE: Hero Section / Branding Area */}
        <div className="hidden relative bg-linear-to-br from-orange-600 to-amber-500 p-8 md:p-12 text-white md:flex flex-col justify-between overflow-hidden">
          {/* Background Decorative Circles */}
          <div className="absolute -top-10 -left-10 w-40 h-40 bg-white/10 rounded-full blur-xl" />
          <div className="absolute -bottom-20 -right-20 w-60 h-60 bg-amber-400/20 rounded-full blur-2xl" />

          {/* Top Logo/Brand Name */}
          <div className="relative z-10 flex items-center gap-2">
            <div className="bg-white/20 p-2 rounded-xl backdrop-blur-md">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <span className="font-black text-xl tracking-wide uppercase">
              PremiumServe
            </span>
          </div>

          {/* Hero Main Content */}
          <div className="relative z-10 my-auto py-8">
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight mb-4">
              Your Home Services, <br />
              <span className="text-amber-100">Just a Click Away.</span>
            </h1>
            <p className="text-orange-50/90 text-sm md:text-base max-w-sm mb-8">
              Log in to access certified professionals for custom carpentry,
              quick repairs, and instant home solutions.
            </p>

            {/* Feature Highlights */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 bg-white/10 p-3 rounded-2xl backdrop-blur-sm border border-white/10">
                <ShieldCheck className="w-5 h-5 text-amber-200" />
                <span className="text-sm font-medium">
                  100% Verified Professionals
                </span>
              </div>
              <div className="flex items-center gap-3 bg-white/10 p-3 rounded-2xl backdrop-blur-sm border border-white/10">
                <Clock className="w-5 h-5 text-amber-200" />
                <span className="text-sm font-medium">
                  Instant Booking & 24/7 Support
                </span>
              </div>
            </div>
          </div>

          {/* Footer Note */}
          <div className="relative z-10 text-xs text-orange-100/70">
            © 2026 PremiumServe. All rights reserved.
          </div>
        </div>

        {/* RIGHT SIDE: Clean Login Form */}
        <div className="p-8 md:p-12 flex flex-col justify-center">
          <div className="max-w-md w-full mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
              Welcome Back
            </h2>
            <p className="text-slate-500 text-sm mt-2">
              Don't have an account?{" "}
              <Link
                to="/signup"
                className="font-semibold text-orange-600 hover:text-orange-700 transition-colors inline-flex items-center gap-0.5"
              >
                Create one now <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </p>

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
                  className={`w-full px-4 py-3 border rounded-xl bg-slate-50/50 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all text-sm ${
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
                    className="text-xs font-semibold text-orange-600 hover:text-orange-700 transition-colors"
                  >
                    Forgot password?
                  </Link>
                </div>
                <input
                  id="password"
                  type="password"
                  value={form.password}
                  onChange={(e) => {
                    handleOnChange({ key: "password", value: e.target.value });
                  }}
                  placeholder="••••••••"
                  className={`w-full px-4 py-3 border rounded-xl bg-slate-50/50 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all text-sm ${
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
                className="w-full py-3 px-4 rounded-xl shadow-md text-sm font-bold text-white bg-linear-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 transition-all transform active:scale-[0.98] cursor-pointer"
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
