"use server";

import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { emailConfigured, sendEmail } from "@/lib/email";

export type ForgotPasswordState = {
  error?: string;
  sent?: boolean;
};

export async function requestPasswordReset(
  _prevState: ForgotPasswordState | undefined,
  formData: FormData
): Promise<ForgotPasswordState> {
  const email = (formData.get("email") as string | null)?.trim();
  if (!email) return { error: "Enter your email address." };

  // The link only ever goes to the account's inbox, never back to the browser.
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const baseUrl = host ? `https://${host}` : "http://localhost:3000";
  if (!emailConfigured()) {
    return { error: "Password reset by email isn't set up yet. Contact naveen@unitywebworks.com." };
  }

  const user = await prisma.user.findUnique({ where: { email } });
  // Same response either way, so the form doesn't reveal which emails exist.
  if (!user) return { sent: true };

  const token = crypto.randomBytes(32).toString("hex");
  await prisma.passwordResetToken.create({
    data: { token, userId: user.id, expiresAt: new Date(Date.now() + 30 * 60 * 1000) },
  });

  await sendEmail(
    user.email,
    "Reset your School ERP password",
    `Reset your password using this link (valid for 30 minutes):\n${baseUrl}/login/reset-password?token=${token}`
  );

  return { sent: true };
}
