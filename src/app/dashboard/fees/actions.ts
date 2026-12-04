"use server";

import { prisma } from "@/lib/prisma";
import { requireSchoolId } from "@/lib/session";
import { revalidatePath } from "next/cache";

export async function recordPayment(formData: FormData) {
  await requireSchoolId();

  const studentId = formData.get("studentId") as string;
  const amount = parseFloat(formData.get("amount") as string);
  const mode = formData.get("mode") as string;
  const term = (formData.get("term") as string) || null;

  const receiptNo = `RCPT-${Date.now()}`;

  await prisma.feePayment.create({
    data: {
      studentId,
      amount,
      mode: mode as "CASH" | "UPI" | "CARD" | "BANK_TRANSFER" | "ONLINE",
      term,
      receiptNo,
    },
  });

  revalidatePath("/dashboard/fees");
  revalidatePath(`/dashboard/students/${studentId}`);
}

// Simulated WhatsApp send — logs the message. Swap the inner `sendViaWhatsApp`
// call for a real WhatsApp Business API request once credentials are set up.
async function sendViaWhatsApp(toPhone: string, message: string) {
  // TODO: replace with real WhatsApp Business API call (Meta Cloud API / n8n webhook)
  return { success: true };
}

export async function sendFeeReminder(formData: FormData) {
  const schoolId = await requireSchoolId();
  const studentId = formData.get("studentId") as string;

  const student = await prisma.student.findUniqueOrThrow({
    where: { id: studentId },
  });

  const message = `Dear Parent, this is a reminder that the school fee for ${student.firstName} is pending. Please pay at the school office or online at your earliest convenience.`;

  const result = await sendViaWhatsApp(student.guardianPhone, message);

  await prisma.whatsAppLog.create({
    data: {
      schoolId,
      toPhone: student.guardianPhone,
      type: "FEE_REMINDER",
      message,
      success: result.success,
    },
  });

  revalidatePath("/dashboard/fees");
  revalidatePath("/dashboard/whatsapp");
}

export async function sendBulkFeeReminders(studentIds: string[]) {
  const schoolId = await requireSchoolId();

  const students = await prisma.student.findMany({
    where: { id: { in: studentIds } },
  });

  for (const student of students) {
    const message = `Dear Parent, this is a reminder that the school fee for ${student.firstName} is pending. Please pay at the school office or online at your earliest convenience.`;
    const result = await sendViaWhatsApp(student.guardianPhone, message);
    await prisma.whatsAppLog.create({
      data: {
        schoolId,
        toPhone: student.guardianPhone,
        type: "FEE_REMINDER",
        message,
        success: result.success,
      },
    });
  }

  revalidatePath("/dashboard/fees");
  revalidatePath("/dashboard/whatsapp");
}
