"use server";

import { prisma } from "@/lib/prisma";
import { isSchoolAdmin, requireSchoolId } from "@/lib/session";
import {
  MetaError,
  exchangeCode,
  findPhoneNumber,
  registerNumber,
  subscribeWebhook,
  unsubscribeWebhook,
} from "@/lib/meta";
import { open, seal } from "@/lib/secret-box";
import { UWW_NUMBER, canUseUwwNumber } from "@/lib/uww-number";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import crypto from "crypto";

const NOT_ADMIN = "Only a school admin can change WhatsApp settings.";

export async function connectWhatsAppNumber(input: {
  code: string;
  phoneNumberId: string;
  wabaId: string;
}): Promise<{ error?: string }> {
  const schoolId = await requireSchoolId();
  if (!(await isSchoolAdmin())) return { error: NOT_ADMIN };

  const code = String(input?.code ?? "");
  const phoneNumberId = String(input?.phoneNumberId ?? "");
  const wabaId = String(input?.wabaId ?? "");
  // The ids go into Meta URLs, so accept digits only.
  if (!code || !/^\d+$/.test(phoneNumberId) || !/^\d+$/.test(wabaId)) {
    return { error: "Meta did not send all the details. Please try again." };
  }

  const appId = process.env.NEXT_PUBLIC_META_APP_ID;
  const appSecret = process.env.META_APP_SECRET;
  const verifyToken = process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN;
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (!appId || !appSecret || !verifyToken || !host) {
    return { error: "WhatsApp isn't fully set up on our side. Contact naveen@unitywebworks.com." };
  }

  const takenByAnother = await prisma.school.count({
    where: { whatsappPhoneNumberId: phoneNumberId, id: { not: schoolId } },
  });
  if (takenByAnother) return { error: "This number is already connected to another school." };

  try {
    const token = await exchangeCode(appId, appSecret, code);
    const number = await findPhoneNumber(token, wabaId, phoneNumberId);

    // Meta refuses override_callback_uri for some accounts (see connectUwwNumber below,
    // where the same refusal is already tolerated). It only governs messages coming IN,
    // so the AI assistant and the leave form wait while fee reminders and absence alerts
    // send normally. Throwing here undid the whole connection and left the school with no
    // WhatsApp at all and nothing to do but phone us, which is what this button exists to
    // prevent. It is reported on the page instead.
    let webhookNote: string | null = null;
    try {
      await subscribeWebhook(token, wabaId, `https://${host}/api/meta-webhook`, verifyToken);
    } catch (error) {
      if (!(error instanceof MetaError)) throw error;
      webhookNote =
        "Your number is connected and reminders will send, but parents' replies are not reaching the system yet, so the AI assistant and leave forms are not live. Email naveen@unitywebworks.com and we will finish this.";
    }

    const school = await prisma.school.findUniqueOrThrow({ where: { id: schoolId } });
    const samePin = school.whatsappPhoneNumberId === phoneNumberId ? open(school.whatsappPin) : null;
    const pin = samePin ?? crypto.randomInt(100000, 1000000).toString();

    // Registration can fail for numbers that are already registered, so it is
    // reported on the page instead of undoing the connection.
    let registerNote: string | null = null;
    try {
      await registerNumber(token, phoneNumberId, pin);
    } catch (error) {
      if (!(error instanceof MetaError)) throw error;
      registerNote = error.message;
    }

    await prisma.school.update({
      where: { id: schoolId },
      data: {
        whatsappPhoneNumberId: phoneNumberId,
        whatsappWabaId: wabaId,
        whatsappDisplayNumber: number.display_phone_number ?? null,
        whatsappConnectedAt: new Date(),
        whatsappToken: seal(token),
        // The PIN is only meaningless if registration itself failed; a refused webhook
        // has nothing to do with it.
        whatsappPin: registerNote ? null : seal(pin),
        whatsappSetupNote: [webhookNote, registerNote].filter(Boolean).join(" ") || null,
      },
    });
  } catch (error) {
    if (error instanceof MetaError) return { error: error.message };
    throw error;
  }

  revalidatePath("/dashboard/settings/whatsapp");
  return {};
}

// Puts this school on UnityWebWorks' own number (see lib/uww-number.ts).
// The number stays registered for UWW's other products; only parents get replies here.
export async function connectUwwNumber() {
  const schoolId = await requireSchoolId();
  const back = (error: string): never =>
    redirect(`/dashboard/settings/whatsapp?error=${encodeURIComponent(error)}`);

  if (!(await isSchoolAdmin()) || !(await canUseUwwNumber())) back(NOT_ADMIN);

  const token = process.env.WHATSAPP_SYSTEM_USER_TOKEN;
  const verifyToken = process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN;
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (!token || !verifyToken || !host) back("WHATSAPP_SYSTEM_USER_TOKEN or the webhook settings are missing in Vercel.");

  const { phoneNumberId, wabaId } = UWW_NUMBER;
  const takenByAnother = await prisma.school.count({
    where: { whatsappPhoneNumberId: phoneNumberId, id: { not: schoolId } },
  });
  if (takenByAnother) back("The UnityWebWorks number is already used by another school.");

  // Meta refuses to list this account's numbers to the SaaS Messaging token, so the
  // known number is used as is.
  const display = UWW_NUMBER.display;
  // Tries to point this account's incoming messages at the ERP. Meta refuses this for
  // some accounts (test accounts, the Tech Provider's own); then incoming messages
  // arrive through the SaaS Messaging app's own webhook URL instead, so the
  // connection is still saved. Sending does not depend on it.
  let note: string | null = null;
  try {
    await subscribeWebhook(token!, wabaId, `https://${host}/api/meta-webhook`, verifyToken!);
  } catch (error) {
    if (!(error instanceof MetaError)) throw error;
    note =
      "Incoming messages use the SaaS Messaging app's webhook URL (Meta → WhatsApp → Configuration), which must point to this ERP's /api/meta-webhook.";
  }

  await prisma.school.update({
    where: { id: schoolId },
    data: {
      whatsappPhoneNumberId: phoneNumberId,
      whatsappWabaId: wabaId,
      whatsappDisplayNumber: display,
      whatsappConnectedAt: new Date(),
      // No saved token: sends fall back to WHATSAPP_SYSTEM_USER_TOKEN.
      whatsappToken: null,
      whatsappPin: null,
      whatsappSetupNote: note,
    },
  });

  revalidatePath("/dashboard/settings/whatsapp");
  // Drops any old ?error= from the address so it isn't shown again.
  redirect("/dashboard/settings/whatsapp");
}

export async function disconnectWhatsAppNumber() {
  const schoolId = await requireSchoolId();
  if (!(await isSchoolAdmin())) throw new Error(NOT_ADMIN);

  const school = await prisma.school.findUniqueOrThrow({ where: { id: schoolId } });
  const token = open(school.whatsappToken);

  if (token && school.whatsappWabaId) {
    const shared = await prisma.school.count({
      where: { whatsappWabaId: school.whatsappWabaId, id: { not: schoolId } },
    });
    // Best effort: the school can always disconnect on our side.
    if (!shared) await unsubscribeWebhook(token, school.whatsappWabaId).catch(() => {});
  }

  await prisma.school.update({
    where: { id: schoolId },
    data: {
      whatsappPhoneNumberId: null,
      whatsappWabaId: null,
      whatsappDisplayNumber: null,
      whatsappConnectedAt: null,
      whatsappToken: null,
      whatsappPin: null,
      whatsappSetupNote: null,
    },
  });

  revalidatePath("/dashboard/settings/whatsapp");
}
