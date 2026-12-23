import { prisma } from "@/lib/prisma";
import { requireSchoolId } from "@/lib/session";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getGradeBands, gradeForPercent } from "@/lib/grades";
import { ArrowLeft } from "lucide-react";

export default async function ReportCardsListPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ sectionId?: string }>;
}) {
  const schoolId = await requireSchoolId();
  const { id: examTermId } = await params;
  const { sectionId } = await searchParams;

  const term = await prisma.examTerm.findFirst({ where: { id: examTermId, schoolId } });
  if (!term || !sectionId) notFound();

  const section = await prisma.section.findFirst({
    where: { id: sectionId, class: { schoolId } },
    include: { class: true },
  });
  if (!section) notFound();

  const [students, bands] = await Promise.all([
    prisma.student.findMany({
      where: { sectionId, status: "ACTIVE" },
      include: { examMarks: { where: { examTermId } } },
      orderBy: { rollNumber: "asc" },
    }),
    getGradeBands(schoolId),
  ]);

  const rows = students.map((s) => {
    const totalObtained = s.examMarks.reduce((sum, m) => sum + m.marksObtained, 0);
    const totalMax = s.examMarks.reduce((sum, m) => sum + m.maxMarks, 0);
    const percent = totalMax > 0 ? (totalObtained / totalMax) * 100 : 0;
    return { student: s, totalObtained, totalMax, percent, grade: gradeForPercent(percent, bands) };
  });
  rows.sort((a, b) => b.totalObtained - a.totalObtained);

  return (
    <div>
      <Link
        href={`/dashboard/exams/${examTermId}`}
        className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800"
      >
        <ArrowLeft size={14} /> Back to {term.name}
      </Link>

      <h1 className="text-2xl font-semibold text-slate-900">
        Report Cards — {section.class.name}-{section.name}
      </h1>
      <p className="mt-1 text-sm text-slate-500">{term.name}</p>

      <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50">
            <tr className="text-left text-slate-500">
              <th className="px-4 py-3 font-medium">Rank</th>
              <th className="px-4 py-3 font-medium">Student</th>
              <th className="px-4 py-3 font-medium">Total</th>
              <th className="px-4 py-3 font-medium">%</th>
              <th className="px-4 py-3 font-medium">Grade</th>
              <th className="px-4 py-3 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.student.id} className="border-t border-slate-100">
                <td className="px-4 py-3 text-slate-600">{r.totalObtained > 0 ? i + 1 : "—"}</td>
                <td className="px-4 py-3 font-medium text-slate-800">
                  {r.student.firstName} {r.student.lastName}
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {r.totalObtained} / {r.totalMax}
                </td>
                <td className="px-4 py-3 text-slate-600">{r.percent.toFixed(1)}%</td>
                <td className="px-4 py-3 font-medium text-slate-800">{r.grade}</td>
                <td className="px-4 py-3">
                  <Link
                    href={`/dashboard/exams/${examTermId}/report-cards/${r.student.id}`}
                    className="text-xs font-medium text-blue-700 hover:underline"
                  >
                    View card
                  </Link>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                  No students in this section.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
