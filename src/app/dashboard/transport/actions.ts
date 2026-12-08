"use server";

import { prisma } from "@/lib/prisma";
import { requireSchoolId } from "@/lib/session";
import { assertRoute, assertStudent } from "@/lib/ownership";
import { revalidatePath } from "next/cache";

export async function createRoute(formData: FormData) {
  const schoolId = await requireSchoolId();

  await prisma.transportRoute.create({
    data: {
      schoolId,
      name: formData.get("name") as string,
      vehicleNumber: (formData.get("vehicleNumber") as string) || null,
      driverName: (formData.get("driverName") as string) || null,
      driverPhone: (formData.get("driverPhone") as string) || null,
      feeAmount: parseFloat((formData.get("feeAmount") as string) || "0"),
    },
  });

  revalidatePath("/dashboard/transport");
}

export async function assignStudentToRoute(formData: FormData) {
  const schoolId = await requireSchoolId();

  const studentId = formData.get("studentId") as string;
  const routeId = (formData.get("routeId") as string) || null;

  await assertStudent(schoolId, studentId);
  if (routeId) await assertRoute(schoolId, routeId);

  await prisma.student.update({
    where: { id: studentId },
    data: { routeId },
  });

  revalidatePath("/dashboard/transport");
}
