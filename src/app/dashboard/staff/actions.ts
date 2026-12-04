"use server";

import { prisma } from "@/lib/prisma";
import { requireSchoolId } from "@/lib/session";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";

export async function createStaff(formData: FormData) {
  const schoolId = await requireSchoolId();

  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const designation = formData.get("designation") as string;
  const phone = formData.get("phone") as string;
  const role = formData.get("role") as string;

  const passwordHash = await bcrypt.hash("welcome123", 10);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role: role as "ADMIN" | "ACCOUNTANT" | "TEACHER",
      schoolId,
    },
  });

  await prisma.staff.create({
    data: {
      userId: user.id,
      schoolId,
      designation,
      phone,
    },
  });

  revalidatePath("/dashboard/staff");
}
