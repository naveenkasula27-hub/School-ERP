import { prisma } from "@/lib/prisma";
import { requireSchoolId } from "@/lib/session";
import { Users, Wallet, AlertTriangle, UserPlus } from "lucide-react";

function StatCard({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  tone: "blue" | "green" | "amber" | "slate";
}) {
  const tones = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    amber: "bg-amber-50 text-amber-600",
    slate: "bg-slate-100 text-slate-600",
  };
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className={`mb-3 inline-flex h-9 w-9 items-center justify-center rounded-lg ${tones[tone]}`}>
        <Icon size={18} />
      </div>
      <div className="text-2xl font-semibold text-slate-900">{value}</div>
      <div className="text-sm text-slate-500">{label}</div>
    </div>
  );
}

export default async function DashboardHome() {
  const schoolId = await requireSchoolId();

  const [totalStudents, recentAdmissions, school, activeStudents] = await Promise.all([
    prisma.student.count({ where: { schoolId, status: "ACTIVE" } }),
    prisma.student.count({
      where: {
        schoolId,
        // This is a Server Component: it runs once per request and never re-renders, so
        // "thirty days before now" is the value we want and cannot drift mid-render. The
        // purity rule is aimed at a client component quietly changing its own query
        // between renders, which cannot happen here.
        // eslint-disable-next-line react-hooks/purity
        admissionDate: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
      },
    }),
    prisma.school.findUnique({ where: { id: schoolId } }),
    prisma.student.findMany({
      where: { schoolId, status: "ACTIVE" },
      include: {
        section: { include: { class: { include: { feeStructures: true } } } },
        feePayments: { where: { status: "SUCCESS" } },
      },
    }),
  ]);

  let totalExpected = 0;
  let collected = 0;
  for (const s of activeStudents) {
    const expected = s.section
      ? s.section.class.feeStructures.reduce((sum, f) => sum + f.amount, 0)
      : 0;
    const paid = s.feePayments.reduce((sum, p) => sum + p.amount, 0);
    totalExpected += expected;
    collected += paid;
  }
  const due = Math.max(totalExpected - collected, 0);

  const recentPayments = await prisma.feePayment.findMany({
    where: { student: { schoolId }, status: "SUCCESS" },
    orderBy: { paidAt: "desc" },
    take: 5,
    include: { student: true },
  });

  return (
    <div>
      <h1 className="text-2xl font-semibold text-slate-900">
        {school?.name ?? "Dashboard"}
      </h1>
      <p className="mt-1 text-sm text-slate-500">
        Overview of admissions, fees and attendance.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Users} label="Active Students" value={String(totalStudents)} tone="blue" />
        <StatCard
          icon={Wallet}
          label="Fees Collected"
          value={`₹${collected.toLocaleString("en-IN")}`}
          tone="green"
        />
        <StatCard
          icon={AlertTriangle}
          label="Estimated Dues"
          value={`₹${Math.round(due).toLocaleString("en-IN")}`}
          tone="amber"
        />
        <StatCard
          icon={UserPlus}
          label="New Admissions (30d)"
          value={String(recentAdmissions)}
          tone="slate"
        />
      </div>

      <div className="mt-8 rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="mb-4 text-sm font-semibold text-slate-900">
          Recent Fee Payments
        </h2>
        {recentPayments.length === 0 ? (
          <p className="text-sm text-slate-500">No payments recorded yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-left text-slate-500">
                <th className="pb-2 font-medium">Student</th>
                <th className="pb-2 font-medium">Amount</th>
                <th className="pb-2 font-medium">Mode</th>
                <th className="pb-2 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {recentPayments.map((p) => (
                <tr key={p.id} className="border-b border-slate-50">
                  <td className="py-2 text-slate-800">
                    {p.student.firstName} {p.student.lastName} ({p.student.admissionNumber})
                  </td>
                  <td className="py-2 text-slate-800">
                    ₹{p.amount.toLocaleString("en-IN")}
                  </td>
                  <td className="py-2 text-slate-600">{p.mode}</td>
                  <td className="py-2 text-slate-600">
                    {p.paidAt.toLocaleDateString("en-IN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
