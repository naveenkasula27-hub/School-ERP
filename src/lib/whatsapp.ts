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

// Sends a WhatsApp Flow: a form the parent fills in inside WhatsApp, with no app and
// no website. The flow token comes back with the submission and names the row it
// belongs to. `data` pre-fills the first screen, which is how the parent sees their
// own children in the dropdown rather than typing a name.
export async function sendWhatsAppFlow(
  schoolId: string,
  toPhone: string,
  flow: {
    flowId: string;
    flowToken: string;
    screen: string;
    cta: string;
    body: string;
    footer?: string;
    data?: Record<string, unknown>;
  }
) {
  const school = await prisma.school.findUnique({
    where: { id: schoolId },
    select: { whatsappPhoneNumberId: true, whatsappToken: true },
  });
  const token = open(school?.whatsappToken) ?? process.env.WHATSAPP_SYSTEM_USER_TOKEN;

  if (!token || !school?.whatsappPhoneNumberId) {
    return { success: true, simulated: true };
  }

  try {
    const res = await fetch(`${GRAPH}/${school.whatsappPhoneNumberId}/messages`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: normalizePhone(toPhone),
        type: "interactive",
        interactive: {
          type: "flow",
          body: { text: flow.body },
          ...(flow.footer ? { footer: { text: flow.footer } } : {}),
          action: {
            name: "flow",
            parameters: {
              flow_message_version: "3",
              flow_token: flow.flowToken,
              flow_id: flow.flowId,
              flow_cta: flow.cta,
              flow_action: "navigate",
              flow_action_payload: { screen: flow.screen, ...(flow.data ? { data: flow.data } : {}) },
            },
          },
        },
      }),
    });

    if (!res.ok) {
      console.error("WhatsApp flow send failed:", res.status, await res.text());
      return { success: false, simulated: false };
    }
    return { success: true, simulated: false };
  } catch (err) {
    console.error("WhatsApp flow send error:", err);
    return { success: false, simulated: false };
  }
}
