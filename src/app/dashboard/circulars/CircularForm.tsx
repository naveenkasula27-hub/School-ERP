"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { sendCircular } from "./actions";

export type Audience = {
  value: string;
  label: string;
  parents: number;
};

function SendButton({ count }: { count: number }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending || count === 0}
      className="w-full rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
    >
      {pending ? "Sending…" : `Send to ${count} parent${count === 1 ? "" : "s"}`}
    </button>
  );
}

export default function CircularForm({ audiences }: { audiences: Audience[] }) {
  const [target, setTarget] = useState(audiences[0]?.value ?? "all");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");

  const selected = audiences.find((a) => a.value === target);
  const count = selected?.parents ?? 0;

  return (
    <form
      action={async (formData) => {
        await sendCircular(formData);
        setTitle("");
        setMessage("");
      }}
      className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 h-fit"
    >
      <h2 className="text-sm font-semibold text-slate-900">Write a circular</h2>

      <input
        name="title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Title, e.g. Republic Day holiday"
        required
        maxLength={120}
        className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
      />

      <textarea
        name="message"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="School will remain closed on Monday 26 January. Classes resume Tuesday."
        required
        rows={5}
        maxLength={1000}
        className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
      />
      <p className="text-right text-xs text-slate-400">{message.length}/1000</p>

      <div>
        <label className="mb-1 block text-xs font-medium text-slate-700">Send to</label>
        <select
          name="target"
          value={target}
          onChange={(e) => setTarget(e.target.value)}
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
        >
          {audiences.map((a) => (
            <option key={a.value} value={a.value}>
              {a.label} ({a.parents})
            </option>
          ))}
        </select>
      </div>

      <SendButton count={count} />

      {count === 0 && (
        <p className="text-xs text-amber-600">
          No parents with a phone number in this group yet.
        </p>
      )}
      <p className="text-xs text-slate-400">
        Each parent gets their own message. Parents never see each other&apos;s numbers.
      </p>
    </form>
  );
}
