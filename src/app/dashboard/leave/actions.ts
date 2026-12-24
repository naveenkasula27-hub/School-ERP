"use server";

import { prisma } from "@/lib/prisma";
import { requireSchoolId } from "@/lib/session";
import { sendWhatsAppMessage } from "@/lib/whatsapp";
import { dayRange } from "@/lib/leave";
import { revalidatePath } from "next/cache";

// A teacher approving or rejecting a leave application. The parent is told on
// WhatsApp either way, on the same thread they applied from.
export async function decideLeave(formData: FormData) {
  const schoolId = await requireSchoolId();
  const id = String(formData.get("id") ?? "");
  const decision = String(formData.get("decision") ?? "");
  if (decision !== "APPROVED" && decision !== "REJECTED") return;

  // Scoped to this school, so an id from another school's page does nothing.
  const application = await prisma.leaveApplication.findFirst({
    where: { id, schoolId, status: "PENDING" },
    include: { student: { select: { firstName: true, lastName: true } } },
  });
  if (!application) return;

  await prisma.leaveApplication.update({
    where: { id: application.id },
    data: { status: decision, decidedAt: new Date() },
  });

  const name = [application.student.firstName, application.student.lastName]
    .filter(Boolean)
    .join(" ");
  const dates = dayRange(application.fromDate, application.toDate);
  const message =
    decision === "APPROVED"
      ? `The leave for ${name} on ${dates} has been approved by the school. Thank you for informing us.`
      : `The school could not approve the leave for ${name} on ${dates}. Please call the school office or speak to the class teacher.`;

  const sent = await sendWhatsAppMessage(schoolId, application.appliedFrom, message);
  await prisma.whatsAppLog.create({
    data: {
      schoolId,
      toPhone: application.appliedFrom,
      type: "LEAVE_DECISION",
      message,
      success: sent.success,
    },
  });

  revalidatePath("/dashboard/leave");
  revalidatePath("/dashboard/whatsapp");
}

// Marks the approved days absent in one go, so the register matches what the school
// agreed to and no absence alert is sent for a day the parent already told us about.
export async function markLeaveOnRegister(formData: FormData) {
  const schoolId = await requireSchoolId();
  const id = String(formData.get("id") ?? "");

  const application = await prisma.leaveApplication.findFirst({
    where: { id, schoolId, status: "APPROVED" },
    include: { student: { select: { id: true, sectionId: true } } },
  });
  const sectionId = application?.student.sectionId;
  if (!application || !sectionId) return;

  for (
    let day = new Date(application.fromDate);
    day <= application.toDate;
    day = new Date(day.getTime() + 86_400_000)
  ) {
    const date = new Date(day);
    const record = await prisma.attendanceRecord.upsert({
      where: { sectionId_date: { sectionId, date } },
      update: {},
      create: { sectionId, date },
    });
    await prisma.attendanceEntry.upsert({
      where: {
        attendanceRecordId_studentId: {
          attendanceRecordId: record.id,
          studentId: application.student.id,
        },
      },
      // notifiedParent stops the absence alert: the parent told us, so telling them
      // their child was absent would be noise.
      update: { status: "ABSENT", notifiedParent: true },
      create: {
        attendanceRecordId: record.id,
        studentId: application.student.id,
        status: "ABSENT",
        notifiedParent: true,
      },
    });
  }

  revalidatePath("/dashboard/leave");
  revalidatePath("/dashboard/attendance");
}
