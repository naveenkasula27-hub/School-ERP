"use client";

import { useActionState } from "react";
import Link from "next/link";
import { requestPasswordReset } from "./actions";
import { Mail, ArrowLeft, KeyRound } from "lucide-react";

export default function ForgotPasswordPage() {
  const [state, formAction, pending] = useActionState(requestPasswordReset, undefined);

  return (
    <div className="flex min-h-screen items-center justify-center bg-blue-50 px-4 font-[Poppins,sans-serif]">
      <div className="w-full max-w-sm overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="bg-slate-50 px-8 pt-8 pb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#0b2545] text-white">
            <KeyRound size={24} />
          </div>
          <h1 className="text-xl font-bold text-[#0b2545]">Reset Password</h1>
          <p className="mt-1 text-sm text-slate-500">
            Enter your email and we&apos;ll send you a reset link
          </p>
        </div>

        <div className="border-t border-slate-200" />

        {state?.sent ? (
          <div className="space-y-4 px-8 py-6 text-center">
            <p className="text-sm text-slate-600">
              If an account exists for that email, a reset link has been created.
            </p>

            {state.resetUrl && (
              <div className="rounded-md bg-amber-50 px-3 py-3 text-left text-xs text-amber-700">
                Demo mode: no email service is connected yet, so the reset link is shown here
                instead of being emailed. In production this would arrive in your inbox.
                <div className="mt-2">
                  <Link href={state.resetUrl} className="font-medium text-blue-600 underline break-all">
                    {state.resetUrl}
                  </Link>
                </div>
              </div>
            )}

            <Link href="/login" className="inline-flex items-center gap-1 text-sm text-slate-400 hover:text-slate-600">
              <ArrowLeft size={14} /> Back to Sign In
            </Link>
          </div>
        ) : (
          <form action={formAction} className="space-y-4 px-8 py-6">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
              <div className="relative">
                <Mail size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  name="email"
                  type="email"
                  required
                  placeholder="Enter your email"
                  className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-[#0b2545] focus:outline-none focus:ring-1 focus:ring-[#0b2545]"
                />
              </div>
            </div>

            {state?.error && (
              <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{state.error}</p>
            )}

            <button
              type="submit"
              disabled={pending}
              className="w-full rounded-md bg-green-600 px-3 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-60"
            >
              {pending ? "Sending..." : "Send Reset Link"}
            </button>

            <div className="text-center">
              <Link href="/login" className="inline-flex items-center gap-1 text-sm text-slate-400 hover:text-slate-600">
                <ArrowLeft size={14} /> Back to Sign In
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
