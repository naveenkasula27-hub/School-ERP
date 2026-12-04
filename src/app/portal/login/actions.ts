"use server";

import { prisma } from "@/lib/prisma";
import { signIn } from "@/auth";
import { AuthError } from "next-auth";

async function sendViaWhatsApp(toPhone: string, message: string) {
  // TODO: replace with real WhatsApp Business API call (Meta Cloud API / n8n webhook)
  return { success: true };
}

export async function requestOtp(
  _prevState: { error?: string; sent?: boolean; devOtp?: string; phone?: string } | undefined,
  formData: FormData
) {
  const phone = formData.get("phone") as string;

  const student = await prisma.student.findFirst({
    where: { guardianPhone: phone, status: "ACTIVE" },
  });

  if (!student) {
    return { error: "No student found for this WhatsApp number. Please check with the school office." };
  }

  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

  await prisma.otpCode.create({
    data: { phone, code, schoolId: student.schoolId, expiresAt },
  });

  const message = `Your School ERP Parent Portal login code is ${code}. It expires in 5 minutes.`;
  await sendViaWhatsApp(phone, message);
  await prisma.whatsAppLog.create({
    data: {
      schoolId: student.schoolId,
      toPhone: phone,
      type: "ANNOUNCEMENT",
      message,
      success: true,
    },
  });

  // No real WhatsApp sending is wired up yet, so the code is surfaced here
  // for the demo. In production, remove `devOtp` from the response.
  return { sent: true, devOtp: code, phone };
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
      return { error: "Invalid or expired code. Please request a new one." };
    }
    throw error;
  }
}
