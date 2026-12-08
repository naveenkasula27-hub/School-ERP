"use server";

import { prisma } from "@/lib/prisma";
import { isSchoolAdmin, requireSchoolId } from "@/lib/session";
import { revalidatePath } from "next/cache";

async function requireAdminSchoolId() {
  const schoolId = await requireSchoolId();
  if (!(await isSchoolAdmin())) throw new Error("Only a school admin can change WhatsApp settings.");
  return schoolId;
}

export async function connectWhatsAppNumber(
  phoneNumberId: string,
  wabaId: string,
  displayNumber?: string
) {
  const schoolId = await requireAdminSchoolId();

  const takenByAnother = await prisma.school.count({
    where: { whatsappPhoneNumberId: phoneNumberId, id: { not: schoolId } },
  });
  if (takenByAnother) throw new Error("This number is already connected to another school.");

  await prisma.school.update({
    where: { id: schoolId },
    data: {
      whatsappPhoneNumberId: phoneNumberId,
      whatsappWabaId: wabaId,
      whatsappDisplayNumber: displayNumber || null,
      whatsappConnectedAt: new Date(),
    },
  });

  revalidatePath("/dashboard/settings/whatsapp");
  return { success: true };
}

export async function disconnectWhatsAppNumber() {
  const schoolId = await requireAdminSchoolId();

  await prisma.school.update({
    where: { id: schoolId },
    data: {
      whatsappPhoneNumberId: null,
      whatsappWabaId: null,
      whatsappDisplayNumber: null,
      whatsappConnectedAt: null,
    },
  });

  revalidatePath("/dashboard/settings/whatsapp");
}
