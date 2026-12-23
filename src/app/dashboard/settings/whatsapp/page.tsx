import { prisma } from "@/lib/prisma";
import { isSchoolAdmin, requireSchoolId } from "@/lib/session";
import { connectUwwNumber, disconnectWhatsAppNumber } from "./actions";
import ConnectWhatsAppButton from "./ConnectWhatsAppButton";
import { UWW_NUMBER, canUseUwwNumber } from "@/lib/uww-number";
import { CheckCircle2, MessageCircle } from "lucide-react";

export default async function WhatsAppSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const schoolId = await requireSchoolId();
  if (!(await isSchoolAdmin())) {
    return <p className="text-sm text-slate-500">Only a school admin can change WhatsApp settings.</p>;
  }
  const school = await prisma.school.findUniqueOrThrow({ where: { id: schoolId } });
  const appId = process.env.NEXT_PUBLIC_META_APP_ID;
  const configId = process.env.NEXT_PUBLIC_META_CONFIG_ID;
  const onUwwNumber = school.whatsappPhoneNumberId === UWW_NUMBER.phoneNumberId;
  const showUwwOption = await canUseUwwNumber();
  const { error } = await searchParams;

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-semibold text-slate-900">Connect WhatsApp</h1>
      <p className="mt-1 text-sm text-slate-500">
        Connect your school&apos;s own WhatsApp Business number so fee reminders, absence
        alerts and the AI assistant send from your number — not a shared one.
      </p>

      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6">
        {school.whatsappPhoneNumberId ? (
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 shrink-0 text-green-600" size={20} />
            <div>
              <p className="text-sm font-medium text-slate-800">
                Connected{school.whatsappDisplayNumber ? ` — ${school.whatsappDisplayNumber}` : ""}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Phone Number ID: {school.whatsappPhoneNumberId}
              </p>
              {school.whatsappConnectedAt && (
                <p className="mt-1 text-xs text-slate-400">
                  Connected {school.whatsappConnectedAt.toLocaleString("en-IN")}
                </p>
              )}
              {onUwwNumber && (
                <p className="mt-3 text-xs text-slate-500">
                  Using the UnityWebWorks number. Only saved parents get replies.
                </p>
              )}
              {!school.whatsappToken && !onUwwNumber && (
                <p className="mt-3 text-xs text-amber-600">
                  Setup isn&apos;t finished, so parents&apos; messages won&apos;t arrive. Disconnect, then
                  connect again.
                </p>
              )}
              {school.whatsappSetupNote && (
                <p className="mt-3 text-xs text-amber-600">{school.whatsappSetupNote}</p>
              )}
              <form action={disconnectWhatsAppNumber} className="mt-4">
                <button type="submit" className="text-xs font-medium text-red-600 hover:underline">
                  Disconnect
                </button>
              </form>
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-3">
            <MessageCircle className="mt-0.5 shrink-0 text-slate-400" size={20} />
            <div>
              <p className="text-sm text-slate-600">
                Not connected yet. Click below to connect your school&apos;s WhatsApp Business
                number through Meta — you&apos;ll sign in with your school&apos;s Facebook Business
                account and pick or create a number.
              </p>
              <div className="mt-4">
                <ConnectWhatsAppButton appId={appId} configId={configId} />
              </div>
              {(!appId || !configId) && (
                <p className="mt-2 text-xs text-amber-600">
                  Embedded Signup isn&apos;t configured yet — set NEXT_PUBLIC_META_APP_ID and
                  NEXT_PUBLIC_META_CONFIG_ID.
                </p>
              )}
              {showUwwOption && (
                <form action={connectUwwNumber} className="mt-4 border-t border-slate-100 pt-4">
                  <p className="text-xs text-slate-500">
                    For the UnityWebWorks demo school only.
                  </p>
                  <button
                    type="submit"
                    className="mt-2 rounded-md border border-green-600 px-4 py-2 text-sm font-medium text-green-700 hover:bg-green-50"
                  >
                    Use UnityWebWorks number
                  </button>
                </form>
              )}
              {error && <p className="mt-3 text-xs text-red-600">{error}</p>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
