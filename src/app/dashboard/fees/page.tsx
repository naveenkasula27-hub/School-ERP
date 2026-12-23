import { prisma } from "@/lib/prisma";
import { canManageFees, requireSchoolId } from "@/lib/session";
import { recordPayment, sendFeeReminder } from "./actions";
import { MessageCircle } from "lucide-react";

export default async function FeesPage() {
  const schoolId = await requireSchoolId();
  const canEdit = await canManageFees();

  const students = await prisma.student.findMany({
    where: { schoolId, status: "ACTIVE" },
    include: {
      section: { include: { class: { include: { feeStructures: { include: { feeHead: true } } } } } },
      feePayments: { where: { status: "SUCCESS" } },
    },
    orderBy: { admissionNumber: "asc" },
  });

  const rows = students.map((s) => {
    const expected = s.section
      ? s.section.class.feeStructures.reduce((sum, f) => sum + f.amount, 0)
      : 0;
    const paid = s.feePayments.reduce((sum, p) => sum + p.amount, 0);
    const due = Math.max(expected - paid, 0);
    return { student: s, expected, paid, due };
  });

  const totalExpected = rows.reduce((s, r) => s + r.expected, 0);
  const totalPaid = rows.reduce((s, r) => s + r.paid, 0);
  const totalDue = rows.reduce((s, r) => s + r.due, 0);
  const defaulters = rows.filter((r) => r.due > 0);

  return (
    <div>
      <h1 className="text-2xl font-semibold text-slate-900">Fee Management</h1>
      <p className="mt-1 text-sm text-slate-500">
        Term 1 2026-27 — class-wise fee structures applied automatically.
      </p>

      {!canEdit && (
        <p className="mt-2 text-sm text-amber-600">
          View only. An admin or accountant can record payments and send reminders.
        </p>
      )}

      <div className="mt-6 grid grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-sm text-slate-500">Total Expected</div>
          <div className="text-xl font-semibold text-slate-900">
            ₹{totalExpected.toLocaleString("en-IN")}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-sm text-slate-500">Collected</div>
          <div className="text-xl font-semibold text-green-600">
            ₹{totalPaid.toLocaleString("en-IN")}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-sm text-slate-500">Outstanding ({defaulters.length})</div>
          <div className="text-xl font-semibold text-amber-600">
            ₹{totalDue.toLocaleString("en-IN")}
          </div>
        </div>
      </div>

      <div className="mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50">
            <tr className="text-left text-slate-500">
              <th className="px-4 py-3 font-medium">Student</th>
              <th className="px-4 py-3 font-medium">Class</th>
              <th className="px-4 py-3 font-medium">Expected</th>
              <th className="px-4 py-3 font-medium">Paid</th>
              <th className="px-4 py-3 font-medium">Due</th>
              {canEdit && <th className="px-4 py-3 font-medium">Record Payment</th>}
              {canEdit && <th className="px-4 py-3 font-medium">WhatsApp</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ student, expected, paid, due }) => (
              <tr key={student.id} className="border-t border-slate-100">
                <td className="px-4 py-3 font-medium text-slate-800">
                  {student.firstName} {student.lastName}
                  <div className="text-xs font-normal text-slate-400">
                    {student.admissionNumber}
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {student.section
                    ? `${student.section.class.name}-${student.section.name}`
                    : "—"}
                </td>
                <td className="px-4 py-3 text-slate-600">
                  ₹{expected.toLocaleString("en-IN")}
                </td>
                <td className="px-4 py-3 text-green-600">
                  ₹{paid.toLocaleString("en-IN")}
                </td>
                <td className="px-4 py-3">
                  {due > 0 ? (
                    <span className="font-medium text-amber-600">
                      ₹{due.toLocaleString("en-IN")}
                    </span>
                  ) : (
                    <span className="text-slate-400">—</span>
                  )}
                </td>
                {canEdit && (
                  <>
                    <td className="px-4 py-3">
                      <form action={recordPayment} className="flex items-center gap-1">
                        <input type="hidden" name="studentId" value={student.id} />
                        <input type="hidden" name="term" value="Term 1 2026-27" />
                        <input
                          name="amount"
                          type="number"
                          placeholder="₹"
                          required
                          className="w-20 rounded-md border border-slate-300 px-2 py-1 text-xs"
                        />
                        <select
                          name="mode"
                          className="rounded-md border border-slate-300 px-1 py-1 text-xs"
                        >
                          <option value="CASH">Cash</option>
                          <option value="UPI">UPI</option>
                          <option value="CARD">Card</option>
                          <option value="BANK_TRANSFER">Bank</option>
                          <option value="ONLINE">Online</option>
                        </select>
                        <button
                          type="submit"
                          className="rounded-md bg-slate-900 px-2 py-1 text-xs font-medium text-white hover:bg-slate-700"
                        >
                          Save
                        </button>
                      </form>
                    </td>
                    <td className="px-4 py-3">
                      {due > 0 ? (
                        <form action={sendFeeReminder}>
                          <input type="hidden" name="studentId" value={student.id} />
                          <button
                            type="submit"
                            className="flex items-center gap-1 rounded-md bg-green-50 px-2 py-1 text-xs font-medium text-green-700 hover:bg-green-100"
                          >
                            <MessageCircle size={12} /> Remind
                          </button>
                        </form>
                      ) : (
                        <span className="text-xs text-slate-300">Paid up</span>
                      )}
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
