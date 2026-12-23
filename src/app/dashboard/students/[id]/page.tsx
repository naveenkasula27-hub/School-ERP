import { prisma } from "@/lib/prisma";
import { requireSchoolId } from "@/lib/session";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function StudentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const schoolId = await requireSchoolId();
  const { id } = await params;

  const student = await prisma.student.findFirst({
    where: { id, schoolId },
    include: {
      section: { include: { class: true } },
      feePayments: { where: { status: "SUCCESS" }, orderBy: { paidAt: "desc" } },
      attendanceEntries: {
        include: { attendanceRecord: true },
        orderBy: { id: "desc" },
        take: 15,
      },
      certificates: { orderBy: { issuedAt: "desc" } },
    },
  });

  if (!student) notFound();

  const totalPaid = student.feePayments.reduce((s, p) => s + p.amount, 0);
  const presentCount = student.attendanceEntries.filter((e) => e.status === "PRESENT").length;
  const absentCount = student.attendanceEntries.filter((e) => e.status === "ABSENT").length;

  return (
    <div>
      <Link
        href="/dashboard/students"
        className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800"
      >
        <ArrowLeft size={14} /> Back to students
      </Link>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            {student.firstName} {student.lastName}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {student.admissionNumber} ·{" "}
            {student.section ? `${student.section.class.name}-${student.section.name}` : "Unassigned"}
          </p>
        </div>
        <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
          {student.status}
        </span>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-sm text-slate-500">Guardian</div>
          <div className="font-medium text-slate-900">{student.guardianName}</div>
          <div className="text-sm text-slate-500">{student.guardianPhone}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-sm text-slate-500">Total Fee Paid</div>
          <div className="text-xl font-semibold text-green-600">
            ₹{totalPaid.toLocaleString("en-IN")}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-sm text-slate-500">Attendance (last 15 days)</div>
          <div className="text-sm font-medium text-slate-900">
            {presentCount} present / {absentCount} absent
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-6">
        <div>
          <h2 className="mb-3 text-sm font-semibold text-slate-900">Fee Payment History</h2>
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-sm">
              <tbody>
                {student.feePayments.map((p) => (
                  <tr key={p.id} className="border-b border-slate-50 last:border-0">
                    <td className="px-4 py-2 text-slate-800">₹{p.amount.toLocaleString("en-IN")}</td>
                    <td className="px-4 py-2 text-slate-600">{p.mode}</td>
                    <td className="px-4 py-2 text-slate-600">{p.receiptNo}</td>
                    <td className="px-4 py-2 text-slate-400">
                      {p.paidAt.toLocaleDateString("en-IN")}
                    </td>
                  </tr>
                ))}
                {student.feePayments.length === 0 && (
                  <tr>
                    <td className="px-4 py-4 text-center text-slate-400" colSpan={4}>
                      No payments recorded.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h2 className="mb-3 text-sm font-semibold text-slate-900">Recent Attendance</h2>
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-sm">
              <tbody>
                {student.attendanceEntries.map((e) => (
                  <tr key={e.id} className="border-b border-slate-50 last:border-0">
                    <td className="px-4 py-2 text-slate-600">
                      {e.attendanceRecord.date.toLocaleDateString("en-IN")}
                    </td>
                    <td className="px-4 py-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          e.status === "PRESENT"
                            ? "bg-green-50 text-green-700"
                            : e.status === "ABSENT"
                              ? "bg-red-50 text-red-700"
                              : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {e.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {student.attendanceEntries.length === 0 && (
                  <tr>
                    <td className="px-4 py-4 text-center text-slate-400" colSpan={2}>
                      No attendance recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {student.certificates.length > 0 && (
        <div className="mt-8">
          <h2 className="mb-3 text-sm font-semibold text-slate-900">Certificates Issued</h2>
          <div className="space-y-2">
            {student.certificates.map((c) => (
              <div key={c.id} className="rounded-xl border border-slate-200 bg-white p-4 text-sm">
                <span className="font-medium text-slate-800">{c.type.replace("_", " ")}</span>
                <span className="ml-2 text-slate-400">
                  {c.issuedAt.toLocaleDateString("en-IN")}
                </span>
                <p className="mt-1 text-slate-600">{c.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
