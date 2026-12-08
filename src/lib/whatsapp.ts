import { prisma } from "@/lib/prisma";
import { GRAPH } from "@/lib/meta";
import { open } from "@/lib/secret-box";
import { normalizePhone } from "@/lib/phone";

// Sends a WhatsApp message from the school's own connected number, using the access
// token saved when the school connected. Numbers connected before tokens were saved
// fall back to the platform System User token.
//
// If a school hasn't connected a number yet, the send is simulated so every feature
// still works end-to-end before a school's number is live.
export async function sendWhatsAppMessage(schoolId: string, toPhone: string, message: string) {
  const school = await prisma.school.findUnique({
    where: { id: schoolId },
    select: { whatsappPhoneNumberId: true, whatsappToken: true },
  });
  const token = open(school?.whatsappToken) ?? process.env.WHATSAPP_SYSTEM_USER_TOKEN;

  if (!token || !school?.whatsappPhoneNumberId) {
    return { success: true, simulated: true };
  }

  try {
    const res = await fetch(
      `${GRAPH}/${school.whatsappPhoneNumberId}/messages`,
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: normalizePhone(toPhone),
          type: "text",
          text: { body: message },
        }),
      }
    );

    if (!res.ok) {
      console.error("WhatsApp send failed:", res.status, await res.text());
      return { success: false, simulated: false };
    }

    return { success: true, simulated: false };
  } catch (err) {
    console.error("WhatsApp send error:", err);
    return { success: false, simulated: false };
  }
}
