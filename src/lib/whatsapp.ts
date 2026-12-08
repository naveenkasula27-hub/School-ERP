import { prisma } from "@/lib/prisma";

// Sends a WhatsApp message on behalf of a specific school, using that
// school's own WhatsApp Business phone number (connected via Meta Embedded
// Signup — see /dashboard/settings/whatsapp). All connected numbers share
// one platform-level System User access token (WHATSAPP_SYSTEM_USER_TOKEN),
// which Meta grants access to every number a school connects through our
// Tech Provider app.
//
// If a school hasn't connected a WhatsApp number yet, this falls back to a
// simulated send (same honest-demo pattern used for OTP and password reset)
// so every feature still works end-to-end before a school's number is live.
export async function sendWhatsAppMessage(schoolId: string, toPhone: string, message: string) {
  const token = process.env.WHATSAPP_SYSTEM_USER_TOKEN;

  const school = await prisma.school.findUnique({
    where: { id: schoolId },
    select: { whatsappPhoneNumberId: true },
  });

  if (!token || !school?.whatsappPhoneNumberId) {
    return { success: true, simulated: true };
  }

  try {
    const res = await fetch(
      `https://graph.facebook.com/v21.0/${school.whatsappPhoneNumberId}/messages`,
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: toPhone.replace(/\D/g, ""),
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
