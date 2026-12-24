import { prisma } from "@/lib/prisma";
import { normalizePhone } from "@/lib/phone";
import { sendWhatsAppMessage, sendWhatsAppFlow } from "@/lib/whatsapp";
import {
  countDays,
  dayRange,
  newFlowToken,
  parseSubmission,
  reasonLabel,
} from "@/lib/leave";

// Offering the form, and taking what comes back. Both sides run from the webhook,
// so neither trusts anything the parent's phone sent: the children offered and the
// child accepted are both read from this school's own records.

async function childrenOf(schoolId: string, phone: string) {
  const students = await prisma.student.findMany({
    where: { schoolId, status: "ACTIVE" },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      guardianPhone: true,
      section: { select: { name: true, class: { select: { name: true } } } },
    },
    orderBy: { firstName: "asc" },
  });
  const wanted = normalizePhone(phone);
  return students.filter((s) => normalizePhone(s.guardianPhone) === wanted);
}

const fullName = (s: { firstName: string; lastName: string | null }) =>
  [s.firstName, s.lastName].filter(Boolean).join(" ");

// Sends the leave form to a parent. Returns false when this number has no children
// here, in which case the caller falls back to the AI assistant as before.
export async function offerLeaveForm(schoolId: string, phone: string) {
  const school = await prisma.school.findUnique({
    where: { id: schoolId },
    select: { name: true, whatsappLeaveFlowId: true },
  });
  const flowId = school?.whatsappLeaveFlowId || process.env.WHATSAPP_LEAVE_FLOW_ID;
  if (!flowId) return false;

  const children = await childrenOf(schoolId, phone);
  if (children.length === 0) return false;

  const flowToken = newFlowToken();
  const result = await sendWhatsAppFlow(schoolId, phone, {
    flowId,
    flowToken,
    screen: "LEAVE",
    cta: "Apply for leave",
    body:
      children.length === 1
        ? `To apply for leave for ${fullName(children[0])}, tap below and fill the short form. It opens inside WhatsApp.`
        : "To apply for leave, tap below and fill the short form. It opens inside WhatsApp.",
    footer: school?.name ?? undefined,
    data: {
      school: school?.name ?? "Your school",
      children: children.map((c) => ({
        id: c.id,
        title: fullName(c),
        description: c.section
          ? `Class ${c.section.class.name} ${c.section.name}`
          : "Class not assigned",
      })),
    },
  });

  await prisma.whatsAppLog.create({
    data: {
      schoolId,
      toPhone: phone,
      type: "LEAVE_FORM",
      message: "Sent the leave application form",
      success: result.success,
    },
  });
  return result.success;
}

// Takes a submitted form. Returns false when it cannot be read or does not belong to
// this parent, so the caller can leave the message to the AI assistant instead.
export async function recordSubmission(schoolId: string, phone: string, responseJson: string) {
  const parsed = parseSubmission(responseJson);
  if (!parsed) return false;

  // The child must be this school's, still active, and this caller's own. A parent
  // cannot apply for someone else's child by editing the id their phone sent back.
  const children = await childrenOf(schoolId, phone);
  const student = children.find((c) => c.id === parsed.studentId);
  if (!student) {
    console.error("Leave application for a child this number does not have");
    return false;
  }

  // Meta retries a delivery it thinks failed, and the token is unique per form, so a
  // repeat of the same submission updates the row instead of making a second one.
  const application = await prisma.leaveApplication.upsert({
    where: { flowToken: parsed.flowToken },
    update: {},
    create: {
      schoolId,
      studentId: student.id,
      fromDate: parsed.fromDate,
      toDate: parsed.toDate,
      reason: parsed.reason,
      note: parsed.note,
      appliedFrom: phone,
      flowToken: parsed.flowToken,
    },
  });

  const days = countDays(parsed.fromDate, parsed.toDate);
  const ack =
    `Thank you. The leave application for ${fullName(student)} is with the school.\n\n` +
    `Dates: ${dayRange(parsed.fromDate, parsed.toDate)} (${days} ${days === 1 ? "day" : "days"})\n` +
    `Reason: ${reasonLabel(parsed.reason)}\n\n` +
    `You will get a message here once a teacher has seen it.`;

  const sent = await sendWhatsAppMessage(schoolId, phone, ack);
  await prisma.whatsAppLog.create({
    data: { schoolId, toPhone: phone, type: "LEAVE_ACK", message: ack, success: sent.success },
  });

  return application.id;
}
