"use server";

import { prisma } from "@/lib/prisma";
import { requireSchoolId } from "@/lib/session";
import { assertSection, assertSubjects } from "@/lib/ownership";
import { sendWhatsAppMessage } from "@/lib/whatsapp";
import { revalidatePath } from "next/cache";

export async function createHomework(formData: FormData) {
  const schoolId = await requireSchoolId();

  const sectionId = formData.get("sectionId") as string;
  const subjectId = formData.get("subjectId") as string;
  const title = formData.get("title") as string;
  const description = (formData.get("description") as string) || null;
  const dueDate = new Date(formData.get("dueDate") as string);

  await assertSection(schoolId, sectionId);
  await assertSubjects(schoolId, [subjectId]);

  const homework = await prisma.homework.create({
    data: { sectionId, subjectId, title, description, dueDate },
    include: { subject: true },
  });

  // Notify parents in this section on WhatsApp.
  const students = await prisma.student.findMany({
    where: { sectionId, status: "ACTIVE" },
  });

  const message = `Homework for ${homework.subject.name}: ${title}. Due ${dueDate.toLocaleDateString("en-IN")}.`;

  for (const student of students) {
    const result = await sendWhatsAppMessage(schoolId, student.guardianPhone, message);
    await prisma.whatsAppLog.create({
      data: {
        schoolId,
        toPhone: student.guardianPhone,
        type: "ANNOUNCEMENT",
        message,
        success: result.success,
      },
    });
  }

  revalidatePath("/dashboard/homework");
  revalidatePath("/dashboard/whatsapp");
}
