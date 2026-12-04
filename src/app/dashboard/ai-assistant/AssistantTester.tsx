"use client";

import { useActionState } from "react";
import { testAssistant } from "./actions";
import { Bot, User } from "lucide-react";

export function AssistantTester({
  students,
}: {
  students: { id: string; firstName: string; lastName: string | null; guardianPhone: string }[];
}) {
  const [state, formAction, pending] = useActionState(testAssistant, undefined);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="text-sm font-semibold text-slate-900">Simulate a Parent Message</h2>
      <p className="mt-1 text-xs text-slate-500">
        Pretend to be a parent texting the school&apos;s WhatsApp — see exactly what the AI
        assistant would reply.
      </p>

      <form action={formAction} className="mt-4 space-y-3">
        <select
          onChange={(e) => {
            const form = e.currentTarget.form!;
            const phoneInput = form.elements.namedItem("phone") as HTMLInputElement;
            if (e.currentTarget.value) phoneInput.value = e.currentTarget.value;
          }}
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          defaultValue=""
        >
          <option value="">— Pick a student to auto-fill guardian phone —</option>
          {students.map((s) => (
            <option key={s.id} value={s.guardianPhone}>
              {s.firstName} {s.lastName} ({s.guardianPhone})
            </option>
          ))}
        </select>
        <input
          name="phone"
          placeholder="Guardian WhatsApp number"
          required
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
        />
        <textarea
          name="message"
          placeholder="e.g. What is the fee balance? / Was my child absent today? / Any homework?"
          required
          rows={2}
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-md bg-green-600 px-3 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-60"
        >
          {pending ? "Thinking..." : "Send as Parent"}
        </button>
      </form>

      {state && (
        <div className="mt-4 space-y-2 rounded-lg border border-slate-100 bg-slate-50 p-3">
          <div className="flex items-start gap-2">
            <Bot size={16} className="mt-0.5 shrink-0 text-green-600" />
            <p className="text-sm text-slate-800">{state.reply}</p>
          </div>
          <div className="flex items-center gap-1 pl-6 text-xs text-slate-400">
            <User size={12} />
            {state.usedAi ? "Answered by Claude AI" : "Rule-based fallback (set ANTHROPIC_API_KEY for full AI)"}
          </div>
        </div>
      )}
    </div>
  );
}
