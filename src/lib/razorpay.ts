import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { open } from "@/lib/secret-box";

const API = "https://api.razorpay.com/v1";

async function schoolKeys(schoolId: string) {
  const school = await prisma.school.findUnique({
    where: { id: schoolId },
    select: { razorpayKeyId: true, razorpayKeySecret: true, razorpayWebhookSecret: true },
  });
  const keySecret = open(school?.razorpayKeySecret);
  if (!school?.razorpayKeyId || !keySecret) return null;
  return {
    keyId: school.razorpayKeyId,
    keySecret,
    webhookSecret: open(school.razorpayWebhookSecret),
  };
}

export async function isRazorpayConnected(schoolId: string) {
  return (await schoolKeys(schoolId)) !== null;
}

// Amount is rupees; Razorpay's API wants paise.
export async function createRazorpayOrder(
  schoolId: string,
  amountRupees: number,
  receipt: string
) {
  const keys = await schoolKeys(schoolId);
  if (!keys) return { success: false as const, reason: "not_connected" as const };

  const auth = Buffer.from(`${keys.keyId}:${keys.keySecret}`).toString("base64");

  try {
    const res = await fetch(`${API}/orders`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Basic ${auth}`,
      },
      body: JSON.stringify({
        amount: Math.round(amountRupees * 100),
        currency: "INR",
        receipt,
      }),
    });

    if (!res.ok) {
      console.error("Razorpay order create failed:", res.status, await res.text());
      return { success: false as const, reason: "api_error" as const };
    }

    const order = (await res.json()) as { id: string; amount: number };
    return { success: true as const, orderId: order.id, keyId: keys.keyId, amount: order.amount };
  } catch (err) {
    console.error("Razorpay order create error:", err);
    return { success: false as const, reason: "api_error" as const };
  }
}

// Verifies the checkout-handler signature Razorpay returns to the browser
// after a successful payment: HMAC-SHA256("order_id|payment_id", keySecret).
export async function verifyRazorpaySignature(
  schoolId: string,
  orderId: string,
  paymentId: string,
  signature: string
) {
  const keys = await schoolKeys(schoolId);
  if (!keys) return false;

  const expected = crypto
    .createHmac("sha256", keys.keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  if (!signature || signature.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}

// Verifies a Razorpay server webhook body against that school's own webhook
// secret (set on the Online Payments settings page, matching what's entered
// in that school's Razorpay dashboard webhook config).
export async function verifyRazorpayWebhook(
  schoolId: string,
  rawBody: string,
  signature: string | null
) {
  const keys = await schoolKeys(schoolId);
  if (!keys?.webhookSecret || !signature) return false;

  const expected = crypto.createHmac("sha256", keys.webhookSecret).update(rawBody).digest("hex");
  if (expected.length !== signature.length) return false;
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}
