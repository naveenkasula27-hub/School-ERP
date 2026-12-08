"use server";

import { prisma } from "@/lib/prisma";
import { canManageFees, requireSchoolId } from "@/lib/session";
import { assertStudent } from "@/lib/ownership";
import { sendWhatsAppMessage } from "@/lib/whatsapp";
import { revalidatePath } from "next/cache";

async function requireFeeAccess() {
  const schoolId = await requireSchoolId();
  if (!(await canManageFees())) throw new Error("Only an admin or accountant can do this.");
  return schoolId;
}

export async function recordPayment(formData: FormData) {
  const schoolId = await requireFeeAccess();

  const studentId = formData.get("studentId") as string;
  const amount = parseFloat(formData.get("amount") as string);
  const mode = formData.get("mode") as string;
  const term = (formData.get("term") as string) || null;

  await assertStudent(schoolId, studentId);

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

export async function sendFeeReminder(formData: FormData) {
  const schoolId = await requireFeeAccess();
  const studentId = formData.get("studentId") as string;

  const student = await prisma.student.findFirstOrThrow({
    where: { id: studentId, schoolId },
  });

  const message = `Dear Parent, this is a reminder that the school fee for ${student.firstName} is pending. Please pay at the school office or online at your earliest convenience.`;

  const result = await sendWhatsAppMessage(schoolId, student.guardianPhone, message);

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
  const schoolId = await requireFeeAccess();

  const students = await prisma.student.findMany({
    where: { id: { in: studentIds }, schoolId },
  });

  for (const student of students) {
    const message = `Dear Parent, this is a reminder that the school fee for ${student.firstName} is pending. Please pay at the school office or online at your earliest convenience.`;
    const result = await sendWhatsAppMessage(schoolId, student.guardianPhone, message);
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
