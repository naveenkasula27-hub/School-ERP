"use server";

import { prisma } from "@/lib/prisma";
import { canManageExams, requireSchoolId } from "@/lib/session";
import { assertExamTerm, assertSection, assertSubjects } from "@/lib/ownership";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function requireExamAccess() {
  const schoolId = await requireSchoolId();
  if (!(await canManageExams())) throw new Error("Only an admin or teacher can do this.");
  return schoolId;
}

export async function createExamTerm(formData: FormData) {
  const schoolId = await requireExamAccess();
  const name = (formData.get("name") as string)?.trim();
  if (!name) throw new Error("Name is required.");

  const term = await prisma.examTerm.create({ data: { schoolId, name } });

  revalidatePath("/dashboard/exams");
  redirect(`/dashboard/exams/${term.id}`);
}

export async function setExamTermPublished(formData: FormData) {
  const schoolId = await requireExamAccess();
  const examTermId = formData.get("examTermId") as string;
  const published = formData.get("published") === "true";
  await assertExamTerm(schoolId, examTermId);

  await prisma.examTerm.update({ where: { id: examTermId }, data: { published } });

  revalidatePath("/dashboard/exams");
  revalidatePath(`/dashboard/exams/${examTermId}`);
  revalidatePath("/portal");
}

export async function saveMarks(formData: FormData) {
  const schoolId = await requireExamAccess();

  const examTermId = formData.get("examTermId") as string;
  const sectionId = formData.get("sectionId") as string;
  const subjectId = formData.get("subjectId") as string;
  const maxMarks = parseFloat(formData.get("maxMarks") as string) || 100;

  await assertExamTerm(schoolId, examTermId);
  await assertSection(schoolId, sectionId);
  await assertSubjects(schoolId, [subjectId]);

  const students = await prisma.student.findMany({
    where: { sectionId, status: "ACTIVE" },
  });

  for (const student of students) {
    const raw = formData.get(`marks_${student.id}`) as string;
    if (raw === null || raw === "") continue;
    const marksObtained = Math.max(0, Math.min(maxMarks, parseFloat(raw) || 0));

    await prisma.examMark.upsert({
      where: { examTermId_studentId_subjectId: { examTermId, studentId: student.id, subjectId } },
      update: { marksObtained, maxMarks },
      create: { examTermId, studentId: student.id, subjectId, marksObtained, maxMarks },
    });
  }

  revalidatePath(`/dashboard/exams/${examTermId}/marks`);
}
