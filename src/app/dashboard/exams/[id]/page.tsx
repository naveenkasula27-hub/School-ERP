import { prisma } from "@/lib/prisma";
import { canManageExams, requireSchoolId } from "@/lib/session";
import { notFound } from "next/navigation";
import Link from "next/link";
import { setExamTermPublished } from "../actions";
import { ArrowLeft } from "lucide-react";

export default async function ExamTermPage({ params }: { params: Promise<{ id: string }> }) {
  const schoolId = await requireSchoolId();
  const { id } = await params;
  const canEdit = await canManageExams();

  const term = await prisma.examTerm.findFirst({ where: { id, schoolId } });
  if (!term) notFound();

  const classes = await prisma.class.findMany({
    where: { schoolId },
    include: { sections: true },
    orderBy: { name: "asc" },
  });
  const subjects = await prisma.subject.findMany({ where: { schoolId }, orderBy: { name: "asc" } });

  return (
    <div>
      <Link
        href="/dashboard/exams"
        className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800"
      >
        <ArrowLeft size={14} /> Back to exams
      </Link>

      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">{term.name}</h1>
        {canEdit && (
          <form action={setExamTermPublished}>
            <input type="hidden" name="examTermId" value={term.id} />
            <input type="hidden" name="published" value={(!term.published).toString()} />
            <button
              type="submit"
              className={`rounded-md px-4 py-2 text-sm font-medium text-white ${
                term.published ? "bg-amber-600 hover:bg-amber-700" : "bg-green-600 hover:bg-green-700"
              }`}
            >
              {term.published ? "Unpublish" : "Publish to Parents"}
            </button>
          </form>
        )}
      </div>
      <p className="mt-1 text-sm text-slate-500">
        {term.published
          ? "Parents can currently see report cards for this exam in the portal."
          : "Not published yet — parents can't see this exam's report cards."}
      </p>

      {subjects.length === 0 && (
        <p className="mt-6 rounded-xl border border-dashed border-amber-300 bg-amber-50 p-4 text-sm text-amber-700">
          No subjects set up yet. Add subjects under Timetable first.
        </p>
      )}

      <div className="mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50">
            <tr className="text-left text-slate-500">
              <th className="px-4 py-3 font-medium">Class / Section</th>
              <th className="px-4 py-3 font-medium">Enter Marks</th>
              <th className="px-4 py-3 font-medium">Report Cards</th>
            </tr>
          </thead>
          <tbody>
            {classes.flatMap((c) =>
              c.sections.map((s) => (
                <tr key={s.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-medium text-slate-800">
                    {c.name}-{s.name}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      {subjects.map((subject) => (
                        <Link
                          key={subject.id}
                          href={`/dashboard/exams/${term.id}/marks?sectionId=${s.id}&subjectId=${subject.id}`}
                          className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200"
                        >
                          {subject.name}
                        </Link>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/dashboard/exams/${term.id}/report-cards?sectionId=${s.id}`}
                      className="text-xs font-medium text-blue-700 hover:underline"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))
            )}
            {classes.every((c) => c.sections.length === 0) && (
              <tr>
                <td colSpan={3} className="px-4 py-8 text-center text-slate-400">
                  No class sections set up yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
