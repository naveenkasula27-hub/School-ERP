import { prisma } from "@/lib/prisma";
import { requireSchoolId } from "@/lib/session";
import { AssistantTester } from "./AssistantTester";

export default async function AiAssistantPage() {
  const schoolId = await requireSchoolId();

  const students = await prisma.student.findMany({
    where: { schoolId, status: "ACTIVE" },
    orderBy: { firstName: "asc" },
  });

  const configured = !!process.env.OPENAI_API_KEY;

  const recentReplies = await prisma.whatsAppLog.findMany({
    where: { schoolId, type: "AI_REPLY" },
    orderBy: { sentAt: "desc" },
    take: 10,
  });

  return (
    <div>
      <h1 className="text-2xl font-semibold text-slate-900">24×7 AI Assistant</h1>
      <p className="mt-1 text-sm text-slate-500">
        Parents message your school&apos;s WhatsApp and get instant answers about fees,
        attendance and homework — no app install, no waiting for office hours.
      </p>

      <div className={`mt-4 rounded-md px-4 py-3 text-sm ${configured ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700"}`}>
        {configured
          ? "✓ Connected to OpenAI — replies below are generated live."
          : "⚠ No OPENAI_API_KEY set. Replies use a simple rule-based fallback until you add one to .env. Full AI reasoning (natural phrasing, follow-up questions, multiple children) needs the API key."}
      </div>

      <div className="mt-6 grid grid-cols-2 gap-6">
        <AssistantTester students={students} />

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-3 text-sm font-semibold text-slate-900">Recent AI Replies</h2>
          <div className="space-y-2">
            {recentReplies.map((log) => (
              <div key={log.id} className="rounded-md bg-slate-50 p-2 text-xs text-slate-600">
                <div className="font-medium text-slate-400">{log.toPhone}</div>
                <div className="whitespace-pre-line">{log.message}</div>
              </div>
            ))}
            {recentReplies.length === 0 && (
              <p className="text-sm text-slate-400">No queries answered yet — try the simulator.</p>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
        <h2 className="mb-2 text-sm font-semibold text-slate-900">Connecting this to real WhatsApp</h2>
        <p>
          Point your WhatsApp Business API (Meta Cloud API) or n8n inbound-message webhook at{" "}
          <code className="rounded bg-slate-100 px-1.5 py-0.5">POST /api/whatsapp-webhook</code>{" "}
          with <code className="rounded bg-slate-100 px-1.5 py-0.5">{"{ schoolId, phone, message }"}</code>.
          The call needs the relay secret in its Authorization header. It returns the AI&apos;s reply text for your WhatsApp sender step to deliver back to the parent —
          the same pattern you&apos;ve already used for the n8n WhatsApp template sends.
        </p>
      </div>
    </div>
  );
}
