"use server";

import { prisma } from "@/lib/prisma";
import { isSchoolAdmin, requireSchoolId } from "@/lib/session";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const ROLES = ["TEACHER", "ACCOUNTANT", "ADMIN"] as const;

type CreateStaffState = { error?: string; created?: { email: string; password: string } };

export async function createStaff(
  _prevState: CreateStaffState | undefined,
  formData: FormData
): Promise<CreateStaffState> {
  const schoolId = await requireSchoolId();
  if (!(await isSchoolAdmin())) {
    return { error: "Only a school admin can add staff accounts." };
  }

  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const designation = String(formData.get("designation") ?? "");
  const phone = String(formData.get("phone") ?? "");
  const role = ROLES.find((r) => r === formData.get("role"));

  if (!name || !email || !role) {
    return { error: "Enter a name, email and role." };
  }
  if (await prisma.user.findUnique({ where: { email } })) {
    return { error: "An account with this email already exists." };
  }

  const password = crypto.randomBytes(9).toString("base64url");
  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role,
      schoolId,
      staffProfile: { create: { schoolId, designation, phone } },
    },
  });

  revalidatePath("/dashboard/staff");
  return { created: { email, password } };
}
