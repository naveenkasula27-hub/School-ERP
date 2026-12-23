import { prisma } from "@/lib/prisma";
import { canManageExams, requireSchoolId } from "@/lib/session";
import { createExamTerm } from "./actions";
import Link from "next/link";
import { GraduationCap, CheckCircle2 } from "lucide-react";

export default async function ExamsPage() {
  const schoolId = await requireSchoolId();
  const canEdit = await canManageExams();

  const terms = await prisma.examTerm.findMany({
    where: { schoolId },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { marks: true } } },
  });

  return (
    <div>
      <h1 className="text-2xl font-semibold text-slate-900">Exams & Report Cards</h1>
      <p className="mt-1 text-sm text-slate-500">
        Create an exam term, enter subject-wise marks per class, then publish so parents can see
        report cards in the portal.
      </p>

      {canEdit && (
        <form action={createExamTerm} className="mt-6 flex items-end gap-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">New Exam Term</label>
            <input
              name="name"
              placeholder="e.g. Midterm 2026-27"
              required
              className="w-64 rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
          >
            Create
          </button>
        </form>
      )}

      <div className="mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50">
            <tr className="text-left text-slate-500">
              <th className="px-4 py-3 font-medium">Exam Term</th>
              <th className="px-4 py-3 font-medium">Marks Entered</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Created</th>
            </tr>
          </thead>
          <tbody>
            {terms.map((term) => (
              <tr key={term.id} className="border-t border-slate-100">
                <td className="px-4 py-3 font-medium text-slate-800">
                  <Link href={`/dashboard/exams/${term.id}`} className="flex items-center gap-2 hover:underline">
                    <GraduationCap size={16} className="text-slate-400" />
                    {term.name}
                  </Link>
                </td>
                <td className="px-4 py-3 text-slate-600">{term._count.marks} entries</td>
                <td className="px-4 py-3">
                  {term.published ? (
                    <span className="flex items-center gap-1 text-xs font-medium text-green-700">
                      <CheckCircle2 size={12} /> Published
                    </span>
                  ) : (
                    <span className="text-xs text-slate-400">Draft</span>
                  )}
                </td>
                <td className="px-4 py-3 text-slate-400">{term.createdAt.toLocaleDateString("en-IN")}</td>
              </tr>
            ))}
            {terms.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-slate-400">
                  No exam terms yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
