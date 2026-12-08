"use server";

import { prisma } from "@/lib/prisma";
import { signIn } from "@/auth";
import { AuthError } from "next-auth";
import { sendWhatsAppMessage } from "@/lib/whatsapp";
import { isDemoSchool } from "@/lib/demo";
import crypto from "crypto";
import { headers } from "next/headers";
import { clientIp, takeAttempt } from "@/lib/rate-limit";

export async function requestOtp(
  _prevState: { error?: string; sent?: boolean; devOtp?: string; phone?: string } | undefined,
  formData: FormData
) {
  const phone = formData.get("phone") as string;

  const allowed = await takeAttempt([
    { key: `otp-send:${phone}`, max: 5 },
    { key: `otp-send-ip:${clientIp(await headers())}`, max: 20 },
  ]);
  if (!allowed) {
    return { error: "Too many code requests. Please wait 15 minutes and try again." };
  }

  const student = await prisma.student.findFirst({
    where: { guardianPhone: phone, status: "ACTIVE" },
  });

  if (!student) {
    return { error: "No student found for this WhatsApp number. Please check with the school office." };
  }

  const code = crypto.randomInt(100000, 1000000).toString();
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

  await prisma.otpCode.create({
    data: { phone, code, schoolId: student.schoolId, expiresAt },
  });

  const message = `Your School ERP Parent Portal login code is ${code}. It expires in 5 minutes.`;
  const demo = await isDemoSchool(student.schoolId);
  const result = demo ? null : await sendWhatsAppMessage(student.schoolId, phone, message);
  const delivered = !!result && result.success && !result.simulated;
  await prisma.whatsAppLog.create({
    data: {
      schoolId: student.schoolId,
      toPhone: phone,
      type: "ANNOUNCEMENT",
      // Staff and the portal can read this log, so the code is never stored in it.
      message: "Parent Portal login code requested.",
      success: demo || delivered,
    },
  });

  if (!demo && !delivered) {
    return { error: "We couldn't send the code on WhatsApp. Please contact the school office." };
  }

  return { sent: true, devOtp: demo ? code : undefined, phone };
}

export async function verifyOtp(
  _prevState: { error?: string } | undefined,
  formData: FormData
) {
  const phone = formData.get("phone") as string;
  const otp = formData.get("otp") as string;

  try {
    await signIn("parent-otp", {
      phone,
      otp,
      redirectTo: "/portal",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Invalid or expired code. After 5 wrong tries, wait 15 minutes." };
    }
    throw error;
  }
}
