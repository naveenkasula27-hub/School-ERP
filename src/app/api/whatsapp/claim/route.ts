import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { normalizePhone } from "@/lib/phone";

// Asked by the UWW WhatsApp Hub, which receives every incoming message for the shared
// UnityWebWorks number: "is the sender one of this school's parents?" Only then does
// the Hub pass the message to the ERP.

function fromHub(header: string | null) {
  const key = process.env.HUB_SHARED_SECRET ?? "";
  if (key.length < 32 || !header) return false;
  const a = crypto.createHash("sha256").update(header).digest();
  const b = crypto.createHash("sha256").update(key).digest();
  return crypto.timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  if (!fromHub(request.headers.get("x-hub-key"))) {
    return NextResponse.json({ error: "Rejected" }, { status: 401 });
  }
  const body = await request.json().catch(() => null);
  const phone = normalizePhone(String(body?.phone ?? ""));
  const phoneNumberId = String(body?.phoneNumberId ?? "");
  if (!/^\d{8,15}$/.test(phone) || !/^\d{6,30}$/.test(phoneNumberId)) {
    return NextResponse.json({ claim: false });
  }

  const school = await prisma.school.findFirst({
    where: { whatsappPhoneNumberId: phoneNumberId },
    select: { id: true },
  });
  if (!school) return NextResponse.json({ claim: false });

  const students = await prisma.student.findMany({
    where: { schoolId: school.id, status: "ACTIVE" },
    select: { guardianPhone: true },
  });
  const isParent = students.some((s) => normalizePhone(s.guardianPhone) === phone);
  if (!isParent) return NextResponse.json({ claim: false });

  // When this person also talks to other UWW products, the Hub gives the message to
  // whichever product messaged them last. AI replies don't count: they answer the
  // parent rather than start anything.
  const recent = await prisma.whatsAppLog.findMany({
    where: { schoolId: school.id, success: true, type: { not: "AI_REPLY" } },
    orderBy: { sentAt: "desc" },
    take: 500,
    select: { toPhone: true, sentAt: true },
  });
  const last = recent.find((log) => normalizePhone(log.toPhone) === phone);
  return NextResponse.json({ claim: "phone", at: last?.sentAt.toISOString() ?? null });
}
