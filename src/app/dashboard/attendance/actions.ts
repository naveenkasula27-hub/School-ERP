"use server";

import { prisma } from "@/lib/prisma";
import { requireSchoolId } from "@/lib/session";
import { assertSection } from "@/lib/ownership";
import { sendWhatsAppMessage } from "@/lib/whatsapp";
import { revalidatePath } from "next/cache";

export async function markAttendance(formData: FormData) {
  const schoolId = await requireSchoolId();

  const sectionId = formData.get("sectionId") as string;
  const dateStr = formData.get("date") as string;
  const date = new Date(dateStr);
  await assertSection(schoolId, sectionId);

  const students = await prisma.student.findMany({
    where: { sectionId, status: "ACTIVE" },
  });

  const record = await prisma.attendanceRecord.upsert({
    where: { sectionId_date: { sectionId, date } },
    update: {},
    create: { sectionId, date },
  });

  for (const student of students) {
    const status = (formData.get(`status_${student.id}`) as string) || "PRESENT";

    await prisma.attendanceEntry.upsert({
      where: {
        attendanceRecordId_studentId: {
          attendanceRecordId: record.id,
          studentId: student.id,
        },
      },
      update: { status: status as "PRESENT" | "ABSENT" | "LATE" | "HALF_DAY" },
      create: {
        attendanceRecordId: record.id,
        studentId: student.id,
        status: status as "PRESENT" | "ABSENT" | "LATE" | "HALF_DAY",
      },
    });

    if (status === "ABSENT") {
      const message = `Dear Parent, your ward ${student.firstName} was marked absent today (${dateStr}). Please contact the class teacher if this is incorrect.`;
      const result = await sendWhatsAppMessage(schoolId, student.guardianPhone, message);
      await prisma.whatsAppLog.create({
        data: {
          schoolId,
          toPhone: student.guardianPhone,
          type: "ABSENCE_ALERT",
          message,
          success: result.success,
        },
      });
      await prisma.attendanceEntry.update({
        where: {
          attendanceRecordId_studentId: {
            attendanceRecordId: record.id,
            studentId: student.id,
          },
        },
        data: { notifiedParent: true },
      });
    }
  }

  revalidatePath("/dashboard/attendance");
  revalidatePath("/dashboard/whatsapp");
}
