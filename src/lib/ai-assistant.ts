import { prisma } from "@/lib/prisma";
import { normalizePhone } from "@/lib/phone";

interface AssistantResult {
  reply: string;
  usedAi: boolean;
  matchedStudents: string[];
}

async function callOpenAI(systemPrompt: string, userMessage: string): Promise<string | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        max_tokens: 300,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userMessage },
        ],
      }),
    });

    if (!res.ok) {
      console.error("OpenAI API error:", res.status, await res.text());
      return null;
    }

    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content;
    return text ?? null;
  } catch (err) {
    console.error("OpenAI API call failed:", err);
    return null;
  }
}

// Deterministic fallback used when no OPENAI_API_KEY is configured,
// so the assistant is still demoable without external setup.
function ruleBasedReply(message: string, context: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("fee") || lower.includes("due") || lower.includes("balance")) {
    const match = context.match(/Fee due: ([^\n]+)/);
    return match ? `Fee update — ${match[1]}` : "No fee information found for this number.";
  }
  if (lower.includes("absent") || lower.includes("attendance")) {
    const match = context.match(/Attendance \(last 7 days\): ([^\n]+)/);
    return match ? `Attendance — ${match[1]}` : "No attendance information found.";
  }
  if (lower.includes("homework")) {
    const match = context.match(/Latest homework: ([^\n]+)/);
    return match ? `Homework — ${match[1]}` : "No homework assigned recently.";
  }
  return "Thanks for your message. For detailed queries, please contact the school office. (Connect an OPENAI_API_KEY to enable full AI replies.)";
}

export async function answerParentQuery(
  schoolId: string,
  guardianPhone: string,
  message: string
): Promise<AssistantResult> {
  // WhatsApp sends "9198...", while schools type "+91 98..." or just the 10 digits.
  const wanted = normalizePhone(guardianPhone);
  const active = await prisma.student.findMany({
    where: { schoolId, status: "ACTIVE" },
    select: { id: true, guardianPhone: true },
  });
  const ids = active.filter((s) => wanted && normalizePhone(s.guardianPhone) === wanted).map((s) => s.id);

  const students = await prisma.student.findMany({
    where: { schoolId, id: { in: ids } },
    include: {
      section: { include: { class: true, homework: { orderBy: { createdAt: "desc" }, take: 1, include: { subject: true } } } },
      feePayments: { where: { status: "SUCCESS" } },
      attendanceEntries: {
        include: { attendanceRecord: true },
        orderBy: { id: "desc" },
        take: 7,
      },
    },
  });

  if (students.length === 0) {
    return {
      reply: "We couldn't find a student linked to this number. Please contact the school office.",
      usedAi: false,
      matchedStudents: [],
    };
  }

  const contextBlocks = await Promise.all(
    students.map(async (s) => {
      const classFeeStructures = s.section
        ? await prisma.feeStructure.findMany({ where: { classId: s.section.classId } })
        : [];
      const expected = classFeeStructures.reduce((sum, f) => sum + f.amount, 0);
      const paid = s.feePayments.reduce((sum, p) => sum + p.amount, 0);
      const due = Math.max(expected - paid, 0);

      const absentCount = s.attendanceEntries.filter((e) => e.status === "ABSENT").length;
      const presentCount = s.attendanceEntries.filter((e) => e.status === "PRESENT").length;

      const latestHomework = s.section?.homework?.[0];

      return [
        `Student: ${s.firstName} ${s.lastName ?? ""} (${s.section ? `${s.section.class.name}-${s.section.name}` : "Unassigned"})`,
        `Fee due: ${due > 0 ? `₹${due.toLocaleString("en-IN")} outstanding` : "fully paid"}`,
        `Attendance (last 7 days): ${presentCount} present, ${absentCount} absent`,
        `Latest homework: ${latestHomework ? `${latestHomework.subject.name} — ${latestHomework.title} (due ${latestHomework.dueDate.toLocaleDateString("en-IN")})` : "none assigned recently"}`,
      ].join("\n");
    })
  );

  const context = contextBlocks.join("\n\n");

  const systemPrompt = `You are a helpful school assistant replying to a parent on WhatsApp. Answer only using the data given below about their child/children. Be concise (2-3 sentences max), warm, and specific. If the question can't be answered from this data, politely direct them to contact the school office. Never invent information not present below.\n\n${context}`;

  const aiReply = await callOpenAI(systemPrompt, message);

  return {
    reply: aiReply ?? ruleBasedReply(message, context),
    usedAi: aiReply !== null,
    matchedStudents: students.map((s) => s.id),
  };
}
