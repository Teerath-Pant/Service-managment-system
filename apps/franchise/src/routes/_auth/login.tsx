import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { BrandLogo } from "@shared/components/brand/brand-logo";
import { PasswordInput } from "@shared/components/ui/password-input";
import { Clock, ShieldCheck } from "lucide-react";
import { useState } from "react";
import type { SyntheticEvent } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { signInFranchise } from "@/lib/franchise-auth";
import { franchiseLoginSchema } from "@/schema/auth.schema";

export const Route = createFileRoute("/_auth/login")({
  validateSearch: z.object({ redirect: z.string().optional() }),
  component: FranchiseLoginPage,
});

function FranchiseLoginPage() {
  const { redirect: redirectTo } = Route.useSearch();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = franchiseLoginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0]);
        nextErrors[key] ??= issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await signInFranchise(parsed.data);
      toast.success("Signed in to Franchise Portal");
      const target =
        redirectTo !== undefined && redirectTo !== "" ? redirectTo : "/";
      await navigate({ to: target });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Invalid login credentials",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4 md:p-10">
      <div className="grid min-h-150 w-full max-w-6xl overflow-hidden rounded-3xl border border-slate-100 md:grid-cols-2 md:bg-white md:shadow-xl">
        {/* Left Branding Hero */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-linear-to-br from-[#2B49F8] via-[#213CE0] to-[#162B9E] p-8 text-white md:flex md:p-12">
          <div className="absolute -top-10 -left-10 h-40 w-40 rounded-full bg-white/10 blur-xl" />
          <div className="absolute -right-20 -bottom-20 h-60 w-60 rounded-full bg-[#FC7A1B]/25 blur-2xl" />

          <div className="relative z-10 flex items-center gap-3">
            <div className="inline-flex rounded-2xl bg-white px-4 py-2.5 shadow-lg shadow-blue-950/25">
              <BrandLogo height={28} className="block" />
            </div>
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-blue-100">
              Franchise Portal
            </span>
          </div>

          <div className="relative z-10 my-auto py-8">
            <h1 className="mb-4 text-3xl font-extrabold leading-tight tracking-tight md:text-4xl">
              Manage Your Territory, <br />
              <span className="text-[#FFD2AD]">Partners &amp; Bookings.</span>
            </h1>
            <p className="mb-8 max-w-sm text-sm text-blue-50/90 md:text-base">
              Centralized franchise workspace for partner onboarding, service
              listings, booking dispatch, and commission tracking.
            </p>

            <div className="space-y-3.5">
              <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-3 backdrop-blur-xs">
                <ShieldCheck className="h-5 w-5 text-[#FC7A1B]" />
                <span className="text-sm font-medium">
                  Dedicated Territory Operations &amp; KYC Verification
                </span>
              </div>
              <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-3 backdrop-blur-xs">
                <Clock className="h-5 w-5 text-[#FC7A1B]" />
                <span className="text-sm font-medium">
                  Real-Time Dispatch, Payouts &amp; Performance Analytics
                </span>
              </div>
            </div>
          </div>

          <div className="relative z-10 text-xs text-blue-100/75">
            © 2026 OdyNow Franchise. All rights reserved.
          </div>
        </div>

        {/* Right Login Form */}
        <div className="flex flex-col justify-center bg-white p-8 md:p-12">
          <div className="mx-auto w-full max-w-md">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 md:text-3xl">
              Franchise Sign In
            </h2>
            <p className="mt-1.5 text-sm font-medium text-slate-500">
              Sign in with the franchise owner email and password created by your
              platform administrator.
            </p>

            <form
              className="mt-7 space-y-5"
              onSubmit={(e) => {
                void handleSubmit(e);
              }}
            >
              <div>
                <label
                  htmlFor="franchise-email"
                  className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-600"
                >
                  Email Address
                </label>
                <input
                  id="franchise-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) {
                      setErrors((prev) => {
                        const { email: _removed, ...rest } = prev;
                        return rest;
                      });
                    }
                  }}
                  placeholder="operator@franchise.com"
                  className={`w-full rounded-xl border bg-slate-50/60 px-4 py-3 text-sm text-slate-800 placeholder-slate-400 transition-all focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2B49F8] ${
                    errors.email ? "border-red-500" : "border-slate-200"
                  }`}
                />
                {errors.email !== undefined && (
                  <p className="mt-1.5 text-xs font-medium text-red-500">
                    {errors.email}
                  </p>
                )}
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="franchise-password"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-600"
                  >
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-xs font-semibold text-[#2B49F8] transition-colors hover:text-[#1E37D4]"
                  >
                    Forgot password?
                  </Link>
                </div>
                <PasswordInput
                  id="franchise-password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) {
                      setErrors((prev) => {
                        const { password: _removed, ...rest } = prev;
                        return rest;
                      });
                    }
                  }}
                  placeholder="••••••••"
                  className={`w-full rounded-xl border bg-slate-50/60 px-4 py-3 text-sm text-slate-800 placeholder-slate-400 transition-all focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2B49F8] ${
                    errors.password ? "border-red-500" : "border-slate-200"
                  }`}
                />
                {errors.password !== undefined && (
                  <p className="mt-1.5 text-xs font-medium text-red-500">
                    {errors.password}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full cursor-pointer rounded-xl bg-linear-to-r from-[#2B49F8] to-[#1E37D4] px-4 py-3 text-sm font-bold text-white shadow-md shadow-blue-600/20 transition-all hover:from-[#233FE0] hover:to-[#182EB8] focus:outline-none focus:ring-2 focus:ring-[#2B49F8] focus:ring-offset-2 active:scale-[0.98] disabled:opacity-60"
              >
                {submitting ? "Signing In…" : "Sign In to Franchise Panel"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
