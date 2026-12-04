"use server";

import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { signIn } from "@/auth";
import { AuthError } from "next-auth";

export type SignupState = {
  error?: string;
};

export async function signupAction(
  _prevState: SignupState | undefined,
  formData: FormData
): Promise<SignupState> {
  const schoolName = (formData.get("schoolName") as string | null)?.trim();
  const adminName = (formData.get("adminName") as string | null)?.trim();
  const email = (formData.get("email") as string | null)?.trim().toLowerCase();
  const password = (formData.get("password") as string | null) ?? "";
  const city = (formData.get("city") as string | null)?.trim();

  if (!schoolName || !adminName || !email || !password) {
    return { error: "Please fill in all required fields." };
  }
  if (password.length < 6) {
    return { error: "Password must be at least 6 characters." };
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { error: "An account with that email already exists. Try signing in instead." };
  }

  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.$transaction(async (tx) => {
    const school = await tx.school.create({
      data: { name: schoolName, city: city || null },
    });
    await tx.user.create({
      data: {
        name: adminName,
        email,
        passwordHash,
        role: "ADMIN",
        schoolId: school.id,
      },
    });
  });

  try {
    await signIn("staff", { email, password, redirectTo: "/dashboard" });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Account created, but automatic sign-in failed — please sign in manually." };
    }
    throw error;
  }

  return {};
}
