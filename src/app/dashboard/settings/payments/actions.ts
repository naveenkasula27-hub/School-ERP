"use server";

import { prisma } from "@/lib/prisma";
import { isSchoolAdmin, requireSchoolId } from "@/lib/session";
import { seal } from "@/lib/secret-box";
import { revalidatePath } from "next/cache";

const NOT_ADMIN = "Only a school admin can change payment settings.";

type ConnectRazorpayState = { error?: string; done?: boolean };

export async function connectRazorpay(
  _prevState: ConnectRazorpayState | undefined,
  formData: FormData
): Promise<ConnectRazorpayState> {
  const schoolId = await requireSchoolId();
  if (!(await isSchoolAdmin())) return { error: NOT_ADMIN };

  const keyId = (formData.get("keyId") as string)?.trim();
  const keySecret = (formData.get("keySecret") as string)?.trim();
  const webhookSecret = (formData.get("webhookSecret") as string)?.trim();

  if (!keyId || !keySecret) {
    return { error: "Key ID and Key Secret are both required." };
  }
  if (!/^rzp_(test|live)_/.test(keyId)) {
    return { error: "That doesn't look like a Razorpay Key ID (should start with rzp_test_ or rzp_live_)." };
  }

  await prisma.school.update({
    where: { id: schoolId },
    data: {
      razorpayKeyId: keyId,
      razorpayKeySecret: seal(keySecret),
      razorpayWebhookSecret: webhookSecret ? seal(webhookSecret) : null,
      razorpayConnectedAt: new Date(),
    },
  });

  revalidatePath("/dashboard/settings/payments");
  return { done: true };
}

export async function disconnectRazorpay() {
  const schoolId = await requireSchoolId();
  if (!(await isSchoolAdmin())) throw new Error(NOT_ADMIN);

  await prisma.school.update({
    where: { id: schoolId },
    data: {
      razorpayKeyId: null,
      razorpayKeySecret: null,
      razorpayWebhookSecret: null,
      razorpayConnectedAt: null,
    },
  });

  revalidatePath("/dashboard/settings/payments");
}
