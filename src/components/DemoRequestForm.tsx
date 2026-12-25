"use client";

import { useActionState, useEffect, useState } from "react";
import { submitDemoRequest, type DemoRequestState } from "@/app/demo-request-actions";
import { CheckCircle2 } from "lucide-react";

const initialState: DemoRequestState = {};

type Captcha = { a: number; b: number; token: string };

export default function DemoRequestForm() {
  const [state, formAction, pending] = useActionState(submitDemoRequest, initialState);

  // The question is the server's: it keeps the answer and sends a signature over
  // it, so the expected value never reaches the browser. It is fetched rather
  // than rendered into the page because this page is prerendered once, and a
  // baked-in question would be the same question for every visitor forever.
  const [captcha, setCaptcha] = useState<Captcha | null>(null);
  const [captchaFailed, setCaptchaFailed] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let live = true;
    fetch("/api/demo-captcha")
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((data: Captcha) => {
        if (live) setCaptcha(data);
      })
      .catch(() => {
        // Without a question there is nothing to check, so the form stays shut rather
        // than open. Saying so beats a button that never turns on.
        if (live) setCaptchaFailed(true);
      });
    return () => {
      live = false;
    };
  }, [reload]);

  if (state?.sent) {
    return (
      <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-10 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-600">
          <CheckCircle2 size={24} />
        </div>
        <h3 className="mt-4 text-lg font-semibold text-[#0b2545]">Request received!</h3>
        <p className="mt-2 max-w-sm text-sm text-slate-500">
          Thanks for reaching out. Our team will contact you within one working day to schedule your demo.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            School Name <span className="text-red-500">*</span>
          </label>
          <input
            name="schoolName"
            required
            placeholder="Your school name"
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-[#0b2545] focus:outline-none focus:ring-1 focus:ring-[#0b2545]"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Contact Person <span className="text-red-500">*</span>
          </label>
          <input
            name="contactPerson"
            required
            placeholder="Principal / Admin Name"
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-[#0b2545] focus:outline-none focus:ring-1 focus:ring-[#0b2545]"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Mobile Number <span className="text-red-500">*</span>
          </label>
          <input
            name="mobile"
            required
            inputMode="numeric"
            maxLength={10}
            placeholder="10-digit mobile number"
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-[#0b2545] focus:outline-none focus:ring-1 focus:ring-[#0b2545]"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Email Address</label>
          <input
            name="email"
            type="email"
            placeholder="school@example.com"
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-[#0b2545] focus:outline-none focus:ring-1 focus:ring-[#0b2545]"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            City <span className="text-red-500">*</span>
          </label>
          <input
            name="city"
            required
            placeholder="e.g. Hyderabad, Delhi, Pune"
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-[#0b2545] focus:outline-none focus:ring-1 focus:ring-[#0b2545]"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            I am interested in <span className="text-red-500">*</span>
          </label>
          <select
            name="interestedIn"
            required
            defaultValue=""
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-[#0b2545] focus:outline-none focus:ring-1 focus:ring-[#0b2545]"
          >
            <option value="" disabled>
              — Select —
            </option>
            <option value="Full School ERP">Full School ERP</option>
            <option value="Fee Management Only">Fee Management Only</option>
            <option value="WhatsApp Automation">WhatsApp Automation</option>
            <option value="Parent Portal">Parent Portal</option>
            <option value="AI Assistant">AI Assistant</option>
            <option value="Not Sure Yet">Not Sure Yet</option>
          </select>
        </div>
      </div>

      <div className="mt-4">
        <label className="mb-1 block text-sm font-medium text-slate-700">Additional Message</label>
        <textarea
          name="message"
          rows={3}
          placeholder="Tell us about your school's current challenges or what you'd like to see in the demo..."
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-[#0b2545] focus:outline-none focus:ring-1 focus:ring-[#0b2545]"
        />
      </div>

      <div className="mt-4">
        <label className="mb-1 block text-sm font-medium text-slate-700">
          Security Check:{" "}
          {captcha
            ? `What is ${captcha.a} + ${captcha.b}?`
            : captchaFailed
              ? "could not be loaded"
              : "Loading..."}{" "}
          <span className="text-red-500">*</span>
        </label>
        {captchaFailed && (
          <p className="mb-2 text-sm text-slate-500">
            We could not load the security check.{" "}
            <button
              type="button"
              onClick={() => {
                setCaptchaFailed(false);
                setReload((n) => n + 1);
              }}
              className="font-medium text-[#0b2545] underline underline-offset-2"
            >
              Try again
            </button>
            , or email us at{" "}
            <a
              href="mailto:naveen@unitywebworks.com"
              className="font-medium text-[#0b2545] underline underline-offset-2"
            >
              naveen@unitywebworks.com
            </a>
            .
          </p>
        )}
        <input type="hidden" name="captchaToken" value={captcha?.token ?? ""} />
        <input
          name="captchaAnswer"
          required
          disabled={!captcha}
          placeholder="Answer"
          className="w-full max-w-[160px] rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-[#0b2545] focus:outline-none focus:ring-1 focus:ring-[#0b2545] disabled:bg-slate-50"
        />
      </div>

      {state?.error && (
        <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{state.error}</p>
      )}

      <button
        type="submit"
        disabled={pending || !captcha}
        className="mt-5 w-full rounded-md bg-gradient-to-r from-[#0b2545] to-green-600 px-5 py-3 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
      >
        {pending ? "Submitting..." : "Submit Request"}
      </button>
    </form>
  );
}
