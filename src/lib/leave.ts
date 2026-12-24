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

// Dates are kept at UTC midnight, so a leave day is the same day whatever time the
// parent filled the form in and whatever timezone their phone is set to.
const utcMidnight = (d: Date) =>
  new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));

// What a date field sends back is not one fixed shape: a DatePicker gives milliseconds
// since the epoch, a calendar field gives a plain YYYY-MM-DD, and the form could be
// changed later. Read all of them rather than refuse a real application over a format.
function asDay(value: unknown): Date | null {
  if (value === null || value === undefined) return null;
  const raw = String(value).trim();
  if (!raw) return null;

  let day: Date | null = null;

  if (/^\d+$/.test(raw)) {
    const n = Number(raw);
    // Ten digits is seconds, thirteen is milliseconds.
    day = utcMidnight(new Date(raw.length <= 11 ? n * 1000 : n));
  } else {
    const ymd = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    const dmy = raw.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
    if (ymd) {
      day = new Date(Date.UTC(+ymd[1], +ymd[2] - 1, +ymd[3]));
    } else if (dmy) {
      // Day first: the form is written for India, where 03/12 means 3 December.
      day = new Date(Date.UTC(+dmy[3], +dmy[2] - 1, +dmy[1]));
    } else {
      const parsed = Date.parse(raw);
      if (Number.isFinite(parsed)) day = utcMidnight(new Date(parsed));
    }
  }

  if (!day || Number.isNaN(day.getTime())) return null;
  // A school year is not in 1970 or 2250; anything outside that is a misread, not a date.
  const year = day.getUTCFullYear();
  if (year < 2020 || year > 2100) return null;
  return day;
}

// Describes a value's shape for the logs without repeating it: digits become 9 and
// letters become a, so "2026-12-25" is reported as "9999-99-99". A parent's dates are
// their own; the format is what a fix needs.
export function shapeOf(value: unknown): string {
  if (value === null || value === undefined) return "missing";
  const raw = String(value);
  if (!raw.trim()) return "empty";
  return raw.replace(/\d/g, "9").replace(/[A-Za-z]/g, "a").slice(0, 40);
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
  if (!fromDate || !toDate) {
    return {
      ok: false,
      why: `dates unreadable (from_date looked like ${shapeOf(body.from_date)}, to_date like ${shapeOf(body.to_date)})`,
    };
  }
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
