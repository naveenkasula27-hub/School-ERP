import { prisma } from "@/lib/prisma";
import { requireSchoolId } from "@/lib/session";
import Link from "next/link";
import { Plus, Upload } from "lucide-react";

export default async function StudentsPage() {
  const schoolId = await requireSchoolId();

  const students = await prisma.student.findMany({
    where: { schoolId },
    include: { section: { include: { class: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            Students & Admissions
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {students.length} students enrolled.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/dashboard/students/import"
            className="flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Upload size={16} /> Import from Excel
          </Link>
          <Link
            href="/dashboard/students/new"
            className="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            <Plus size={16} /> New Admission
          </Link>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50">
            <tr className="text-left text-slate-500">
              <th className="px-4 py-3 font-medium">Admission No.</th>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Class</th>
              <th className="px-4 py-3 font-medium">Roll No.</th>
              <th className="px-4 py-3 font-medium">Guardian</th>
              <th className="px-4 py-3 font-medium">Phone</th>
              <th className="px-4 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s.id} className="border-t border-slate-100">
                <td className="px-4 py-3 font-medium text-slate-800">
                  <Link
                    href={`/dashboard/students/${s.id}`}
                    className="hover:text-blue-600 hover:underline"
                  >
                    {s.admissionNumber}
                  </Link>
                </td>
                <td className="px-4 py-3 text-slate-800">
                  {s.firstName} {s.lastName}
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {s.section ? `${s.section.class.name} - ${s.section.name}` : "—"}
                </td>
                <td className="px-4 py-3 text-slate-600">{s.rollNumber ?? "—"}</td>
                <td className="px-4 py-3 text-slate-600">{s.guardianName}</td>
                <td className="px-4 py-3 text-slate-600">{s.guardianPhone}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700">
                    {s.status}
                  </span>
                </td>
              </tr>
            ))}
            {students.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                  No students yet. Click &quot;New Admission&quot; to add one.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
