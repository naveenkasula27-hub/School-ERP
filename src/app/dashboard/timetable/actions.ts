"use server";

import { prisma } from "@/lib/prisma";
import { requireSchoolId } from "@/lib/session";
import { assertSection, assertSubjects } from "@/lib/ownership";
import { revalidatePath } from "next/cache";

const DAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT"] as const;
const PERIODS = [1, 2, 3, 4, 5, 6, 7];

export async function createSubject(formData: FormData) {
  const schoolId = await requireSchoolId();
  const name = formData.get("name") as string;

  await prisma.subject.create({ data: { name, schoolId } });
  revalidatePath("/dashboard/timetable");
}

export async function saveTimetable(formData: FormData) {
  const schoolId = await requireSchoolId();
  const sectionId = formData.get("sectionId") as string;
  await assertSection(schoolId, sectionId);

  const subjectIds = DAYS.flatMap((day) =>
    PERIODS.map((period) => formData.get(`subject_${day}_${period}`) as string)
  ).filter(Boolean);
  await assertSubjects(schoolId, subjectIds);

  for (const day of DAYS) {
    for (const period of PERIODS) {
      const subjectId = formData.get(`subject_${day}_${period}`) as string;
      const teacherName = (formData.get(`teacher_${day}_${period}`) as string) || null;

      if (!subjectId) {
        await prisma.timetableEntry.deleteMany({
          where: { sectionId, day, period },
        });
        continue;
      }

      await prisma.timetableEntry.upsert({
        where: { sectionId_day_period: { sectionId, day, period } },
        update: { subjectId, teacherName },
        create: { sectionId, day, period, subjectId, teacherName },
      });
    }
  }

  revalidatePath("/dashboard/timetable");
}
