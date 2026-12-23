"use server";

import { prisma } from "@/lib/prisma";
import { isSchoolAdmin, requireSchoolId } from "@/lib/session";
import { revalidatePath } from "next/cache";

async function requireAdmin() {
  const schoolId = await requireSchoolId();
  if (!(await isSchoolAdmin())) throw new Error("Only a school admin can change grade bands.");
  return schoolId;
}

export async function addGradeBand(formData: FormData) {
  const schoolId = await requireAdmin();

  const grade = (formData.get("grade") as string)?.trim();
  const minPercent = parseFloat(formData.get("minPercent") as string);
  const maxPercent = parseFloat(formData.get("maxPercent") as string);
  if (!grade || Number.isNaN(minPercent) || Number.isNaN(maxPercent) || minPercent > maxPercent) {
    throw new Error("Enter a grade and a valid percentage range.");
  }

  await prisma.gradeBand.upsert({
    where: { schoolId_grade: { schoolId, grade } },
    update: { minPercent, maxPercent },
    create: { schoolId, grade, minPercent, maxPercent },
  });

  revalidatePath("/dashboard/settings/grades");
}

export async function deleteGradeBand(formData: FormData) {
  const schoolId = await requireAdmin();
  const id = formData.get("id") as string;

  await prisma.gradeBand.deleteMany({ where: { id, schoolId } });

  revalidatePath("/dashboard/settings/grades");
}
