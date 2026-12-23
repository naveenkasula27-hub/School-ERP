import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { Wallet, CalendarCheck, BookOpen, Bell, GraduationCap } from "lucide-react";
import PayFeeButton from "@/components/PayFeeButton";
import { isRazorpayConnected } from "@/lib/razorpay";

export default async function ParentPortalHome() {
  const session = await auth();
  const phone = session?.user?.phone;
  const schoolId = session?.user?.schoolId;
  if (!phone || !schoolId) redirect("/portal/login");

  const [school, children, publishedTerms] = await Promise.all([
    prisma.school.findUniqueOrThrow({ where: { id: schoolId } }),
    prisma.student.findMany({
      where: { schoolId, guardianPhone: phone, status: "ACTIVE" },
      include: {
        section: {
          include: {
            class: { include: { feeStructures: true } },
            homework: { orderBy: { createdAt: "desc" }, take: 3, include: { subject: true } },
          },
        },
        feePayments: { where: { status: "SUCCESS" } },
        attendanceEntries: {
          include: { attendanceRecord: true },
          orderBy: { id: "desc" },
          take: 10,
        },
      },
    }),
    prisma.examTerm.findMany({ where: { schoolId, published: true }, orderBy: { createdAt: "desc" } }),
  ]);

  const canPayOnline = await isRazorpayConnected(schoolId);

  const recentMessages = await prisma.whatsAppLog.findMany({
    where: { schoolId, toPhone: phone },
    orderBy: { sentAt: "desc" },
    take: 8,
  });

  return (
    <div>
      <h1 className="text-xl font-semibold text-slate-900">Your Children</h1>
      <p className="mt-1 text-sm text-slate-500">
        Fee status, attendance and homework, updated in real time.
      </p>

      {children.length === 0 && (
        <p className="mt-6 rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-400">
          No student records found for this number.
        </p>
      )}

      <div className="mt-6 space-y-6">
        {children.map((s) => {
          const expected = s.section
            ? s.section.class.feeStructures.reduce((sum, f) => sum + f.amount, 0)
            : 0;
          const paid = s.feePayments.reduce((sum, p) => sum + p.amount, 0);
          const due = Math.max(expected - paid, 0);

          const present = s.attendanceEntries.filter((e) => e.status === "PRESENT").length;
          const absent = s.attendanceEntries.filter((e) => e.status === "ABSENT").length;

          return (
            <div key={s.id} className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold text-slate-900">
                    {s.firstName} {s.lastName}
                  </div>
                  <div className="text-xs text-slate-400">
                    {s.admissionNumber} ·{" "}
                    {s.section ? `${s.section.class.name}-${s.section.name}` : "Unassigned"}
                  </div>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="flex items-start gap-2 rounded-lg bg-slate-50 p-3">
                  <Wallet size={16} className="mt-0.5 text-amber-600" />
                  <div className="w-full">
                    <div className="text-xs text-slate-500">Fee Status</div>
                    <div className="text-sm font-medium text-slate-900">
                      {due > 0 ? `₹${due.toLocaleString("en-IN")} due` : "Fully paid"}
                    </div>
                    {due > 0 && canPayOnline && (
                      <div className="mt-2">
                        <PayFeeButton studentId={s.id} studentName={s.firstName} schoolName={school.name} />
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-start gap-2 rounded-lg bg-slate-50 p-3">
                  <CalendarCheck size={16} className="mt-0.5 text-blue-600" />
                  <div>
                    <div className="text-xs text-slate-500">Attendance (last 10)</div>
                    <div className="text-sm font-medium text-slate-900">
                      {present} present, {absent} absent
                    </div>
                  </div>
                </div>
              </div>

              {publishedTerms.length > 0 && (
                <div className="mt-4">
                  <div className="mb-2 flex items-center gap-1 text-xs font-medium text-slate-500">
                    <GraduationCap size={14} /> Report Cards
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {publishedTerms.map((term) => (
                      <a
                        key={term.id}
                        href={`/portal/report-card/${term.id}/${s.id}`}
                        className="rounded-md bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-100"
                      >
                        {term.name}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {s.section?.homework && s.section.homework.length > 0 && (
                <div className="mt-4">
                  <div className="mb-2 flex items-center gap-1 text-xs font-medium text-slate-500">
                    <BookOpen size={14} /> Recent Homework
                  </div>
                  <div className="space-y-1">
                    {s.section.homework.map((h) => (
                      <div key={h.id} className="rounded-md bg-slate-50 px-3 py-2 text-xs text-slate-700">
                        <span className="font-medium">{h.subject.name}:</span> {h.title}{" "}
                        <span className="text-slate-400">
                          (due {h.dueDate.toLocaleDateString("en-IN")})
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-8">
        <div className="mb-2 flex items-center gap-1 text-sm font-semibold text-slate-900">
          <Bell size={16} /> Recent Messages from School
        </div>
        <div className="space-y-2">
          {recentMessages.map((m) => (
            <div key={m.id} className="rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-700">
              {m.message}
              <div className="mt-1 text-xs text-slate-400">
                {m.sentAt.toLocaleString("en-IN")}
              </div>
            </div>
          ))}
          {recentMessages.length === 0 && (
            <p className="text-sm text-slate-400">No messages yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
