import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, MailCheck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { authClient } from "@/lib/auth-client";

export const Route = createFileRoute("/_auth/forgot-password")({
  component: ForgotPassword,
});

const EmailSchema = z.email("Enter a valid email address");

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();

    const parsed = EmailSchema.safeParse(email);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid email");
      return;
    }
    setError(null);
    setLoading(true);

    const { error: apiError } = await authClient.requestPasswordReset({
      email: parsed.data,
      redirectTo: `${window.location.origin}/reset-password`,
    });

    setLoading(false);

    if (apiError) {
      toast.error(apiError.message ?? "Could not send reset link");
      return;
    }
    // Same message whether or not the email exists (server does not reveal it).
    setSent(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-100 p-8 md:p-10">
        {sent ? (
          <div className="text-center">
            <MailCheck className="w-12 h-12 text-orange-600 mx-auto" />
            <h1 className="mt-4 text-2xl font-bold text-slate-900">
              Check your email
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              If an account exists for <strong>{email}</strong>, we sent a link
              to reset your password. It expires in 1 hour.
            </p>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-bold text-slate-900">
              Forgot password?
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Enter your email and we will send you a link to reset it.
            </p>

            <form
              className="mt-8 space-y-5"
              onSubmit={(e) => {
                void submit(e);
              }}
            >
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
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError(null);
                  }}
                  placeholder="name@example.com"
                  className={`w-full px-4 py-3 border rounded-xl bg-slate-50/50 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all text-sm ${
                    error ? "border-red-500" : "border-slate-200"
                  }`}
                />
                {error && (
                  <p className="text-xs text-red-500 mt-1.5 font-medium">
                    {error}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl shadow-md text-sm font-bold text-white bg-linear-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 transition-all active:scale-[0.98] cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? "Sending..." : "Send reset link"}
              </button>
            </form>
          </>
        )}

        <Link
          to="/login"
          className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-orange-600 hover:text-orange-700"
        >
          <ArrowLeft className="w-4 h-4" /> Back to sign in
        </Link>
      </div>
    </div>
  );
}
