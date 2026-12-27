import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireSchoolId } from "@/lib/session";
import CircularForm, { type Audience } from "./CircularForm";

export default async function CircularsPage() {
  const schoolId = await requireSchoolId();

  const [school, classes, students, circulars] = await Promise.all([
    prisma.school.findUniqueOrThrow({
      where: { id: schoolId },
      select: { whatsappPhoneNumberId: true, whatsappDisplayNumber: true },
    }),
    prisma.class.findMany({
      where: { schoolId },
      include: { sections: true },
      orderBy: { name: "asc" },
    }),
    prisma.student.findMany({
      where: { schoolId, status: "ACTIVE" },
      select: { guardianPhone: true, sectionId: true },
    }),
    prisma.circular.findMany({
      where: { schoolId },
      orderBy: { sentAt: "desc" },
      take: 30,
    }),
  ]);

  // Count distinct parent phones per group, so a parent with two children counts once.
  const sectionToClass = new Map<string, string>();
  for (const c of classes) for (const s of c.sections) sectionToClass.set(s.id, c.id);

  const phonesAll = new Set<string>();
  const phonesByClass = new Map<string, Set<string>>();
  const phonesBySection = new Map<string, Set<string>>();

  for (const s of students) {
    if (!s.guardianPhone) continue;
    phonesAll.add(s.guardianPhone);
    if (!s.sectionId) continue;

    const sec = phonesBySection.get(s.sectionId) ?? new Set<string>();
    sec.add(s.guardianPhone);
    phonesBySection.set(s.sectionId, sec);

    const classId = sectionToClass.get(s.sectionId);
    if (!classId) continue;
    const cls = phonesByClass.get(classId) ?? new Set<string>();
    cls.add(s.guardianPhone);
    phonesByClass.set(classId, cls);
  }

  const audiences: Audience[] = [
    { value: "all", label: "All parents", parents: phonesAll.size },
    ...classes.flatMap((c) => [
      {
        value: `class:${c.id}`,
        label: `Class ${c.name} (whole class)`,
        parents: phonesByClass.get(c.id)?.size ?? 0,
      },
      ...c.sections.map((s) => ({
        value: `section:${s.id}`,
        label: `Class ${c.name}-${s.name}`,
        parents: phonesBySection.get(s.id)?.size ?? 0,
      })),
    ]),
  ];

  return (
    <div>
      <h1 className="text-2xl font-semibold text-slate-900">Circulars & Announcements</h1>
      <p className="mt-1 text-sm text-slate-500">
        Write one notice — every parent you choose gets it on their own WhatsApp.
      </p>
      <p className="mt-2 text-sm">
        {school.whatsappPhoneNumberId ? (
          <span className="text-green-700">
            ✓ Sending live via your connected WhatsApp number
            {school.whatsappDisplayNumber ? ` (${school.whatsappDisplayNumber})` : ""}.
          </span>
        ) : (
          <span className="text-amber-600">
            ⚠ No WhatsApp number connected yet — circulars will be simulated.{" "}
            <Link href="/dashboard/settings/whatsapp" className="underline">
              Connect one now
            </Link>
            .
          </span>
        )}
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <CircularForm audiences={audiences} />

        <div className="space-y-2 lg:col-span-2">
          <h2 className="text-sm font-semibold text-slate-900">Sent circulars</h2>
          {circulars.map((c) => (
            <div key={c.id} className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-start justify-between gap-4">
                <span className="text-sm font-semibold text-slate-900">{c.title}</span>
                <span className="shrink-0 text-xs text-slate-400">
                  {c.sentAt.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                </span>
              </div>
              <div className="mt-1 text-xs text-slate-500">
                {c.audience} · {c.sentCount} delivered
                {c.failedCount > 0 && (
                  <span className="text-red-600"> · {c.failedCount} failed</span>
                )}
              </div>
              <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">{c.message}</p>
            </div>
          ))}
          {circulars.length === 0 && (
            <p className="text-sm text-slate-400">No circulars sent yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
