import { NextResponse, after } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { answerParentQuery } from "@/lib/ai-assistant";
import { sendWhatsAppMessage } from "@/lib/whatsapp";
import { takeAttempt } from "@/lib/rate-limit";
import { isAskingForLeave } from "@/lib/leave";
import { offerLeaveForm, recordSubmission } from "@/lib/leave-flow";

// Meta WhatsApp Cloud API webhook. Connecting a number (/dashboard/settings/whatsapp)
// points that school's WhatsApp account here, without touching the app-wide webhook
// other products use. The phone_number_id tells which school a message belongs to.

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  if (mode === "subscribe" && token === process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN) {
    return new NextResponse(challenge, { status: 200 });
  }
  return new NextResponse("Forbidden", { status: 403 });
}

// Meta signs each delivery with the app secret. With no secret set, reject everything.
function signedByMeta(raw: string, header: string | null) {
  const secret = process.env.META_APP_SECRET;
  if (!secret || !header) return false;
  const expected = Buffer.from("sha256=" + crypto.createHmac("sha256", secret).update(raw).digest("hex"));
  const received = Buffer.from(header);
  return received.length === expected.length && crypto.timingSafeEqual(received, expected);
}

// For the shared UnityWebWorks number, deliveries come from the UWW WhatsApp Hub
// (a separate project), which passes on only this school's parents' messages and
// signs them with the same app secret. See /api/whatsapp/claim.
// nfm_reply is what a submitted WhatsApp Flow comes back as.
type Incoming = {
  id?: string;
  from?: string;
  text?: { body?: string };
  interactive?: { type?: string; nfm_reply?: { response_json?: string } };
};

export async function POST(request: Request) {
  const raw = await request.text();
  if (!signedByMeta(raw, request.headers.get("x-hub-signature-256"))) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return new NextResponse("Bad request", { status: 400 });
  }

  const batches: { phoneNumberId: string; messages: Incoming[] }[] = [];
  for (const entry of body?.entry ?? []) {
    for (const change of entry?.changes ?? []) {
      const phoneNumberId = change?.value?.metadata?.phone_number_id;
      // Delivery and read receipts have no `messages` array.
      const messages = change?.value?.messages;
      if (phoneNumberId && messages?.length) batches.push({ phoneNumberId, messages });
    }
  }

  // Meta retries slow deliveries, which would send duplicate replies, so acknowledge first.
  after(async () => {
    for (const { phoneNumberId, messages } of batches) {
      const school = await prisma.school.findFirst({ where: { whatsappPhoneNumberId: phoneNumberId } });
      if (!school) continue;
      for (const incoming of messages) {
        await handle(school.id, incoming);
      }
    }
  });

  return NextResponse.json({ ok: true });
}

async function handle(schoolId: string, incoming: Incoming) {
  const fromPhone = incoming.from;
  if (!fromPhone) return;

  // A submitted leave form. It is a form this school sent, so it is answered here
  // rather than passed to the assistant, which only answers questions.
  const submitted = incoming.interactive?.nfm_reply?.response_json;
  if (submitted) {
    if (!(await takeAttempt([{ key: `wa-leave:${schoolId}:${fromPhone}`, max: 20 }]))) return;
    await recordSubmission(schoolId, fromPhone, submitted, String(incoming.id ?? ""));
    return;
  }

  // An interactive message that is not a flow reply would otherwise vanish silently.
  if (incoming.interactive && !incoming.text?.body) {
    console.error(`Unhandled interactive message of type ${incoming.interactive.type ?? "unknown"}`);
    return;
  }

  await reply(schoolId, fromPhone, incoming.text?.body);
}

async function reply(schoolId: string, fromPhone: string, text?: string) {
  if (!text) return;
  // Caps AI cost if one number floods the school.
  if (!(await takeAttempt([{ key: `wa-reply:${schoolId}:${fromPhone}`, max: 20 }]))) return;

  // A parent saying their child will be away is asking to apply for leave, not asking
  // a question. Give them the form; anything else still goes to the assistant.
  if (isAskingForLeave(text) && (await offerLeaveForm(schoolId, fromPhone))) return;

  const result = await answerParentQuery(schoolId, fromPhone, text);
  // The number may be shared with other UnityWebWorks products, so only parents get a reply.
  if (result.matchedStudents.length === 0) return;
  const sendResult = await sendWhatsAppMessage(schoolId, fromPhone, result.reply);

  await prisma.whatsAppLog.create({
    data: {
      schoolId,
      toPhone: fromPhone,
      type: "AI_REPLY",
      message: result.reply,
      success: sendResult.success,
    },
  });
}
