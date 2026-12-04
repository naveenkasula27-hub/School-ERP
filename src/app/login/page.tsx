"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { loginAction } from "./actions";
import { Mail, Lock, Eye, EyeOff, LogIn, ArrowLeft, School } from "lucide-react";

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(loginAction, undefined);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="flex min-h-screen items-center justify-center bg-blue-50 px-4 font-[Poppins,sans-serif]">
      <div className="w-full max-w-sm overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="bg-slate-50 px-8 pt-8 pb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#0b2545] text-white">
            <School size={24} />
          </div>
          <div className="text-lg font-bold">
            <span className="text-[#0b2545]">UnityWebWorks</span>{" "}
            <span className="text-green-600">School ERP</span>
          </div>
          <h1 className="mt-4 text-xl font-bold text-[#0b2545]">Sign In</h1>
          <p className="mt-1 text-sm text-slate-500">Access your school dashboard</p>
        </div>

        <div className="border-t border-slate-200" />

        <form action={formAction} className="space-y-4 px-8 py-6">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
            <div className="relative">
              <Mail size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                name="email"
                type="email"
                required
                defaultValue="admin@sunrise.edu"
                placeholder="Enter your email"
                className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-[#0b2545] focus:outline-none focus:ring-1 focus:ring-[#0b2545]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Password</label>
            <div className="relative">
              <Lock size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                required
                defaultValue="admin123"
                placeholder="Enter your password"
                className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-9 text-sm focus:border-[#0b2545] focus:outline-none focus:ring-1 focus:ring-[#0b2545]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input type="checkbox" name="remember" className="h-4 w-4 rounded border-slate-300 text-[#0b2545]" />
            Remember me on this device
          </label>

          {state?.error && (
            <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{state.error}</p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="flex w-full items-center justify-center gap-2 rounded-md bg-green-600 px-3 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-60"
          >
            <LogIn size={16} />
            {pending ? "Signing in..." : "Sign In"}
          </button>

          <div className="space-y-2 pt-1 text-center">
            <Link href="/login/forgot-password" className="text-sm text-blue-600 hover:underline">
              Forgot password?
            </Link>
            <p className="text-sm text-slate-500">
              New school?{" "}
              <Link href="/signup" className="text-blue-600 hover:underline">
                Create an account
              </Link>
            </p>
            <div>
              <Link href="/" className="inline-flex items-center gap-1 text-sm text-slate-400 hover:text-slate-600">
                <ArrowLeft size={14} /> Back to Home
              </Link>
            </div>
          </div>
        </form>

        <p className="border-t border-blue-100 bg-blue-50 px-8 py-3 text-center text-xs text-slate-500">
          Demo login pre-filled: admin@sunrise.edu / admin123
        </p>
      </div>
    </div>
  );
}
