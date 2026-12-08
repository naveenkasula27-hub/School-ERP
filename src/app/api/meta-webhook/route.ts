import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { answerParentQuery } from "@/lib/ai-assistant";
import { sendWhatsAppMessage } from "@/lib/whatsapp";

// Real Meta WhatsApp Cloud API webhook — set this as the Callback URL under
// Meta > your app > WhatsApp > Configuration > Webhooks, subscribed to the
// "messages" field. Each school's own phone_number_id (saved when they
// connect via /dashboard/settings/whatsapp) is used to find which school an
// inbound message belongs to.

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

  const change = body?.entry?.[0]?.changes?.[0]?.value;
  const phoneNumberId: string | undefined = change?.metadata?.phone_number_id;
  const incoming = change?.messages?.[0];

  // Status callbacks (delivered/read receipts) and non-message changes have
  // no `messages` array — nothing to reply to, just acknowledge.
  if (!phoneNumberId || !incoming) {
    return NextResponse.json({ ok: true });
  }

  const fromPhone: string = incoming.from;
  const text: string = incoming.text?.body ?? "";

  const school = await prisma.school.findFirst({
    where: { whatsappPhoneNumberId: phoneNumberId },
  });

  if (!school || !text) {
    return NextResponse.json({ ok: true });
  }

  const result = await answerParentQuery(school.id, fromPhone, text);
  const sendResult = await sendWhatsAppMessage(school.id, fromPhone, result.reply);

  await prisma.whatsAppLog.create({
    data: {
      schoolId: school.id,
      toPhone: fromPhone,
      type: "AI_REPLY",
      message: result.reply,
      success: sendResult.success,
    },
  });

  return NextResponse.json({ ok: true });
}
