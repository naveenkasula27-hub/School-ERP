import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyRazorpayWebhook } from "@/lib/razorpay";

// Each school's own Razorpay account sends events here (URL + secret shown on
// /dashboard/settings/payments). schoolId comes from the query string because
// every school has a separate Razorpay account with its own webhook secret.

export async function POST(request: Request) {
  const schoolId = new URL(request.url).searchParams.get("schoolId");
  if (!schoolId) return new NextResponse("Bad request", { status: 400 });

  const raw = await request.text();
  const signature = request.headers.get("x-razorpay-signature");
  if (!(await verifyRazorpayWebhook(schoolId, raw, signature))) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  const body = JSON.parse(raw);
  const event = body?.event as string | undefined;
  const entity = body?.payload?.payment?.entity as
    | { id?: string; order_id?: string }
    | undefined;
  if (!entity?.order_id) return NextResponse.json({ ok: true });

  const payment = await prisma.feePayment.findUnique({ where: { razorpayOrderId: entity.order_id } });
  if (!payment || payment.status !== "PENDING") return NextResponse.json({ ok: true });

  if (event === "payment.captured") {
    try {
      await prisma.feePayment.update({
        where: { id: payment.id },
        data: { status: "SUCCESS", razorpayPaymentId: entity.id },
      });
    } catch {
      // Already updated concurrently by the browser-side verify call.
    }
  } else if (event === "payment.failed") {
    await prisma.feePayment.update({ where: { id: payment.id }, data: { status: "FAILED" } });
  }

  return NextResponse.json({ ok: true });
}
