"use client";

import { useActionState, useState } from "react";
import { requestOtp, verifyOtp } from "./actions";

export default function ParentLoginPage() {
  const [otpState, otpAction, otpPending] = useActionState(requestOtp, undefined);
  const [verifyState, verifyAction, verifyPending] = useActionState(verifyOtp, undefined);

  // Which screen shows is not state of its own: it follows from whether an OTP has been
  // sent. The one exception is "use a different number", which steps back while that same
  // result is still the latest one. Asking for a new OTP produces a new result object, so
  // the comparison lets the OTP screen return on its own. This was an effect that called
  // setState, which renders the phone screen once and then immediately replaces it.
  const [steppedBackFrom, setSteppedBackFrom] = useState<unknown>(null);
  const step = otpState?.sent && steppedBackFrom !== otpState ? "otp" : "phone";

  const phone = otpState?.phone;

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-green-600 text-white font-bold">
            P
          </div>
          <h1 className="text-xl font-semibold text-slate-900">Parent Portal</h1>
          <p className="mt-1 text-sm text-slate-500">
            Check fees, attendance and homework for your child
          </p>
        </div>

        {step === "phone" ? (
          <form action={otpAction} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Guardian WhatsApp Number
              </label>
              <input
                name="phone"
                required
                placeholder="+91XXXXXXXXXX"
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
              />
            </div>

            {otpState?.error && (
              <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">
                {otpState.error}
              </p>
            )}

            <button
              type="submit"
              disabled={otpPending}
              className="w-full rounded-md bg-green-600 px-3 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-60"
            >
              {otpPending ? "Sending..." : "Send Login Code"}
            </button>
          </form>
        ) : (
          <form action={verifyAction} className="space-y-4">
            <input type="hidden" name="phone" value={phone} />

            {otpState?.devOtp && (
              <div className="rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-700">
                Demo school: your code is shown here
                instead of being sent. For real schools it arrives on WhatsApp.
                <div className="mt-1 font-mono text-sm font-semibold">{otpState?.devOtp}</div>
              </div>
            )}

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Enter the 6-digit code
              </label>
              <input
                name="otp"
                required
                maxLength={6}
                defaultValue={otpState?.devOtp}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm tracking-widest focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
              />
            </div>

            {verifyState?.error && (
              <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">
                {verifyState.error}
              </p>
            )}

            <button
              type="submit"
              disabled={verifyPending}
              className="w-full rounded-md bg-green-600 px-3 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-60"
            >
              {verifyPending ? "Verifying..." : "Log In"}
            </button>
            <button
              type="button"
              onClick={() => setSteppedBackFrom(otpState)}
              className="w-full text-xs text-slate-400 hover:text-slate-600"
            >
              Use a different number
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
