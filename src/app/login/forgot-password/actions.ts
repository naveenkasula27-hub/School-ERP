"use server";

import crypto from "crypto";
import { prisma } from "@/lib/prisma";

export type ForgotPasswordState = {
  error?: string;
  sent?: boolean;
  resetUrl?: string;
};

export async function requestPasswordReset(
  _prevState: ForgotPasswordState | undefined,
  formData: FormData
): Promise<ForgotPasswordState> {
  const email = (formData.get("email") as string | null)?.trim();
  if (!email) return { error: "Enter your email address." };

  const user = await prisma.user.findUnique({ where: { email } });

  // Always say "sent" even if the account doesn't exist, so the form can't be
  // used to check which emails are registered.
  if (!user) return { sent: true };

  const token = crypto.randomBytes(32).toString("hex");
  await prisma.passwordResetToken.create({
    data: {
      token,
      userId: user.id,
      expiresAt: new Date(Date.now() + 30 * 60 * 1000), // 30 minutes
    },
  });

  return {
    sent: true,
    // Demo mode: no email service is connected, so the reset link is shown
    // directly instead of being emailed. In production this would be sent to
    // the user's inbox instead of returned here.
    resetUrl: `/login/reset-password?token=${token}`,
  };
}
