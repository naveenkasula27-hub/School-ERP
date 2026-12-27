import Link from "next/link";
import { ArrowLeft, Download } from "lucide-react";
import ImportForm from "./ImportForm";

const columns = [
  { name: "First Name", required: true, note: "Or a single \"Student Name\" column" },
  { name: "Last Name", required: false, note: "" },
  { name: "Guardian Phone", required: true, note: "Parent's WhatsApp number" },
  { name: "Guardian Name", required: false, note: "" },
  { name: "Class", required: false, note: "e.g. 6 — created if it does not exist" },
  { name: "Section", required: false, note: "e.g. A" },
  { name: "Admission Number", required: false, note: "Generated if left blank" },
  { name: "Roll Number", required: false, note: "" },
  { name: "DOB", required: false, note: "DD/MM/YYYY" },
  { name: "Gender", required: false, note: "M / F" },
  { name: "Guardian Email", required: false, note: "" },
  { name: "Address", required: false, note: "" },
];

export default function ImportStudentsPage() {
  return (
    <div>
      <Link
        href="/dashboard/students"
        className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft size={14} />
        Students
      </Link>

      <h1 className="mt-2 text-2xl font-semibold text-slate-900">Import Students</h1>
      <p className="mt-1 text-sm text-slate-500">
        Upload your existing student list once, instead of typing it in. Excel (.xlsx) or CSV.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ImportForm />
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 h-fit">
          <h2 className="text-sm font-semibold text-slate-900">Columns</h2>
          <p className="mt-1 text-xs text-slate-500">
            Put these names in the first row, in any order. Common alternatives such as
            &quot;Mobile&quot; or &quot;Std&quot; are understood too.
          </p>

          <ul className="mt-3 space-y-2">
            {columns.map((c) => (
              <li key={c.name} className="text-xs">
                <span className="font-medium text-slate-800">{c.name}</span>
                {c.required && <span className="ml-1 text-red-600">required</span>}
                {c.note && <span className="block text-slate-400">{c.note}</span>}
              </li>
            ))}
          </ul>

          <a
            href="/api/student-template"
            className="mt-4 inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download size={14} />
            Download template
          </a>
        </div>
      </div>
    </div>
  );
}
