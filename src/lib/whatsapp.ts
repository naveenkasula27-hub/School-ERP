import { prisma } from "@/lib/prisma";
import { GRAPH } from "@/lib/meta";
import { open } from "@/lib/secret-box";
import { normalizePhone } from "@/lib/phone";
import { UWW_NUMBER } from "@/lib/uww-number";

// A school on its own number must send with its own token. open() returns null both when
// nothing is stored and when what is stored cannot be decrypted — after an AUTH_SECRET
// change, say — and falling back to the platform token in that second case sends from the
// wrong app, so Meta rejects it with a permission error that looks like nothing at all.
// The shared UnityWebWorks number is the only case the fallback is for, so it is now the
// only case it covers. Returning null makes the send simulate instead, which is visible.
function tokenFor(school: { whatsappPhoneNumberId: string | null; whatsappToken: string | null } | null) {
  const own = open(school?.whatsappToken);
  if (own) return own;
  const onSharedNumber =
    !school?.whatsappPhoneNumberId || school.whatsappPhoneNumberId === UWW_NUMBER.phoneNumberId;
  if (onSharedNumber) return process.env.WHATSAPP_SYSTEM_USER_TOKEN;
  console.error(
    "WhatsApp token unreadable for a school on its own number; it must reconnect WhatsApp.",
    { phoneNumberId: school.whatsappPhoneNumberId }
  );
  return null;
}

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
  const token = tokenFor(school);

  // No number connected yet: simulate, so every feature works end to end before a school
  // goes live. A number IS connected but there is no usable token: that is a real failure
  // and is reported as one. Reporting it as a simulated success hid it completely, since
  // the "messages are simulated" banner only shows when no number is connected.
  if (!school?.whatsappPhoneNumberId) return { success: true, simulated: true };
  if (!token) return { success: false, simulated: false };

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
  const token = tokenFor(school);

  // No number connected yet: simulate, so every feature works end to end before a school
  // goes live. A number IS connected but there is no usable token: that is a real failure
  // and is reported as one. Reporting it as a simulated success hid it completely, since
  // the "messages are simulated" banner only shows when no number is connected.
  if (!school?.whatsappPhoneNumberId) return { success: true, simulated: true };
  if (!token) return { success: false, simulated: false };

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
