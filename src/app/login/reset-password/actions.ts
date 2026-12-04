"use server";

import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export type ResetPasswordState = {
  error?: string;
  done?: boolean;
};

export async function resetPassword(
  _prevState: ResetPasswordState | undefined,
  formData: FormData
): Promise<ResetPasswordState> {
  const token = (formData.get("token") as string | null)?.trim();
  const password = (formData.get("password") as string | null) ?? "";
  const confirmPassword = (formData.get("confirmPassword") as string | null) ?? "";

  if (!token) return { error: "Missing or invalid reset link." };
  if (password.length < 6) return { error: "Password must be at least 6 characters." };
  if (password !== confirmPassword) return { error: "Passwords don't match." };

  const record = await prisma.passwordResetToken.findUnique({ where: { token } });
  if (!record || record.consumedAt || record.expiresAt < new Date()) {
    return { error: "This reset link is invalid or has expired. Request a new one." };
  }

  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: record.userId },
      data: { passwordHash },
    }),
    prisma.passwordResetToken.update({
      where: { id: record.id },
      data: { consumedAt: new Date() },
    }),
  ]);

  return { done: true };
}
