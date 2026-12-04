"use server";

import { prisma } from "@/lib/prisma";
import { requireSchoolId } from "@/lib/session";
import { answerParentQuery } from "@/lib/ai-assistant";
import { revalidatePath } from "next/cache";

export async function testAssistant(
  _prevState: { reply: string; usedAi: boolean } | undefined,
  formData: FormData
) {
  const schoolId = await requireSchoolId();

  const phone = formData.get("phone") as string;
  const message = formData.get("message") as string;

  const result = await answerParentQuery(schoolId, phone, message);

  await prisma.whatsAppLog.create({
    data: {
      schoolId,
      toPhone: phone,
      type: "AI_REPLY",
      message: `Q: ${message}\nA: ${result.reply}`,
      success: true,
    },
  });

  revalidatePath("/dashboard/whatsapp");

  return { reply: result.reply, usedAi: result.usedAi };
}
