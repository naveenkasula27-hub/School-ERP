"use server";

import { prisma } from "@/lib/prisma";
import { requireSchoolId } from "@/lib/session";
import { revalidatePath } from "next/cache";

export async function connectWhatsAppNumber(
  phoneNumberId: string,
  wabaId: string,
  displayNumber?: string
) {
  const schoolId = await requireSchoolId();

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
  const schoolId = await requireSchoolId();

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
