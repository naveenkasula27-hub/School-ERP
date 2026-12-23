import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { createRazorpayOrder } from "@/lib/razorpay";
import { takeAttempt } from "@/lib/rate-limit";

// Called from the parent portal's "Pay Now" button. Creates a Razorpay order
// scoped to one of the signed-in parent's own children, for at most what's
// actually due — the amount is never trusted from the request body.

export async function POST(request: Request) {
  const session = await auth();
  const phone = session?.user?.phone;
  const schoolId = session?.user?.schoolId;
  if (session?.user?.role !== "PARENT" || !phone || !schoolId) {
    return NextResponse.json({ error: "Sign in to the parent portal first." }, { status: 401 });
  }

  if (!(await takeAttempt([{ key: `pay-order:${phone}`, max: 10 }]))) {
    return NextResponse.json({ error: "Too many attempts. Please wait a bit." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const studentId = body?.studentId as string | undefined;
  if (!studentId) return NextResponse.json({ error: "studentId is required" }, { status: 400 });

  const student = await prisma.student.findFirst({
    where: { id: studentId, schoolId, guardianPhone: phone, status: "ACTIVE" },
    include: {
      section: { include: { class: { include: { feeStructures: true } } } },
      feePayments: { where: { status: "SUCCESS" } },
    },
  });
  if (!student) return NextResponse.json({ error: "Student not found." }, { status: 404 });

  const expected = student.section
    ? student.section.class.feeStructures.reduce((sum, f) => sum + f.amount, 0)
    : 0;
  const paid = student.feePayments.reduce((sum, p) => sum + p.amount, 0);
  const due = Math.max(expected - paid, 0);
  if (due <= 0) return NextResponse.json({ error: "No fee is due for this student." }, { status: 400 });

  const receipt = `student_${student.id}_${Date.now()}`;
  const order = await createRazorpayOrder(schoolId, due, receipt);
  if (!order.success) {
    return NextResponse.json(
      { error: "Online payment isn't set up for this school yet. Please pay at the school office." },
      { status: 503 }
    );
  }

  const feePayment = await prisma.feePayment.create({
    data: {
      studentId: student.id,
      amount: due,
      mode: "ONLINE",
      status: "PENDING",
      receiptNo: `RCPT-${order.orderId}`,
      razorpayOrderId: order.orderId,
    },
  });

  return NextResponse.json({
    feePaymentId: feePayment.id,
    orderId: order.orderId,
    amount: order.amount,
    keyId: order.keyId,
    studentName: `${student.firstName} ${student.lastName ?? ""}`.trim(),
  });
}
