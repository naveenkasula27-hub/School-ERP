import { auth } from "@/auth";

// UnityWebWorks' own WhatsApp number (+91 79894 69137), shared by all UWW products.
// Meta's signup popup never offers the Tech Provider's own numbers, so a school (the
// demo school) is put on it directly with the platform System User token
// (WHATSAPP_SYSTEM_USER_TOKEN, from the SaaS Messaging app).
export const UWW_NUMBER = {
  phoneNumberId: process.env.UWW_WHATSAPP_PHONE_ID || "1386787104521744",
  wabaId: process.env.UWW_WHATSAPP_WABA_ID || "1674732254237538",
  display: process.env.UWW_WHATSAPP_DISPLAY || "+91 79894 69137",
};

// Only the logins listed in UWW_NUMBER_ADMIN_EMAILS (comma separated) may do this.
export async function canUseUwwNumber() {
  const session = await auth();
  const email = session?.user?.email?.toLowerCase();
  const allowed = (process.env.UWW_NUMBER_ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return !!email && allowed.includes(email);
}
