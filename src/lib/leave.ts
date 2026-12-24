import crypto from "crypto";

// Parent leave applications, submitted from inside WhatsApp through a Meta Flow.
//
// The flow token is minted before the form is sent and travels back with the reply,
// so the UWW WhatsApp Hub can hand a submission straight to the ERP. Without it the
// Hub would have to guess from the words in the message, and a parent who is also a
// property lead could land in the wrong product. See uww-whatsapp-hub/lib/route.js.
export const FLOW_TOKEN_RE = /^ERP-[0-9A-F]{12}$/;

export function newFlowToken() {
  return "ERP-" + crypto.randomBytes(6).toString("hex").toUpperCase();
}

export const LEAVE_REASONS: Record<string, string> = {
  SICK: "Not well",
  MEDICAL: "Doctor or hospital visit",
  FAMILY: "Family function",
  TRAVEL: "Out of town",
  OTHER: "Something else",
};

export function reasonLabel(code: string) {
  return LEAVE_REASONS[code] ?? code;
}

export type LeaveSubmission = {
  flowToken: string | null;
  studentId: string;
  reason: string;
  fromDate: Date;
  toDate: Date;
  note: string | null;
};

// Why a form was refused, so a dropped submission says so in the logs instead of
// disappearing. Never holds anything the parent typed.
export type ParseResult =
  | { ok: true; value: LeaveSubmission }
  | { ok: false; why: string };

// A DatePicker gives milliseconds since the epoch, as a string. Dates are kept at UTC
// midnight so a leave day is the same day whatever time the parent filled the form in.
function asDay(value: unknown): Date | null {
  const ms = Number(value);
  if (!Number.isFinite(ms) || ms <= 0) return null;
  const d = new Date(ms);
  if (Number.isNaN(d.getTime())) return null;
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

// Everything here came from the parent's phone, so nothing is trusted: the student id
// is checked against the school's own students by the caller.
export function parseSubmission(responseJson: string): ParseResult {
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(responseJson);
  } catch {
    return { ok: false, why: "not JSON" };
  }

  // The flow token routes the reply to this product; it is not what authorises the
  // application. Whether a parent may apply for a child is decided by the child being
  // theirs, which the caller checks against our own records. So a submission without a
  // token is still taken: Meta does not promise to echo it on every flow.
  const raw = String(body.flow_token ?? "");
  const flowToken = FLOW_TOKEN_RE.test(raw) ? raw : null;

  const studentId = String(body.child ?? "").trim();
  if (!studentId || studentId.length > 64) return { ok: false, why: "no child chosen" };

  const reason = String(body.reason ?? "OTHER").trim().toUpperCase();
  if (!(reason in LEAVE_REASONS)) return { ok: false, why: "unknown reason" };

  const fromDate = asDay(body.from_date);
  const toDate = asDay(body.to_date);
  if (!fromDate || !toDate) return { ok: false, why: "dates missing or unreadable" };
  // A parent can pick the end date before the start date; read it the way they meant.
  const [start, end] = fromDate <= toDate ? [fromDate, toDate] : [toDate, fromDate];

  // A leave longer than a term is a mistake or an abuse of the form, not a request.
  const days = (end.getTime() - start.getTime()) / 86_400_000;
  if (days > 120) return { ok: false, why: "longer than 120 days" };

  const rawNote = String(body.note ?? "").trim();
  const note = rawNote ? rawNote.slice(0, 500) : null;

  return { ok: true, value: { flowToken, studentId, reason, fromDate: start, toDate: end, note } };
}

export function dayRange(from: Date, to: Date) {
  const fmt = (d: Date) =>
    d.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
  return from.getTime() === to.getTime() ? fmt(from) : `${fmt(from)} to ${fmt(to)}`;
}

export function countDays(from: Date, to: Date) {
  return Math.round((to.getTime() - from.getTime()) / 86_400_000) + 1;
}

// What a parent has to say for the school to offer the form. Kept deliberately narrow:
// anything else still goes to the AI assistant, which answers questions as before.
const ASKING_FOR_LEAVE =
  /\b(leave|chutti|chhutti|holiday for|day off|won'?t (be )?com|will not come|not coming|cannot come|can'?t come|absent (tomorrow|today)|sick leave)\b/i;

export function isAskingForLeave(text: string) {
  return ASKING_FOR_LEAVE.test(text);
}
