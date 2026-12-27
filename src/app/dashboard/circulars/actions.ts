"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { requireSchoolId } from "@/lib/session";
import { assertSection } from "@/lib/ownership";
import { sendWhatsAppMessage } from "@/lib/whatsapp";
import { revalidatePath } from "next/cache";

async function assertClass(schoolId: string, id: string) {
  const count = await prisma.class.count({ where: { id, schoolId } });
  if (count !== 1) throw new Error("Record not found for this school.");
}

export async function sendCircular(formData: FormData) {
  const schoolId = await requireSchoolId();
  const session = await auth();

  const title = (formData.get("title") as string)?.trim();
  const body = (formData.get("message") as string)?.trim();
  // "all", "class:<id>" or "section:<id>"
  const target = (formData.get("target") as string) || "all";

  if (!title || !body) throw new Error("A circular needs a title and a message.");

  let classId: string | null = null;
  let sectionId: string | null = null;
  let audience = "All parents";

  if (target.startsWith("class:")) {
    classId = target.slice(6);
    await assertClass(schoolId, classId);
    const cls = await prisma.class.findUniqueOrThrow({
      where: { id: classId },
      select: { name: true },
    });
    audience = `Class ${cls.name}`;
  } else if (target.startsWith("section:")) {
    sectionId = target.slice(8);
    await assertSection(schoolId, sectionId);
    const sec = await prisma.section.findUniqueOrThrow({
      where: { id: sectionId },
      select: { name: true, class: { select: { name: true } } },
    });
    audience = `Class ${sec.class.name}-${sec.name}`;
  }

  const students = await prisma.student.findMany({
    where: {
      schoolId,
      status: "ACTIVE",
      ...(sectionId ? { sectionId } : {}),
      ...(classId ? { section: { classId } } : {}),
    },
    select: { guardianPhone: true },
  });

  // One parent can have several children in the school; they should get the
  // circular once, not once per child.
  const phones = [...new Set(students.map((s) => s.guardianPhone).filter(Boolean))];

  const message = `${title}\n\n${body}`;
  let sentCount = 0;
  let failedCount = 0;

  for (const phone of phones) {
    const result = await sendWhatsAppMessage(schoolId, phone, message);
    if (result.success) sentCount++;
    else failedCount++;

    await prisma.whatsAppLog.create({
      data: {
        schoolId,
        toPhone: phone,
        type: "ANNOUNCEMENT",
        message,
        success: result.success,
      },
    });
  }

  await prisma.circular.create({
    data: {
      schoolId,
      title,
      message: body,
      classId,
      sectionId,
      audience,
      sentCount,
      failedCount,
      sentById: session?.user?.id ?? null,
    },
  });

  revalidatePath("/dashboard/circulars");
  revalidatePath("/dashboard/whatsapp");
}
