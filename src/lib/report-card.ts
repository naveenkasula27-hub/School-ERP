import { prisma } from "@/lib/prisma";
import { getGradeBands, gradeForPercent } from "@/lib/grades";

export async function buildReportCard(schoolId: string, examTermId: string, studentId: string) {
  const examTerm = await prisma.examTerm.findFirst({ where: { id: examTermId, schoolId } });
  if (!examTerm) return null;

  const student = await prisma.student.findFirst({
    where: { id: studentId, schoolId },
    include: { section: { include: { class: true } } },
  });
  if (!student) return null;

  const [marks, bands] = await Promise.all([
    prisma.examMark.findMany({
      where: { examTermId, studentId },
      include: { subject: true },
      orderBy: { subject: { name: "asc" } },
    }),
    getGradeBands(schoolId),
  ]);

  const subjects = marks.map((m) => {
    const percent = m.maxMarks > 0 ? (m.marksObtained / m.maxMarks) * 100 : 0;
    return {
      subject: m.subject.name,
      marksObtained: m.marksObtained,
      maxMarks: m.maxMarks,
      percent,
      grade: gradeForPercent(percent, bands),
    };
  });

  const totalObtained = subjects.reduce((s, x) => s + x.marksObtained, 0);
  const totalMax = subjects.reduce((s, x) => s + x.maxMarks, 0);
  const percent = totalMax > 0 ? (totalObtained / totalMax) * 100 : 0;
  const grade = gradeForPercent(percent, bands);

  let rank: number | null = null;
  let totalInSection: number | null = null;
  if (student.sectionId) {
    const sectionStudents = await prisma.student.findMany({
      where: { sectionId: student.sectionId, status: "ACTIVE" },
      select: { id: true },
    });
    const totals = await Promise.all(
      sectionStudents.map(async (st) => {
        const studentMarks = await prisma.examMark.findMany({ where: { examTermId, studentId: st.id } });
        return { id: st.id, obtained: studentMarks.reduce((s, x) => s + x.marksObtained, 0) };
      })
    );
    const withMarks = totals.filter((t) => t.obtained > 0);
    withMarks.sort((a, b) => b.obtained - a.obtained);
    const position = withMarks.findIndex((t) => t.id === studentId);
    rank = position >= 0 ? position + 1 : null;
    totalInSection = withMarks.length;
  }

  return {
    examTerm,
    student,
    subjects,
    totalObtained,
    totalMax,
    percent,
    grade,
    rank,
    totalInSection,
  };
}
