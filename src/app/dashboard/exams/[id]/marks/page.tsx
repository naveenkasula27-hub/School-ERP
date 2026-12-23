import { prisma } from "@/lib/prisma";
import { requireSchoolId } from "@/lib/session";
import { notFound } from "next/navigation";
import Link from "next/link";
import { saveMarks } from "../../actions";
import { ArrowLeft } from "lucide-react";

export default async function MarksEntryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ sectionId?: string; subjectId?: string }>;
}) {
  const schoolId = await requireSchoolId();
  const { id: examTermId } = await params;
  const { sectionId, subjectId } = await searchParams;

  const term = await prisma.examTerm.findFirst({ where: { id: examTermId, schoolId } });
  if (!term || !sectionId || !subjectId) notFound();

  const [section, subject, students, existing] = await Promise.all([
    prisma.section.findFirst({ where: { id: sectionId, class: { schoolId } }, include: { class: true } }),
    prisma.subject.findFirst({ where: { id: subjectId, schoolId } }),
    prisma.student.findMany({
      where: { sectionId, status: "ACTIVE" },
      orderBy: { rollNumber: "asc" },
    }),
    prisma.examMark.findMany({ where: { examTermId, subjectId, student: { sectionId } } }),
  ]);
  if (!section || !subject) notFound();

  const existingByStudent = new Map(existing.map((m) => [m.studentId, m]));
  const maxMarks = existing[0]?.maxMarks ?? 100;

  return (
    <div>
      <Link
        href={`/dashboard/exams/${examTermId}`}
        className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800"
      >
        <ArrowLeft size={14} /> Back to {term.name}
      </Link>

      <h1 className="text-2xl font-semibold text-slate-900">
        {subject.name} — {section.class.name}-{section.name}
      </h1>
      <p className="mt-1 text-sm text-slate-500">{term.name}</p>

      <form action={saveMarks} className="mt-6">
        <input type="hidden" name="examTermId" value={examTermId} />
        <input type="hidden" name="sectionId" value={sectionId} />
        <input type="hidden" name="subjectId" value={subjectId} />

        <div className="mb-4 flex items-center gap-2">
          <label className="text-sm font-medium text-slate-700">Max Marks</label>
          <input
            name="maxMarks"
            type="number"
            defaultValue={maxMarks}
            className="w-24 rounded-md border border-slate-300 px-2 py-1 text-sm"
          />
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr className="text-left text-slate-500">
                <th className="px-4 py-3 font-medium">Roll No.</th>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Marks Obtained</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 text-slate-600">{s.rollNumber ?? "—"}</td>
                  <td className="px-4 py-3 font-medium text-slate-800">
                    {s.firstName} {s.lastName}
                  </td>
                  <td className="px-4 py-3">
                    <input
                      name={`marks_${s.id}`}
                      type="number"
                      step="0.01"
                      min={0}
                      defaultValue={existingByStudent.get(s.id)?.marksObtained ?? ""}
                      className="w-24 rounded-md border border-slate-300 px-2 py-1 text-sm"
                    />
                  </td>
                </tr>
              ))}
              {students.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-4 py-8 text-center text-slate-400">
                    No students in this section.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {students.length > 0 && (
          <button
            type="submit"
            className="mt-4 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Save Marks
          </button>
        )}
      </form>
    </div>
  );
}
