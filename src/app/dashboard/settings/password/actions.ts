"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { DEMO_ADMIN_EMAIL } from "@/lib/demo";
import { releaseAttempt, takeAttempt } from "@/lib/rate-limit";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";

type ChangePasswordState = { error?: string; done?: boolean };

export async function changePassword(
  _prevState: ChangePasswordState | undefined,
  formData: FormData
): Promise<ChangePasswordState> {
  const session = await auth();
  // Parent sessions have no password, so they match no user here.
  const user = session?.user?.id
    ? await prisma.user.findUnique({ where: { id: session.user.id } })
    : null;
  if (!user) redirect("/login");

  if (user.email === DEMO_ADMIN_EMAIL) {
    return { error: "The shared demo account's password can't be changed." };
  }

  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (next.length < 8 || next.length > 72) {
    return { error: "The new password must be 8 to 72 characters." };
  }
  if (next !== confirm) return { error: "The two new passwords don't match." };
  if (next === current || next === "welcome123") {
    return { error: "Choose a different new password." };
  }

  const attempt = await takeAttempt([{ key: `password:${user.id}`, max: 5 }]);
  if (!attempt) return { error: "Too many wrong tries. Please wait 15 minutes." };

  if (!(await bcrypt.compare(current, user.passwordHash))) {
    return { error: "Your current password is wrong." };
  }
  await releaseAttempt(attempt);

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await bcrypt.hash(next, 10) },
  });
  // Any reset link sent earlier stops working.
  await prisma.passwordResetToken.updateMany({
    where: { userId: user.id, consumedAt: null },
    data: { consumedAt: new Date() },
  });

  return { done: true };
}
