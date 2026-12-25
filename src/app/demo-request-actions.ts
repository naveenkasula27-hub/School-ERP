"use server";

import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { verifyCaptcha } from "@/lib/demo-captcha";
import { clientIp, takeAttempt } from "@/lib/rate-limit";

export type DemoRequestState = {
  error?: string;
  sent?: boolean;
};

export async function submitDemoRequest(
  _prevState: DemoRequestState | undefined,
  formData: FormData
): Promise<DemoRequestState> {
  const schoolName = (formData.get("schoolName") as string | null)?.trim();
  const contactPerson = (formData.get("contactPerson") as string | null)?.trim();
  const mobile = (formData.get("mobile") as string | null)?.trim();
  const email = (formData.get("email") as string | null)?.trim();
  const city = (formData.get("city") as string | null)?.trim();
  const interestedIn = (formData.get("interestedIn") as string | null)?.trim();
  const message = (formData.get("message") as string | null)?.trim();
  const captchaAnswer = (formData.get("captchaAnswer") as string | null)?.trim();
  const captchaToken = (formData.get("captchaToken") as string | null)?.trim();

  if (!schoolName || !contactPerson || !mobile || !city || !interestedIn) {
    return { error: "Please fill in all required fields." };
  }
  if (!/^\d{10}$/.test(mobile)) {
    return { error: "Enter a valid 10-digit mobile number." };
  }
  if (!verifyCaptcha(captchaAnswer, captchaToken)) {
    return { error: "That security answer isn't right — please try again." };
  }

  // One form is a few seconds of typing, so a burst from one address is not a
  // person. This is what actually limits a flood; the arithmetic question only
  // stops the laziest of them.
  const ip = clientIp(await headers());
  if (!(await takeAttempt([{ key: `demo-request:${ip}`, max: 5 }]))) {
    return { error: "Too many requests from here. Please try again in a few minutes." };
  }

  await prisma.demoRequest.create({
    data: {
      schoolName,
      contactPerson,
      mobile,
      email: email || null,
      city,
      interestedIn,
      message: message || null,
    },
  });

  return { sent: true };
}
