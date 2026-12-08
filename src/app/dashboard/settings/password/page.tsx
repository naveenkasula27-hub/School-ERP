"use client";

import { useActionState } from "react";
import { changePassword } from "./actions";

const fields = [
  { name: "current", label: "Current password", autoComplete: "current-password" },
  { name: "next", label: "New password (at least 8 characters)", autoComplete: "new-password" },
  { name: "confirm", label: "Type the new password again", autoComplete: "new-password" },
];

export default function ChangePasswordPage() {
  const [state, action, pending] = useActionState(changePassword, undefined);

  return (
    <div className="max-w-md">
      <h1 className="text-2xl font-semibold text-slate-900">Change Password</h1>

      <form action={action} className="mt-6 space-y-3 rounded-xl border border-slate-200 bg-white p-6">
        {fields.map((f) => (
          <label key={f.name} className="block text-sm text-slate-600">
            {f.label}
            <input
              name={f.name}
              type="password"
              required
              autoComplete={f.autoComplete}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
        ))}
        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {pending ? "Saving..." : "Change Password"}
        </button>

        {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
        {state?.done && (
          <p className="text-sm text-green-700">Password changed. Use the new one next time you sign in.</p>
        )}
      </form>
    </div>
  );
}
