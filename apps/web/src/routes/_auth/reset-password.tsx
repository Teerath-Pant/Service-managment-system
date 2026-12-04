import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { authClient } from "@/lib/auth-client";

// better-auth redirects here with ?token=... (valid) or ?error=INVALID_TOKEN.
const searchSchema = z.object({
  token: z.string().optional(),
  error: z.string().optional(),
});

export const Route = createFileRoute("/_auth/reset-password")({
  validateSearch: searchSchema,
  component: ResetPassword,
});

const PasswordSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, {
    path: ["confirm"],
    message: "Passwords do not match",
  });

const inputClass = (hasError: boolean) =>
  `w-full px-4 py-3 border rounded-xl bg-slate-50/50 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all text-sm ${
    hasError ? "border-red-500" : "border-slate-200"
  }`;

function ResetPassword() {
  const { token, error: linkError } = Route.useSearch();
  const navigate = Route.useNavigate();

  const [form, setForm] = useState({ password: "", confirm: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const linkInvalid =
    token === undefined || token === "" || linkError !== undefined;

  const submit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (token === undefined) {
      return;
    }

    const parsed = PasswordSchema.safeParse(form);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        next[String(issue.path[0])] = issue.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    setLoading(true);

    const { error } = await authClient.resetPassword({
      newPassword: parsed.data.password,
      token,
    });

    setLoading(false);

    if (error) {
      toast.error(error.message ?? "Could not reset password");
      return;
    }
    toast.success("Password updated. Please sign in.");
    await navigate({ to: "/login" });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-100 p-8 md:p-10">
        {linkInvalid ? (
          <div className="text-center">
            <TriangleAlert className="w-12 h-12 text-red-500 mx-auto" />
            <h1 className="mt-4 text-2xl font-bold text-slate-900">
              Link expired or invalid
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              This password reset link is no longer valid. Please request a new
              one.
            </p>
            <Link
              to="/forgot-password"
              className="mt-6 inline-block py-3 px-6 rounded-xl text-sm font-bold text-white bg-linear-to-r from-orange-500 to-orange-600"
            >
              Request new link
            </Link>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-bold text-slate-900">
              Set a new password
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Choose a password with at least 8 characters.
            </p>

            <form
              className="mt-8 space-y-5"
              onSubmit={(e) => {
                void submit(e);
              }}
            >
              {(
                [
                  ["password", "New Password"],
                  ["confirm", "Confirm Password"],
                ] as const
              ).map(([key, label]) => (
                <div key={key}>
                  <label
                    htmlFor={key}
                    className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2"
                  >
                    {label}
                  </label>
                  <input
                    id={key}
                    type="password"
                    autoComplete="new-password"
                    value={form[key]}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, [key]: e.target.value }));
                      setErrors((prev) => {
                        const { [key]: _removed, ...rest } = prev;
                        return rest;
                      });
                    }}
                    placeholder="••••••••"
                    className={inputClass(Boolean(errors[key]))}
                  />
                  {errors[key] && (
                    <p className="text-xs text-red-500 mt-1.5 font-medium">
                      {errors[key]}
                    </p>
                  )}
                </div>
              ))}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl shadow-md text-sm font-bold text-white bg-linear-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 transition-all active:scale-[0.98] cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? "Updating..." : "Update password"}
              </button>
            </form>

            <Link
              to="/login"
              className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-orange-600 hover:text-orange-700"
            >
              <ArrowLeft className="w-4 h-4" /> Back to sign in
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
