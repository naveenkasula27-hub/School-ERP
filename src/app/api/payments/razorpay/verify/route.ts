import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { verifyRazorpaySignature } from "@/lib/razorpay";
import { revalidatePath } from "next/cache";

// Called by the browser right after Razorpay Checkout reports success. The
// webhook (route.ts in ../webhook) is the authoritative confirmation when a
// school has one configured; this just lets the parent portal update
// instantly without waiting on it, and still exists as the only confirmation
// when no webhook secret is set.

export async function POST(request: Request) {
  const session = await auth();
  const phone = session?.user?.phone;
  const schoolId = session?.user?.schoolId;
  if (session?.user?.role !== "PARENT" || !phone || !schoolId) {
    return NextResponse.json({ error: "Sign in to the parent portal first." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const feePaymentId = body?.feePaymentId as string | undefined;
  const orderId = body?.razorpay_order_id as string | undefined;
  const paymentId = body?.razorpay_payment_id as string | undefined;
  const signature = body?.razorpay_signature as string | undefined;
  if (!feePaymentId || !orderId || !paymentId || !signature) {
    return NextResponse.json({ error: "Missing payment details." }, { status: 400 });
  }

  const payment = await prisma.feePayment.findFirst({
    where: { id: feePaymentId, razorpayOrderId: orderId, student: { schoolId, guardianPhone: phone } },
  });
  if (!payment) return NextResponse.json({ error: "Payment not found." }, { status: 404 });
  if (payment.status === "SUCCESS") return NextResponse.json({ ok: true }); // already confirmed, e.g. by the webhook

  const valid = await verifyRazorpaySignature(schoolId, orderId, paymentId, signature);
  if (!valid) {
    await prisma.feePayment.update({ where: { id: payment.id }, data: { status: "FAILED" } });
    return NextResponse.json({ error: "Payment could not be verified." }, { status: 400 });
  }

  try {
    await prisma.feePayment.update({
      where: { id: payment.id },
      data: { status: "SUCCESS", razorpayPaymentId: paymentId },
    });
  } catch {
    // Already updated concurrently by the webhook — fine, same outcome.
  }

  revalidatePath("/portal");
  return NextResponse.json({ ok: true });
}
