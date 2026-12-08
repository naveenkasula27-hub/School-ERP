"use client";

import { useActionState } from "react";
import { createStaff } from "./actions";

const field = "w-full rounded-md border border-slate-300 px-3 py-2 text-sm";

export function AddStaffForm() {
  const [state, action, pending] = useActionState(createStaff, undefined);

  return (
    <form action={action} className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 h-fit">
      <h2 className="text-sm font-semibold text-slate-900">Add Staff</h2>
      <input name="name" placeholder="Full name" required className={field} />
      <input name="email" type="email" placeholder="Email (login)" required className={field} />
      <input name="phone" placeholder="Phone" className={field} />
      <input name="designation" placeholder="Designation (e.g. Class Teacher)" className={field} />
      <select name="role" className={field}>
        <option value="TEACHER">Teacher</option>
        <option value="ACCOUNTANT">Accountant</option>
        <option value="ADMIN">Admin</option>
      </select>
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
      >
        {pending ? "Adding..." : "Add Staff"}
      </button>

      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}

      {state?.created ? (
        <div className="rounded-md border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
          <p className="font-semibold">Account created. Copy this password now, it is shown only once.</p>
          <p className="mt-2 break-all">Email: {state.created.email}</p>
          <p className="break-all">
            Password: <code className="font-semibold">{state.created.password}</code>
          </p>
        </div>
      ) : (
        <p className="text-xs text-slate-400">A random password is created and shown to you once.</p>
      )}
    </form>
  );
}
