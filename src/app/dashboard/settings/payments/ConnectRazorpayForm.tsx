"use client";

import { useActionState } from "react";
import { connectRazorpay } from "./actions";

export default function ConnectRazorpayForm() {
  const [state, action, pending] = useActionState(connectRazorpay, undefined);

  return (
    <form action={action} className="space-y-3">
      <label className="block text-sm text-slate-600">
        Key ID
        <input
          name="keyId"
          placeholder="rzp_test_..."
          required
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
        />
      </label>
      <label className="block text-sm text-slate-600">
        Key Secret
        <input
          name="keySecret"
          type="password"
          required
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
        />
      </label>
      <label className="block text-sm text-slate-600">
        Webhook Secret (optional)
        <input
          name="webhookSecret"
          type="password"
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-60"
      >
        {pending ? "Saving..." : "Save"}
      </button>
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state?.done && <p className="text-sm text-green-700">Saved. Online payments are now live for parents.</p>}
    </form>
  );
}
