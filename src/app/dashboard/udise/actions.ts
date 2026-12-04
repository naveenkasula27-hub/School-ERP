"use server";

import { prisma } from "@/lib/prisma";
import { requireSchoolId } from "@/lib/session";
import { revalidatePath } from "next/cache";

export async function updateUdiseCode(formData: FormData) {
  const schoolId = await requireSchoolId();
  const udiseCode = (formData.get("udiseCode") as string) || null;

  await prisma.school.update({
    where: { id: schoolId },
    data: { udiseCode },
  });

  revalidatePath("/dashboard/udise");
}
