import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { answerParentQuery } from "@/lib/ai-assistant";

// Production entry point: point your WhatsApp Business API (Meta Cloud API)
// or n8n webhook here. It receives inbound parent messages, looks up which
// school the number belongs to, generates an AI reply, logs it, and returns
// the reply text for your WhatsApp sender step to deliver.
//
// Expected body: { schoolId: string, phone: string, message: string }
// (In a real Meta webhook you'd resolve schoolId from the receiving
// WhatsApp Business number instead of trusting the caller.)

export async function POST(request: Request) {
  // Relay callers (such as n8n) must send the shared secret. Closed when unset.
  const secret = process.env.WHATSAPP_RELAY_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Not authorised" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);

  if (!body?.schoolId || !body?.phone || !body?.message) {
    return NextResponse.json(
      { error: "schoolId, phone and message are required" },
      { status: 400 }
    );
  }

  const { schoolId, phone, message } = body as {
    schoolId: string;
    phone: string;
    message: string;
  };

  const result = await answerParentQuery(schoolId, phone, message);

  await prisma.whatsAppLog.create({
    data: {
      schoolId,
      toPhone: phone,
      type: "AI_REPLY",
      message: result.reply,
      success: true,
    },
  });

  return NextResponse.json({ reply: result.reply, usedAi: result.usedAi });
}
