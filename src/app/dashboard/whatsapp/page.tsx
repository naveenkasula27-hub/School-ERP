import { prisma } from "@/lib/prisma";
import { requireSchoolId } from "@/lib/session";

const typeLabel: Record<string, string> = {
  FEE_REMINDER: "Fee Reminder",
  ABSENCE_ALERT: "Absence Alert",
  ANNOUNCEMENT: "Announcement",
  AI_REPLY: "AI Assistant Reply",
};

const typeColor: Record<string, string> = {
  FEE_REMINDER: "bg-amber-50 text-amber-700",
  ABSENCE_ALERT: "bg-red-50 text-red-700",
  ANNOUNCEMENT: "bg-blue-50 text-blue-700",
  AI_REPLY: "bg-purple-50 text-purple-700",
};

export default async function WhatsAppLogPage() {
  const schoolId = await requireSchoolId();

  const logs = await prisma.whatsAppLog.findMany({
    where: { schoolId },
    orderBy: { sentAt: "desc" },
    take: 100,
  });

  return (
    <div>
      <h1 className="text-2xl font-semibold text-slate-900">WhatsApp Automation Log</h1>
      <p className="mt-1 text-sm text-slate-500">
        Every automated message sent to parents — fee reminders, absence alerts, announcements.
        Connect a real WhatsApp Business API key to switch this from simulated to live sending.
      </p>

      <div className="mt-6 space-y-2">
        {logs.map((log) => (
          <div
            key={log.id}
            className="flex items-start gap-3 rounded-lg border border-slate-200 bg-white p-4"
          >
            <span
              className={`mt-0.5 shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${typeColor[log.type]}`}
            >
              {typeLabel[log.type]}
            </span>
            <div className="flex-1">
              <p className="text-sm text-slate-800">{log.message}</p>
              <p className="mt-1 text-xs text-slate-400">
                To {log.toPhone} · {log.sentAt.toLocaleString("en-IN")}
              </p>
            </div>
          </div>
        ))}
        {logs.length === 0 && (
          <p className="text-sm text-slate-400">
            No messages sent yet. Mark attendance or send a fee reminder to see it here.
          </p>
        )}
      </div>
    </div>
  );
}
