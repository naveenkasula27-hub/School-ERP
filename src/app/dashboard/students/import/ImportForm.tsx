"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { importStudents, type ImportState } from "./actions";

const initial: ImportState = { status: "idle" };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:bg-slate-300"
    >
      {pending ? "Importing…" : "Import students"}
    </button>
  );
}

export default function ImportForm() {
  const [state, formAction] = useActionState(importStudents, initial);

  return (
    <>
      <form action={formAction} className="mt-6 space-y-4 rounded-xl border border-slate-200 bg-white p-5">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Excel or CSV file
          </label>
          <input
            type="file"
            name="file"
            accept=".xlsx,.csv"
            required
            className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:font-medium hover:file:bg-slate-200"
          />
        </div>

        <label className="flex items-start gap-2 text-sm text-slate-600">
          <input type="checkbox" name="skipBadRows" className="mt-1" />
          <span>
            Import the good rows and skip rows with problems.
            <span className="block text-xs text-slate-400">
              Leave this off to check the whole file first — then nothing is imported until it is clean.
            </span>
          </span>
        </label>

        <SubmitButton />
      </form>

      {state.message && (
        <div
          className={`mt-4 rounded-xl border p-4 text-sm ${
            state.status === "done"
              ? "border-green-200 bg-green-50 text-green-800"
              : "border-amber-200 bg-amber-50 text-amber-800"
          }`}
        >
          <p className="font-medium">{state.message}</p>

          {state.status === "done" && (
            <ul className="mt-2 space-y-1 text-xs">
              {state.skippedExisting ? (
                <li>{state.skippedExisting} already had that admission number and were skipped.</li>
              ) : null}
              {state.createdGroups && state.createdGroups.length > 0 && (
                <li>Created: {state.createdGroups.join(", ")}.</li>
              )}
            </ul>
          )}

          {state.errors && state.errors.length > 0 && (
            <div className="mt-3">
              <p className="text-xs font-medium">Rows to fix:</p>
              <ul className="mt-1 space-y-0.5 text-xs">
                {state.errors.map((e, i) => (
                  <li key={i}>
                    {e.rowNumber > 0 ? `Row ${e.rowNumber}: ` : ""}
                    {e.problem}
                  </li>
                ))}
              </ul>
              {state.blocked && (
                <p className="mt-2 text-xs">
                  Fix these in your file and upload again, or tick the skip box above.
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
}
